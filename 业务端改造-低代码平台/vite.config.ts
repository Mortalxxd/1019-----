import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  base: './',
  resolve: {
    alias: [
      /* 组件包源码直出，按真实包名引用 */
      { find: '@jiaotongbang/ds-vue/styles', replacement: r('../packages/ds-vue/styles/ds-vue.css') },
      { find: '@jiaotongbang/ds-vue', replacement: r('../packages/ds-vue/src') },
      /* ds-vue 的 RichText / Chart 依赖，指回演示站的 node_modules（本文件夹不单独装依赖） */
      { find: '@tiptap', replacement: r('../vue/node_modules/@tiptap') },
      { find: '@visactor/vchart', replacement: r('../vue/node_modules/@visactor/vchart') },
      { find: 'vue', replacement: r('../vue/node_modules/vue') },
      { find: '@', replacement: r('./src') },
    ],
  },
  server: { port: 5188, strictPort: true, fs: { allow: [r('..')] } },
})
