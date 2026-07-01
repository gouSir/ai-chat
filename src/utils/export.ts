/**
 * 对话导出工具
 * 支持导出为 Markdown（可读性好）或 JSON（可导入恢复）
 */

/**
 * 导出会话为 Markdown 格式
 */
export function exportAsMarkdown(session) {
  const lines = []
  lines.push(`# ${session.title}`)
  lines.push('')
  lines.push(`> 创建于 ${new Date(session.createdAt).toLocaleString('zh-CN')}`)
  lines.push(`> 共 ${session.messages.length} 条消息`)
  lines.push('')
  lines.push('---')
  lines.push('')

  for (const msg of session.messages) {
    const role = msg.role === 'user' ? '**你**' : '**AI**'
    const time = new Date(msg.timestamp).toLocaleString('zh-CN')
    lines.push(`### ${role}  _${time}_`)
    lines.push('')
    lines.push(msg.content)
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  return lines.join('\n')
}

/**
 * 导出会话为 JSON 格式（可重新导入）
 */
export function exportAsJSON(session) {
  return JSON.stringify(
    {
      title: session.title,
      exportedAt: new Date().toISOString(),
      messages: session.messages.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: new Date(m.timestamp).toISOString(),
      })),
    },
    null,
    2
  )
}

/**
 * 触发文件下载
 */
export function downloadFile(content, filename, type = 'text/markdown') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * 导出当前会话为 Markdown 文件并下载
 */
export function downloadMarkdown(session) {
  const content = exportAsMarkdown(session)
  const filename = `${session.title.replace(/[\\/:*?"<>|]/g, '_')}.md`
  downloadFile(content, filename, 'text/markdown')
}

/**
 * 导出当前会话为 JSON 文件并下载
 */
export function downloadJSON(session) {
  const content = exportAsJSON(session)
  const filename = `${session.title.replace(/[\\/:*?"<>|]/g, '_')}.json`
  downloadFile(content, filename, 'application/json')
}
