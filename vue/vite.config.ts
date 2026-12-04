import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  base: './',
  resolve: {
    alias: [
      /* 顺序敏感：更具体的 `@ds-vue/styles` 必须排在 `@ds-vue` 前面，否则会被前缀规则吃掉 */
      { find: '@ds-vue/styles', replacement: r('../packages/ds-vue/styles/ds-vue.css') },
      { find: '@ds-vue', replacement: r('../packages/ds-vue/src') },
      /* 包内源码直出，未安装到 node_modules：按真实包名引用时同样指向本地源码 */
      { find: '@jiaotongbang/ds-vue/styles', replacement: r('../packages/ds-vue/styles/ds-vue.css') },
      { find: '@jiaotongbang/ds-vue', replacement: r('../packages/ds-vue/src') },
      /* 包在 packages/ 下，自身没有 node_modules：富文本用的 Tiptap 必须指回演示站的依赖 */
      { find: '@tiptap', replacement: r('./node_modules/@tiptap') },
      { find: '@', replacement: r('./src') },
    ],
  },
  server: {
    port: 5180,
    fs: { allow: [r('..')] },
  },
})
