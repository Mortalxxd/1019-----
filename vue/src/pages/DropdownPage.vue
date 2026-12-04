<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Dropdown from '@ds-vue/components/Dropdown.vue'
import Button from '@ds-vue/components/Button.vue'
import Text from '@ds-vue/components/Text.vue'
import { message } from '@ds-vue/components/message'

const pickedKey = ref('card')
const hoverOpen = ref(false)

const BASIC_ITEMS = [
  { key: 'edit', label: '编辑' },
  { key: 'copy', label: '复制' },
  { key: 'share', label: '分享' },
]

const ICON_ITEMS = [
  { key: 'edit', label: '编辑', icon: 'edit' },
  { key: 'copy', label: '复制', icon: 'copy', shortcut: '⌘C' },
  { key: 'move', label: '移动到…', icon: 'folder' },
  { key: 'divider', divider: true, label: '' },
  { key: 'archive', label: '归档', icon: 'archive' },
  { key: 'delete', label: '删除', icon: 'trash', danger: true, shortcut: '⌫' },
]

const SELECT_ITEMS = [
  { key: 'card', label: '卡片视图', icon: 'layout-grid' },
  { key: 'list', label: '列表视图', icon: 'list' },
  { key: 'table', label: '表格视图', icon: 'table' },
]

function onSelect(item: { label?: string }) {
  message.info(`已选择：${item.label ?? ''}`)
}
</script>

<template>
  <div class="page">
    <PageHeader title="下拉菜单" description="把一组次要操作收在一个入口后面，点开才占地方。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          下拉菜单用于「同一对象的多个操作」或「视图切换」，触发器通常是文字按钮、图标按钮或「更多」。
          打开后面板贴触发器展开，点空白、按 Esc、选中任一项都会收起。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础项、带图标与快捷键、危险操作、悬停展开与单选回显。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <Dropdown :items="BASIC_ITEMS" @select="onSelect">
          <Button variant="tertiary" icon="dots">更多操作</Button>
        </Dropdown>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">图标 · 快捷键 · 分隔线 · 危险项</span>
        <Dropdown :items="ICON_ITEMS" @select="onSelect">
          <Button variant="tertiary" icon="chevron-down">操作</Button>
        </Dropdown>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">悬停展开</span>
        <Dropdown v-model:open="hoverOpen" :items="BASIC_ITEMS" trigger="hover" @select="onSelect">
          <Button variant="text">悬停我</Button>
        </Dropdown>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">单选回显 · 右侧打勾</span>
        <Dropdown
          :items="SELECT_ITEMS"
          :selected-key="pickedKey"
          @select="(item) => (pickedKey = item.key)"
        >
          <Button variant="secondary" icon="layout-grid">视图</Button>
        </Dropdown>
        <Text tone="secondary">当前选择：{{ SELECT_ITEMS.find((item) => item.key === pickedKey)?.label }}</Text>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用项</span>
        <Dropdown
          :items="[
            { key: 'view', label: '查看详情', icon: 'eye' },
            { key: 'export', label: '导出（无权限）', icon: 'download', disabled: true },
          ]"
          @select="onSelect"
        >
          <Button variant="text">受限操作</Button>
        </Dropdown>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表格行尾的「更多」、页面顶部的视图切换都用同一个组件。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <span class="btn-state-label">行内</span>
          <Button variant="text" size="small">查看</Button>
          <Dropdown :items="ICON_ITEMS" @select="onSelect">
            <Button variant="text" size="small" icon="dots" aria-label="更多操作" />
          </Dropdown>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />主操作不要藏进下拉：能一步完成的就用按钮。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一个菜单不超过 7 项，超过就分组或改成侧栏。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />危险操作放最后，用结果色，并在选中后二次确认。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />菜单项文案用动词短语，禁用项要让人知道为什么不可点。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />面板不能超出视口：靠近屏幕底部时自动向上翻。</li>
      </ul>
    </section>
  </div>
</template>
