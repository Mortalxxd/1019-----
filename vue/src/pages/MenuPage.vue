<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Menu from '@ds-vue/components/Menu.vue'
import type { MenuItem } from '@ds-vue/components/Menu.vue'
import Text from '@ds-vue/components/Text.vue'

const active = ref('/design/pages')
const openKeys = ref<string[]>(['design'])
const activeIcon = ref('overview')
const activeHover = ref('apps')

const TREE_ITEMS: MenuItem[] = [
  { key: 'apps', label: '应用管理', href: '#/components/menu', badge: 10 },
  {
    key: 'design',
    label: '应用设计',
    children: [
      { key: 'group-work', label: '设计工作区', group: true },
      { key: '/design/pages', label: '页面管理', href: '#/components/menu' },
      { key: '/design/data', label: '数据模型', href: '#/components/menu' },
      {
        key: 'group-ext',
        label: '扩展能力',
        group: true,
      },
      { key: '/design/api', label: 'API管理', href: '#/components/menu' },
      { key: '/design/portal', label: '门户管理', href: '#/components/menu', badge: 2 },
      { key: '/design/off', label: '应用发布（未开通）', href: '#/components/menu', disabled: true },
    ],
  },
  { key: 'help', label: '使用帮助', href: '#/components/menu' },
]

const PLAIN_ITEMS: MenuItem[] = [
  { key: 'a', label: '全部应用', href: '#/components/menu' },
  { key: 'b', label: '我可设计的', href: '#/components/menu' },
  { key: 'c', label: '企业在用', href: '#/components/menu' },
]

const ICON_ITEMS: MenuItem[] = [
  { key: 'overview', label: '概览 Overview', icon: 'layout-dashboard', href: '#/components/menu' },
  { key: 'apps', label: '应用管理 Apps', icon: 'apps', href: '#/components/menu' },
  { key: 'data', label: '数据模型 Data', icon: 'database', href: '#/components/menu' },
  { key: 'flow', label: '流程管理 Flow', icon: 'git-branch', href: '#/components/menu' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="菜单" description="左侧目录的统一写法：折叠、子级、分组与计数。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          菜单只负责「去哪里」：一级目录可折叠，二级目录平铺，分组小标题不可点击。
          选中项用主题色浅底 + 主题色文字 + 同色图标，让人一眼看出当前在哪。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">树形（图标 + 引导线）、纯文字、带图标三种形态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">树形 · 可折叠 + 分组 + 计数 + 禁用</span>
        <div class="menu-demo-box">
          <Menu :open-keys="openKeys" variant="tree" @update:open-keys="(keys) => (openKeys = keys)" :items="TREE_ITEMS" :active-key="active" @select="(key) => (active = key)" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">纯文字 · 只有一级</span>
        <div class="menu-demo-box">
          <Menu :items="PLAIN_ITEMS" :active-key="'b'" @select="() => undefined" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带图标 · 一级带图</span>
        <div class="menu-demo-box">
          <Menu variant="icon" :items="ICON_ITEMS" :active-key="activeIcon" @select="(key) => (activeIcon = key)" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">同一套菜单也用于顶栏横排（只取一级，不展开子级）。</p>
      </div>
      <div class="demo-panel">
        <Menu mode="horizontal" :items="ICON_ITEMS" :active-key="activeHover" @select="(key) => (activeHover = key)" />
        <Text tone="secondary" style="display: block; margin-top: 12px">
          横排时子级不展开：需要二级目录就回到左侧栏。
        </Text>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />目录层级不超过三层：再深就改成页面内的页签或左侧树。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一级目录默认全部收起或只展开当前所在组，不要一次全开。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />分组小标题只是切段，不可点击、不可选中。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />计数徽标只标「有多少条」，不要用来放状态色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选中态与悬停态要能区分：选中是主题色浅底，悬停只是浅灰。</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.menu-demo-box {
  width: 280px;
  padding: 12px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-2);
}
</style>
