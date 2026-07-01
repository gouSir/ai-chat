<script setup>
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'

const props = defineProps({
  content: { type: String, required: true },
})

const md = new MarkdownIt({
  html: false,           // 安全：禁止原始 HTML
  linkify: true,         // 自动链接
  breaks: true,          // 换行转 <br>
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value
      } catch {
        // fall through
      }
    }
    // 未指定语言时自动检测
    try {
      return hljs.highlightAuto(code).value
    } catch {
      return md.utils.escapeHtml(code)
    }
  },
})

const rendered = computed(() => md.render(props.content))
</script>

<template>
  <div class="markdown-body" v-html="rendered"></div>
</template>

<style>
/* ---- Markdown 内容样式 ---- */
.markdown-body {
  line-height: 1.7;
  word-break: break-word;
}

.markdown-body p {
  margin: 0 0 0.6em;
}
.markdown-body p:last-child {
  margin-bottom: 0;
}

.markdown-body code {
  background: rgba(0, 0, 0, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: 'Fira Code', 'Cascadia Code', Consolas, monospace;
}

.markdown-body pre {
  background: #1e1e2e;
  color: #cdd6f4;
  padding: 14px 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 0.6em 0;
}

.markdown-body pre code {
  background: none;
  padding: 0;
  font-size: 0.85em;
  color: inherit;
}

.markdown-body ul,
.markdown-body ol {
  padding-left: 1.5em;
  margin: 0.4em 0;
}

.markdown-body li {
  margin: 0.2em 0;
}

.markdown-body blockquote {
  border-left: 3px solid #4a90d9;
  padding-left: 12px;
  margin: 0.6em 0;
  color: #666;
}

.markdown-body table {
  border-collapse: collapse;
  margin: 0.6em 0;
  width: 100%;
}
.markdown-body th,
.markdown-body td {
  border: 1px solid #ddd;
  padding: 6px 10px;
  text-align: left;
}
.markdown-body th {
  background: #f0f2f5;
}

.markdown-body a {
  color: #4a90d9;
}
</style>
