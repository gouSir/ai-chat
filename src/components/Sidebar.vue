<script setup>
import { useSessions } from '../composables/useSessions.ts'

defineProps({
  open: { type: Boolean, default: true },
})

const { sessions, activeSessionId, createSession, deleteSession, switchSession } = useSessions()

function formatDate(ts) {
  const d = new Date(ts)
  const now = new Date()
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return '昨天'
  } else if (diffDays < 7) {
    return `${diffDays} 天前`
  } else {
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <span class="logo">AI Chat</span>
      <button class="btn-new" @click="createSession" title="新建会话">
        + 新对话
      </button>
    </div>

    <div class="session-list">
      <div
        v-for="session in sessions"
        :key="session.id"
        :class="['session-item', { active: session.id === activeSessionId }]"
        @click="switchSession(session.id)"
      >
        <div class="session-info">
          <div class="session-title">{{ session.title }}</div>
          <div class="session-meta">
            {{ session.messages.length }} 条消息 · {{ formatDate(session.updatedAt) }}
          </div>
        </div>
        <button
          class="btn-delete"
          @click.stop="deleteSession(session.id)"
          title="删除会话"
        >
          🗑
        </button>
      </div>

      <div v-if="sessions.length === 0" class="empty-sessions">
        暂无对话，点击上方按钮开始
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 260px;
  min-width: 260px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-sidebar, #f0f2f5);
  border-right: 1px solid var(--border-color, #ddd);
  transition: transform 0.25s ease;
}

/* 移动端：侧边栏滑入滑出 */
@media (max-width: 640px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    z-index: 99;
    box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
    transform: translateX(-100%);
  }
  .sidebar.open {
    transform: translateX(0);
  }
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color, #ddd);
}
.logo {
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text-primary, #333);
}
.btn-new {
  padding: 6px 14px;
  background: var(--accent, #4a90d9);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}
.btn-new:hover {
  background: var(--accent-hover, #3a7bc8);
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 2px;
}
.session-item:hover {
  background: rgba(0, 0, 0, 0.06);
}
.session-item.active {
  background: rgba(74, 144, 217, 0.15);
}

.session-info {
  flex: 1;
  min-width: 0;
}
.session-title {
  font-size: 0.9rem;
  color: var(--text-primary, #333);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.session-meta {
  font-size: 0.72rem;
  color: var(--text-secondary, #999);
  margin-top: 2px;
}

.btn-delete {
  flex-shrink: 0;
  padding: 4px 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  opacity: 0;
  font-size: 0.85rem;
  border-radius: 4px;
  transition: opacity 0.15s;
}
.session-item:hover .btn-delete {
  opacity: 0.6;
}
.btn-delete:hover {
  opacity: 1 !important;
  background: rgba(0, 0, 0, 0.08);
}

.empty-sessions {
  text-align: center;
  color: var(--text-secondary, #999);
  font-size: 0.85rem;
  margin-top: 40px;
  padding: 0 16px;
}
</style>
