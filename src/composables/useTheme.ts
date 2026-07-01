import { ref, watchEffect } from 'vue'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage.ts'

/**
 * 暗色模式管理
 * 模块级单例：跟随系统偏好初始化，用户选择覆盖并持久化。
 */

const isDark = ref(false)
let initialized = false

export function useTheme() {
  function init() {
    if (initialized) return
    const saved = loadFromStorage(STORAGE_KEYS.theme, null)
    if (saved !== null) {
      isDark.value = saved === 'dark'
    } else {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    initialized = true
  }

  function toggle() {
    isDark.value = !isDark.value
    saveToStorage(STORAGE_KEYS.theme, isDark.value ? 'dark' : 'light')
  }

  // 自动同步到 <html> 的 class
  watchEffect(() => {
    document.documentElement.classList.toggle('dark', isDark.value)
  })

  init()

  return { isDark, toggle }
}
