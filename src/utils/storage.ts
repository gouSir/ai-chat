/**
 * localStorage 封装 —— 带 JSON 序列化 + 错误处理
 * 会话数据存储在 localStorage，键名统一管理避免冲突
 */

const PREFIX = 'ai-chat:'

export const STORAGE_KEYS = {
  sessions: `${PREFIX}sessions`,
  activeSessionId: `${PREFIX}activeSessionId`,
  theme: `${PREFIX}theme`,
} as const

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn(`保存 ${key} 到 localStorage 失败:`, err)
  }
}

export function removeFromStorage(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // 静默失败
  }
}
