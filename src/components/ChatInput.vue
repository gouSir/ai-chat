<script setup>
import { ref, nextTick } from 'vue'

const props = defineProps({
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['send', 'stop'])

const input = ref('')
const textareaRef = ref(null)

function handleSubmit() {
  const text = input.value.trim()
  if (!text || props.disabled || props.loading) return
  emit('send', text)
  input.value = ''
  // 重置 textarea 高度
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.style.height = 'auto'
    }
  })
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSubmit()
  }
}

function autoResize() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}
</script>

<template>
  <div class="chat-input">
    <textarea
      ref="textareaRef"
      v-model="input"
      :disabled="disabled"
      :placeholder="disabled ? '请先选择或创建会话' : '输入消息...（Enter 发送，Shift+Enter 换行）'"
      rows="1"
      @keydown="handleKeydown"
      @input="autoResize"
    ></textarea>
    <button
      v-if="!loading"
      class="btn-send"
      :disabled="disabled || !input.trim()"
      @click="handleSubmit"
    >
      发送
    </button>
    <button
      v-else
      class="btn-stop"
      @click="$emit('stop')"
    >
      停止
    </button>
  </div>
</template>

<style scoped>
.chat-input {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 12px 16px;
  background: var(--bg-primary, #fff);
  border-top: 1px solid var(--border-color, #ddd);
}

.chat-input textarea {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--border-color, #ddd);
  border-radius: 12px;
  outline: none;
  font-size: 0.95rem;
  font-family: inherit;
  resize: none;
  max-height: 200px;
  background: var(--bg-secondary, #f5f5f5);
  color: var(--text-primary, #333);
  transition: border-color 0.2s;
}
.chat-input textarea:focus {
  border-color: var(--accent, #4a90d9);
}
.chat-input textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-send,
.btn-stop {
  padding: 10px 22px;
  border: none;
  border-radius: 12px;
  font-size: 0.9rem;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s;
}
.btn-send {
  background: var(--accent, #4a90d9);
  color: #fff;
}
.btn-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn-stop {
  background: #e74c3c;
  color: #fff;
}
</style>
