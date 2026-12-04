import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // 每次构建前清空 dist，避免历史 hash 产物堆积
    emptyOutDir: true,
    // 图片与 SVG 内联为 data URI，保证单文件版本用 file:// 打开也不丢资源
    assetsInlineLimit: 512 * 1024,
  },
  server: {
    port: 5173,
    host: true,
  },
  optimizeDeps: {
    // 只扫描真正的入口，避免把根目录的「交通帮中台设计规范.html」单文件产物当成入口预构建
    entries: ['index.html', 'studio.html', 'data-platform.html', 'legacy.html'],
  },
})
