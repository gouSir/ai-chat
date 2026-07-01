<script setup>
import { ref, watch, nextTick } from 'vue'
import { useChat } from '../composables/useChat.ts'
import { useSessions } from '../composables/useSessions.ts'
import { downloadMarkdown, downloadJSON } from '../utils/export.ts'
import MessageBubble from './MessageBubble.vue'
import ChatInput from './ChatInput.vue'
import ErrorBanner from './ErrorBanner.vue'

const { loading, error, messages, send, stop, clearError, syncMessages } = useChat()
const { currentSession, activeSessionId } = useSessions()

const msgBox = ref(null)
const showExportMenu = ref(false)

// 切换会话时同步消息列表
watch(activeSessionId, () => {
  syncMessages()
})

function scrollBottom() {
  nextTick(() => {
    if (msgBox.value) {
      msgBox.value.scrollTop = msgBox.value.scrollHeight
    }
  })
}

// 监听消息变化自动滚动
watch(() => messages.value.length, () => scrollBottom())
watch(
  () => {
    const msgs = messages.value
    if (!msgs.length) return ''
    return msgs[msgs.length - 1].content
  },
  () => scrollBottom()
)

function handleRetry() {
  clearError()
}

function toggleExportMenu() {
  showExportMenu.value = !showExportMenu.value
}

function handleExportMD() {
  if (currentSession.value) downloadMarkdown(currentSession.value)
  showExportMenu.value = false
}

function handleExportJSON() {
  if (currentSession.value) downloadJSON(currentSession.value)
  showExportMenu.value = false
}
</script>

<template>
  <div class="chat-window">
    <!-- 无活跃会话 -->
    <template v-if="!currentSession">
      <div class="chat-messages">
        <div class="empty-hint">
          <div class="empty-icon">💬</div>
          <div class="empty-text">选择或创建一个对话</div>
          <div class="empty-sub">从左侧边栏选择已有对话，或创建新对话开始聊天</div>
        </div>
      </div>
      <ChatInput :disabled="true" :loading="false" />
    </template>

    <template v-else>
      <div class="chat-topbar">
        <span class="chat-title">{{ currentSession.title }}</span>
        <div class="topbar-actions">
          <div class="export-wrap">
            <button
              class="btn-icon"
              :disabled="messages.length === 0"
              @click="toggleExportMenu"
              title="导出对话"
            >
              📥
            </button>
            <div v-if="showExportMenu" class="export-menu">
              <button @click="handleExportMD">导出 Markdown</button>
              <button @click="handleExportJSON">导出 JSON</button>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-messages" ref="msgBox">
        <div v-if="messages.length === 0" class="empty-hint">
          <div class="empty-icon">✨</div>
          <div class="empty-text">开始对话吧</div>
          <div class="empty-sub">输入消息，AI 会以流式方式实时回复</div>
        </div>

        <ErrorBanner
          v-if="error"
          :message="error"
          @retry="handleRetry"
          @dismiss="clearError"
        />

        <MessageBubble
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
        />

        <div
          v-if="loading && messages.length && messages[messages.length - 1].content === ''"
          class="typing-indicator"
        >
          <span></span><span></span><span></span>
        </div>
      </div>

      <ChatInput
        :disabled="false"
        :loading="loading"
        @send="send"
        @stop="stop"
      />
    </template>
  </div>
</template>

<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  flex: 1;
}

.chat-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--bg-primary, #fff);
  border-bottom: 1px solid var(--border-color, #ddd);
}
.chat-title {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-primary, #333);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-color, #ddd);
  border-radius: 8px;
  background: var(--bg-primary, #fff);
  cursor: pointer;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.btn-icon:hover:not(:disabled) {
  background: var(--bg-secondary, #f5f5f5);
}
.btn-icon:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.export-wrap {
  position: relative;
}
.export-menu {
  position: absolute;
  right: 0;
  top: 110%;
  background: var(--bg-primary, #fff);
  border: 1px solid var(--border-color, #ddd);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 50;
  overflow: hidden;
}
.export-menu button {
  display: block;
  width: 100%;
  padding: 8px 16px;
  border: none;
  background: none;
  color: var(--text-primary, #333);
  font-size: 0.85rem;
  cursor: pointer;
  white-space: nowrap;
  text-align: left;
}
.export-menu button:hover {
  background: var(--bg-secondary, #f5f5f5);
}

.chat-messages {
  flex: 1;
  padding: 20px 16px;
  overflow-y: auto;
  background: var(--bg-secondary, #f5f5f5);
}

.empty-hint {
  text-align: center;
  margin-top: 25%;
  color: var(--text-secondary, #999);
}
.empty-icon {
  font-size: 3rem;
  margin-bottom: 12px;
}
.empty-text {
  font-size: 1.1rem;
  margin-bottom: 4px;
  color: var(--text-primary, #333);
}
.empty-sub {
  font-size: 0.85rem;
}

.typing-indicator {
  display: flex;
  gap: 5px;
  padding: 12px 16px;
}
.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent, #4a90d9);
  animation: bounce 1.4s infinite ease-in-out both;
}
.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
.typing-indicator span:nth-child(3) { animation-delay: 0s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
</style>
