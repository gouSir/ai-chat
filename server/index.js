import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

dotenv.config({ path: join(__dirname, '.env') })

const app = express()
app.use(cors())
app.use(express.json())

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'

// 生产模式：托管前端构建产物
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, '..', 'dist')))
}

// POST /api/chat —— SSE 流式代理
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: '缺少 messages 数组' })
  }

  if (!DEEPSEEK_API_KEY) {
    return res.status(500).json({ error: '服务端未配置 API Key' })
  }

  // console.log('[chat] 收到请求, messages:', messages.length)

  try {
    // 先建立上游连接，成功后再给客户端发 SSE 头
    // console.log('[chat] 请求上游 DeepSeek...')
    const upstream = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        stream: true,
      }),
    })

    // console.log('[chat] 上游状态:', upstream.status)

    if (!upstream.ok) {
      const err = await upstream.json().catch(() => ({}))
      const msg = err.error?.message || `DeepSeek API 返回 ${upstream.status}`
      return res.status(upstream.status).json({ error: msg })
    }

    // 上游连接成功后，设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')

    // 客户端断开时，通过关闭响应来停止流
    let clientGone = false
    req.on('close', () => { clientGone = true })

    // console.log('[chat] 开始读取流...')
    const reader = upstream.body.getReader()
    let chunkCount = 0

    while (true) {
      const { done, value } = await reader.read()
      if (done || clientGone) {
        // console.log('[chat] 流结束, 共', chunkCount, 'chunks')
        break
      }
      chunkCount++
      res.write(value) // 直接写入原始 bytes
    }

    if (!clientGone) res.end()
  } catch (err) {
    console.error('[chat] 错误:', err.message)
    if (!res.headersSent) {
      return res.status(502).json({ error: '上游服务不可达' })
    }
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
      res.end()
    }
  }
})

// 生产模式 SPA fallback
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, '..', 'dist', 'index.html'))
  })
}

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`API 服务已启动: http://localhost:${PORT}`)
})
