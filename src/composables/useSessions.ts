import { ref, computed, watch } from 'vue'
import { loadFromStorage, saveToStorage, removeFromStorage, STORAGE_KEYS } from '../utils/storage.ts'

/**
 * 会话管理 —— 创建、切换、删除、持久化到 localStorage
 * 模块级单例：所有组件共享同一份会话列表。
 */

// ---- 模块级状态 ----
const sessions = ref([])
const activeSessionId = ref(null)
let initialized = false

// ---- 导出 composable ----
export function useSessions() {
  /** 从 localStorage 恢复状态 */
  function init() {
    if (initialized) return
    sessions.value = loadFromStorage(STORAGE_KEYS.sessions, [])
    activeSessionId.value = loadFromStorage(STORAGE_KEYS.activeSessionId, null)
    // 验证 activeSessionId 对应的会话仍存在
    if (activeSessionId.value && !sessions.value.find(s => s.id === activeSessionId.value)) {
      activeSessionId.value = sessions.value.length > 0 ? sessions.value[0].id : null
    }
    initialized = true
  }

  /** 当前活跃的会话 */
  const currentSession = computed(() => {
    if (!activeSessionId.value) return null
    return sessions.value.find(s => s.id === activeSessionId.value) ?? null
  })

  /** 创建新会话 */
  function createSession() {
    const session = {
      id: crypto.randomUUID(),
      title: '新对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    sessions.value.unshift(session)
    activeSessionId.value = session.id
    // 返回响应式代理而非原始对象，确保后续 mutation 触发 UI 更新
    return sessions.value[0]
  }

  /** 删除会话 */
  function deleteSession(id) {
    const idx = sessions.value.findIndex(s => s.id === id)
    if (idx === -1) return

    sessions.value.splice(idx, 1)

    // 如果删除的是当前会话，切换到最近的会话
    if (activeSessionId.value === id) {
      if (sessions.value.length > 0) {
        const nextIdx = Math.min(idx, sessions.value.length - 1)
        activeSessionId.value = sessions.value[nextIdx].id
      } else {
        activeSessionId.value = null
      }
    }
  }

  /** 切换会话 */
  function switchSession(id) {
    if (sessions.value.find(s => s.id === id)) {
      activeSessionId.value = id
    }
  }

  /** 更新会话标题（取第一条用户消息的前 30 个字符） */
  function autoTitle(sessionId) {
    const session = sessions.value.find(s => s.id === sessionId)
    if (!session || session.title !== '新对话') return
    const firstUserMsg = session.messages.find(m => m.role === 'user')
    if (firstUserMsg) {
      const text = firstUserMsg.content.trim()
      session.title = text.length > 30 ? text.slice(0, 30) + '...' : text
    }
  }

  // 自动持久化
  watch(sessions, (val) => {
    saveToStorage(STORAGE_KEYS.sessions, val)
  }, { deep: true })

  watch(activeSessionId, (val) => {
    saveToStorage(STORAGE_KEYS.activeSessionId, val)
  })

  // 首次调用时自动初始化
  init()

  return {
    sessions,
    activeSessionId,
    currentSession,
    createSession,
    deleteSession,
    switchSession,
    autoTitle,
  }
}
