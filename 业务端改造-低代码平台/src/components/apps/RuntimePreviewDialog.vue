<script setup lang="ts">
/**
 * 运行预览（原型 `components/RuntimePreviewDialog.vue`，281 行）。
 * 顶部选「预览页面」与「企业运行导航」；主体是运行态画布。
 * 本交付件不内嵌真实运行站：画布里给明确说明 + 「新标签打开」按钮，不假装渲染。
 */
import { computed, ref } from 'vue'
import { Button, Empty, Icon, Modal, Select, Tag, message } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  app: WsApp | null
  mode?: 'preview' | 'runtime' | 'manage'
  action?: string
}>()

const pageId = ref('')
const nav = ref('enterprise')

const title = computed(() => {
  const action = props.action ?? '预览'
  return `${props.app?.name ?? '应用'} · ${action}`
})

const pages = computed(() => props.app?.pages ?? [])

const modeLabel = computed(() => {
  if (props.mode === 'manage') return '管理端'
  if (props.mode === 'preview') return '设计运行态（只读）'
  return '企业运行态'
})

function openTab() {
  message.info(`已在新标签打开${modeLabel.value}（示意：真实运行站由部署地址提供）`)
}
</script>

<template>
  <Modal v-model:open="open" :title="title" size="xl" :footer="false">
    <div v-if="app" class="ct-ws-panel">
      <div class="ct-ws-grid2">
        <label class="ct-frm-row">
          <span>预览页面</span>
          <Select
            v-model="pageId"
            :options="[{ value: '', label: '应用门户首页' }, ...pages.map((p) => ({ value: p.id, label: p.name }))]"
          />
        </label>
        <label class="ct-frm-row">
          <span>企业运行导航</span>
          <Select
            v-model="nav"
            :options="[
              { value: 'enterprise', label: '企业侧导航' },
              { value: 'manage', label: '管理端导航' },
            ]"
          />
        </label>
      </div>

      <div class="ct-ws-canvas">
        <div class="ct-ws-canvas-bar">
          <Tag tone="blue">{{ modeLabel }}</Tag>
          <span>{{ app.name }} · {{ pageId ? pages.find((p) => p.id === pageId)?.name : '门户首页' }}</span>
          <Button variant="text" @click="openTab">新标签打开</Button>
        </div>
        <div class="ct-ws-canvas-body">
          <Icon name="device-desktop" :size="36" />
          <p>运行态由部署地址渲染，本交付件不内嵌真实运行站。</p>
          <p class="ct-ws-hint">预览是只读的：不起实例、不改部署、不写业务数据。</p>
        </div>
      </div>
    </div>
    <Empty v-else title="先选择一个应用" />
  </Modal>
</template>
