<script setup>
import MarkdownRenderer from './MarkdownRenderer.vue'

defineProps({
  message: {
    type: Object,
    required: true,
    // { id, role, content, timestamp }
  },
})

function formatTime(ts) {
  const d = new Date(ts)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  const time = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  if (isToday) return time
  return `${d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} ${time}`
}
</script>

<template>
  <div :class="['msg', message.role === 'user' ? 'user' : 'ai']">
    <div class="bubble">
      <div class="bubble-header">
        <span class="role-label">{{ message.role === 'user' ? '你' : 'AI' }}</span>
        <span class="time">{{ formatTime(message.timestamp) }}</span>
      </div>
      <div class="bubble-content">
        <template v-if="message.role === 'user'">
          {{ message.content }}
        </template>
        <template v-else>
          <MarkdownRenderer :content="message.content" />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.msg {
  display: flex;
  margin-bottom: 16px;
}
.msg.user {
  justify-content: flex-end;
}
.msg.ai {
  justify-content: flex-start;
}

.bubble {
  max-width: 80%;
  padding: 10px 16px;
  border-radius: 16px;
  font-size: 0.95rem;
  line-height: 1.6;
}
.msg.user .bubble {
  background: var(--user-bubble-bg, #4a90d9);
  color: var(--user-bubble-text, #fff);
  border-bottom-right-radius: 4px;
}
.msg.ai .bubble {
  background: var(--ai-bubble-bg, #fff);
  color: var(--ai-bubble-text, #333);
  border: 1px solid var(--border-color, #ddd);
  border-bottom-left-radius: 4px;
}

.bubble-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 0.75rem;
  opacity: 0.7;
}
.role-label {
  font-weight: 600;
}
.time {
  margin-left: 12px;
}

.bubble-content {
  word-break: break-word;
}
</style>
