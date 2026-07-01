# AI Chat

基于 **Vue 3 + Vite + Express** 的 AI 聊天应用，接入 **DeepSeek API**，支持流式对话、多会话管理、Markdown 渲染和暗色模式。

![Vue](https://img.shields.io/badge/Vue-3.4-4fc08d?logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-5.0-646cff?logo=vite)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express)

## ✨ 功能特性

- **🔐 服务端 API Key 管理** — Key 存储在服务端环境变量，不暴露给浏览器
- **⚡ 流式响应（SSE）** — AI 逐字实时输出，支持随时中断
- **📝 Markdown 渲染** — 代码高亮、表格、列表、引用块完整支持
- **💬 多会话管理** — 新建/切换/删除对话，自动生成标题
- **💾 本地持久化** — 会话数据保存到 localStorage，刷新不丢失
- **🌙 暗色模式** — 跟随系统偏好，可手动切换
- **📥 对话导出** — 支持 Markdown 和 JSON 格式
- **📱 响应式布局** — 桌面端侧边栏 + 移动端滑入式菜单

## 🚀 快速开始

### 1. 克隆并安装

```bash
git clone <repo-url> && cd ai-chat
npm install
```

### 2. 配置 API Key

```bash
cp .env.example server/.env
# 编辑 server/.env，填入你的 DeepSeek API Key
# 从 https://platform.deepseek.com/api_keys 获取
```

### 3. 启动开发服务器

```bash
npm run dev
```

前端运行在 `http://localhost:5173`，API 代理在 `http://localhost:3001`。
Vite 自动将 `/api/*` 请求转发到 Express 后端。

### 4. 生产构建

```bash
npm run build
npm start       # Express 在 3001 端口托管前端 + API
```

## 🏗️ 项目结构

```
ai-chat/
├── index.html                     # HTML 入口
├── package.json                   # 依赖 + 脚本
├── vite.config.ts                 # Vite 配置（含 API 代理）
├── tsconfig.json                  # TypeScript 配置
│
├── server/
│   ├── index.js                   # Express 服务，POST /api/chat SSE 代理
│   └── .env                       # API Key（gitignored）
│
└── src/
    ├── main.ts                    # Vue 应用入口
    ├── App.vue                    # 根布局：侧边栏 + 聊天窗口
    ├── style.css                  # 全局样式 + CSS 变量主题
    │
    ├── types/
    │   └── index.ts               # Message, Session 类型定义
    │
    ├── composables/               # 状态管理（模块级单例）
    │   ├── useChat.ts             # 流式发送、停止、错误处理
    │   ├── useSessions.ts         # 会话 CRUD + localStorage 持久化
    │   └── useTheme.ts            # 暗色模式切换
    │
    ├── components/
    │   ├── Sidebar.vue            # 会话列表（新建/切换/删除）
    │   ├── ChatWindow.vue         # 消息列表 + 输入 + 导出
    │   ├── MessageBubble.vue      # 单条消息气泡（用户/AI）
    │   ├── ChatInput.vue          # 输入框（Enter 发送，Shift+Enter 换行）
    │   ├── MarkdownRenderer.vue   # markdown-it + highlight.js
    │   └── ErrorBanner.vue        # 错误提示 + 重试
    │
    └── utils/
        ├── storage.ts             # localStorage 封装
        └── export.ts              # Markdown / JSON 导出
```

## 🔄 数据流

```
用户输入 → ChatInput
  → useChat.send(content)
    → fetch POST /api/chat { messages, stream: true }
      → Vite proxy /api → Express :3001
        → fetch DeepSeek API (stream: true, key from process.env)
        → SSE chunk → res.write()
    ← ReadableStream reader 逐块读取
  → 追加到 session.messages[last].content
  → MarkdownRenderer 实时渲染
  → useSessions watch → localStorage 自动保存
```

## 🧩 技术决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 状态管理 | Composables | 项目只有 3 块状态，Composition API 比 Pinia 更轻量也更显 Vue 功底 |
| API 调用 | fetch + ReadableStream | DeepSeek 兼容 OpenAI 格式，不需要额外 SDK；fetch 流式读取比 EventSource 灵活（POST 传参） |
| 暗色模式 | CSS Custom Properties | 零依赖，`html.dark` 切换所有变量，性能最优 |
| 后端 | Express 单文件 | 只是 API 代理，不需要路由框架；60 行代码足够 |
| TypeScript | 渐进式 | 先出功能再用 TS 加固类型，不阻塞开发节奏 |

## 📝 开发日志

- `npm run dev` — 同时启动 Vite + Express（concurrently）
- `npm run dev:client` — 仅前端
- `npm run dev:server` — 仅后端（带 --watch）
- `npm run build` — 前端构建到 `dist/`
- `npm start` — 生产模式（Express 托管 `dist/` + API）

## 🔧 技术栈

- **前端**: Vue 3 (Composition API), Vite
- **后端**: Express, Node.js
- **AI**: DeepSeek API (OpenAI 兼容格式)
- **Markdown**: markdown-it + highlight.js
- **类型**: TypeScript
