import { ref, readonly } from 'vue'
import { useSessions } from './useSessions.ts'

const loading = ref(false)
const error = ref(null)
const messages = ref([])
let abortController = null

export function useChat() {
  const { currentSession, createSession, autoTitle, activeSessionId, sessions } = useSessions()

  /** 切会话时加载历史消息 */
  function syncMessages() {
    const session = currentSession.value
    messages.value = session ? [...session.messages] : []
  }

  async function send(content) {
    if (!content.trim() || loading.value) return

    let session = currentSession.value
    if (!session) {
      session = createSession()
    }

    // 直接 push 到 messages ref（这是响应式的，模板立即更新）
    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    }
    messages.value.push(userMsg)
    // 同时存到 session 用于持久化
    session.messages.push(userMsg)
    session.updatedAt = Date.now()

    loading.value = true
    error.value = null

    const assistantMsg = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    }
    messages.value.push(assistantMsg)
    // 从响应式数组中取回代理引用，后续用 reactiveMsg 修改才能触发 UI 更新
    const reactiveMsg = messages.value[messages.value.length - 1]
    session.messages.push(assistantMsg)
    session.updatedAt = Date.now()

    abortController = new AbortController()

    try {
      const apiMessages = session.messages
        .slice(0, -1)
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }))

      const apiBase = import.meta.env.DEV ? 'http://localhost:3001' : ''
      const response = await fetch(`${apiBase}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: abortController.signal,
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.error || `HTTP ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data:')) continue

          const data = trimmed.startsWith('data: ')
            ? trimmed.slice(6)
            : trimmed.slice(5)

          if (data === '[DONE]') continue

          try {
            const parsed = JSON.parse(data)
            if (parsed.error) throw new Error(parsed.error)
            const delta = parsed.choices?.[0]?.delta?.content
            if (delta) {
              reactiveMsg.content += delta
            }
          } catch (parseErr) {
            if (!(parseErr instanceof SyntaxError)) throw parseErr
          }
        }
      }

      // 处理缓冲区剩余数据
      if (buffer.trim()) {
        const trimmed = buffer.trim()
        if (trimmed.startsWith('data:')) {
          const data = trimmed.startsWith('data: ')
            ? trimmed.slice(6)
            : trimmed.slice(5)
          if (data !== '[DONE]') {
            try {
              const parsed = JSON.parse(data)
              if (parsed.error) throw new Error(parsed.error)
              const delta = parsed.choices?.[0]?.delta?.content
              if (delta) reactiveMsg.content += delta
            } catch (e) {
              if (!(e instanceof SyntaxError)) throw e
            }
          }
        }
      }

      if (!reactiveMsg.content) {
        reactiveMsg.content = '（AI 未返回内容）'
      }

      autoTitle(session.id)
    } catch (err) {
      if (err.name === 'AbortError') {
        if (!reactiveMsg.content) reactiveMsg.content = '（已停止）'
      } else {
        reactiveMsg.content = `请求失败：${err.message}`
        error.value = err.message
      }
    } finally {
      loading.value = false
      abortController = null
      session.updatedAt = Date.now()
    }
  }

  function stop() {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
    loading.value = false
  }

  function clearError() {
    error.value = null
  }

  return { messages, loading: readonly(loading), error: readonly(error), send, stop, clearError, syncMessages }
}
