<script setup>
import { ref } from 'vue'
import Sidebar from './components/Sidebar.vue'
import ChatWindow from './components/ChatWindow.vue'
import { useTheme } from './composables/useTheme.ts'

const { isDark, toggle } = useTheme()
const sidebarOpen = ref(true)

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}
</script>

<template>
  <div class="app">
    <!-- 移动端汉堡菜单按钮 -->
    <button class="hamburger" @click="toggleSidebar" title="切换侧边栏">
      {{ sidebarOpen ? '✕' : '☰' }}
    </button>

    <!-- 暗色模式切换 -->
    <button class="theme-toggle" @click="toggle" :title="isDark ? '切换亮色模式' : '切换暗色模式'">
      {{ isDark ? '☀️' : '🌙' }}
    </button>

    <Sidebar :class="{ open: sidebarOpen }" />
    <ChatWindow />
  </div>
</template>

<style scoped>
.app {
  max-width: 960px;
  margin: 0 auto;
  height: 100vh;
  display: flex;
  flex-direction: row;
  background: var(--bg-primary, #fff);
  position: relative;
}

.hamburger {
  display: none;
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 100;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-color, #ddd);
  border-radius: 8px;
  background: var(--bg-primary, #fff);
  color: var(--text-primary, #333);
  font-size: 1.1rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  position: fixed;
  top: 10px;
  right: 10px;
  z-index: 100;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-color, #ddd);
  border-radius: 8px;
  background: var(--bg-primary, #fff);
  font-size: 1.1rem;
  cursor: pointer;
  transition: transform 0.2s;
}
.theme-toggle:hover {
  transform: scale(1.1);
}

@media (max-width: 640px) {
  .hamburger {
    display: flex;
  }
}
</style>
