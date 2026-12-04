<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Icon from '@ds-vue/icons/Icon.vue'
import BrandLogo from './BrandLogo.vue'
import SidebarNav from './SidebarNav.vue'
import { getTheme, setTheme } from '@/utils/theme'
import type { ThemeName } from '@/utils/theme'

/** 站点壳层：深色顶栏 + 左侧目录 + 可滚动内容区，结构与 React 版 AppLayout 一致 */
const route = useRoute()
const themeValue = ref<ThemeName>(getTheme())

function applyTheme(next: ThemeName) {
  setTheme(next)
  themeValue.value = next
}

/** 换页时重建页面组件：让页面级的挂载逻辑每次从零开始 */
const routeKey = computed(() => route.fullPath)
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a href="#/" class="brand" aria-label="返回交通帮中台规范首页">
        <span class="brand-logo" aria-hidden="true"><BrandLogo :size="40" /></span>
        <span class="brand-name">交通帮中台规范</span>
        <span class="brand-tag">Vue 版</span>
      </a>
      <div class="topbar-right">
        <div class="theme-switch" role="group" aria-label="主题切换">
          <button
            type="button"
            :class="['theme-switch-item', themeValue === 'light' ? 'is-active' : '']"
            :aria-pressed="themeValue === 'light'"
            @click="applyTheme('light')"
          >
            <Icon name="sun" :size="14" />
            <span class="theme-switch-label">亮色</span>
          </button>
          <button
            type="button"
            :class="['theme-switch-item', themeValue === 'dark' ? 'is-active' : '']"
            :aria-pressed="themeValue === 'dark'"
            @click="applyTheme('dark')"
          >
            <Icon name="moon" :size="14" />
            <span class="theme-switch-label">暗色</span>
          </button>
        </div>
      </div>
    </header>

    <div class="app-body">
      <aside class="sidebar"><SidebarNav /></aside>
      <main class="main">
        <div class="content">
          <div class="content-inner">
            <RouterView :key="routeKey" />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.brand-tag {
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-on-solid-fill);
  color: var(--color-white);
  font-size: 12px;
  line-height: 18px;
}
</style>
