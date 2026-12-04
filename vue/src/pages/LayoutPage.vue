<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Layout from '@ds-vue/components/Layout.vue'
import Sider from '@ds-vue/components/Sider.vue'
import Menu from '@ds-vue/components/Menu.vue'
import type { MenuItem } from '@ds-vue/components/Menu.vue'
import Text from '@ds-vue/components/Text.vue'

const collapsed = ref(false)
const active = ref('/overview')

const ITEMS: MenuItem[] = [
  { key: '/overview', label: '概览', icon: 'layout-dashboard', href: '#/components/layout' },
  { key: '/apps', label: '应用管理', icon: 'apps', href: '#/components/layout' },
  { key: '/data', label: '数据模型', icon: 'database', href: '#/components/layout' },
  { key: '/flow', label: '流程管理', icon: 'git-branch', href: '#/components/layout' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="布局" description="页面骨架：顶栏 + 侧栏 + 内容区，滚动只发生在内容区。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          布局决定「哪块固定、哪块滚动」。后台类页面固定顶栏与左侧目录，只让内容区滚动；
          侧栏可收起成一列图标，把宽度让给内容。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">横向布局（侧栏 + 内容）、侧栏收起、纯纵向布局。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">横向 · 侧栏 220 + 内容</span>
        <Layout has-sider class="demo-viewport" style="width: 100%; height: 260px">
          <Sider :width="220" collapsible :collapsed="collapsed" @collapse="collapsed = $event">
            <Menu variant="icon" :items="ITEMS" :active-key="active" @select="(key) => (active = key)" />
          </Sider>
          <div style="flex: 1; padding: 20px; overflow: auto">
            <Text tone="secondary">内容区：这里是唯一滚动的地方，侧栏与顶栏保持不动。</Text>
          </div>
        </Layout>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">纵向 · 顶栏 + 内容</span>
        <Layout class="demo-viewport" style="width: 100%; height: 180px">
          <div class="demo-panel" style="border-radius: 0; border: 0; border-bottom: 1px solid var(--color-border-1)">顶栏</div>
          <div style="flex: 1; padding: 20px; overflow: auto"><Text tone="secondary">内容区</Text></div>
        </Layout>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">侧栏收起后只留图标位（56 像素），点箭头来回切换。</p>
      </div>
      <div class="demo-panel">
        <Text tone="secondary">当前侧栏：{{ collapsed ? '已收起（56）' : '展开（220）' }}</Text>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />滚动容器只能是内容区，整页滚动会让顶栏与目录跟着跑。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />侧栏收起状态要记住，下次进来保持上次的选择。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />内容区宽度要给上限（如 1440），超宽屏不要把文字拉成一行。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />切换页面时内容区回到顶部，不要停留在上一页的滚动位置。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />窄屏（小于 900）侧栏改成抽屉，不硬压内容区。</li>
      </ul>
    </section>
  </div>
</template>
