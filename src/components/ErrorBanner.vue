<script setup>
defineProps({
  message: { type: String, required: true },
})
defineEmits(['retry', 'dismiss'])
</script>

<template>
  <div class="error-banner">
    <span class="error-icon">⚠️</span>
    <span class="error-text">{{ message }}</span>
    <button class="error-btn" @click="$emit('retry')">重试</button>
    <button class="error-btn dismiss" @click="$emit('dismiss')">✕</button>
  </div>
</template>

<style scoped>
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: 12px;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #856404;
}
.error-text {
  flex: 1;
}
.error-btn {
  padding: 4px 12px;
  border: 1px solid #856404;
  border-radius: 6px;
  background: transparent;
  color: #856404;
  cursor: pointer;
  font-size: 0.8rem;
  transition: background 0.2s;
}
.error-btn:hover {
  background: rgba(133, 100, 4, 0.1);
}
.error-btn.dismiss {
  border: none;
  font-size: 1rem;
  padding: 2px 6px;
}
</style>
