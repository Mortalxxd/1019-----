<script setup lang="ts">
/**
 * 左栏：组件库 / 页面大纲（对应 React `screen/ScreenPalette.tsx`）。
 *
 * 顶部两个分段页签 → 组件库标题（含类目数）→ 四个分组 → 底部三行提示；
 * 卡片两列、图标在上、淡底，点击与拖入都能添加。「页面大纲」接管原图层能力。
 */
import { ref } from 'vue'
import { Icon, Tabs } from '@jiaotongbang/ds-vue'
import ScreenLayers from './ScreenLayers.vue'
import {
  SCREEN_DRAG_MIME,
  SCREEN_GROUPS,
  SCREEN_PALETTE_ITEMS,
  type ScreenComponentType,
  type ScreenPage,
} from '../data/screen/screenData'

const props = defineProps<{
  page: ScreenPage
  selection: string[]
}>()

const emit = defineEmits<{
  add: [type: ScreenComponentType]
  select: [ids: string[]]
}>()

const tab = ref<'components' | 'outline'>('components')

const TABS = [
  { key: 'components', label: '组件库' },
  { key: 'outline', label: '页面大纲' },
]

function pickTab(key: string) {
  tab.value = key === 'outline' ? 'outline' : 'components'
}

function onDragStart(event: DragEvent, type: ScreenComponentType) {
  if (!event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData(SCREEN_DRAG_MIME, type)
  event.dataTransfer.setData('text/plain', type)
}

function itemsOf(group: string) {
  return SCREEN_PALETTE_ITEMS.filter((item) => item.group === group)
}
</script>

<template>
  <div class="sc-palette-panel">
    <div class="sc-outline-tabs">
      <Tabs aria-label="左栏面板" size="sm" :items="TABS" :model-value="tab" @update:model-value="pickTab" />
    </div>

    <div v-if="tab === 'components'" class="sc-palette-scroll">
      <div class="sc-palette-title">
        组件库 <span>{{ SCREEN_PALETTE_ITEMS.length }} 类组件</span>
      </div>
      <section v-for="group in SCREEN_GROUPS" v-show="itemsOf(group).length" :key="group" class="sc-palette-group">
        <h4>{{ group }}</h4>
        <div class="sc-palette">
          <button
            v-for="item in itemsOf(group)"
            :key="item.type"
            type="button"
            class="sc-palette-item"
            draggable="true"
            @dragstart="onDragStart($event, item.type)"
            @click="emit('add', item.type)"
          >
            <Icon class="sc-palette-icon" :name="item.icon" :size="17" />
            <span>{{ item.name }}</span>
          </button>
        </div>
      </section>
      <p class="sc-palette-note">
        点击或拖入组件
        <br />
        自定义操作使用“按钮”
        <br />
        流程办理按钮由系统提供
      </p>
    </div>

    <ScreenLayers v-else :page="props.page" :selection="props.selection" @select="(ids) => emit('select', ids)" />
  </div>
</template>

<style scoped>
.sc-palette-panel {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.sc-outline-tabs {
  display: flex;
  flex: none;
  padding: var(--space-2) var(--space-3) 0;
  border-bottom: 1px solid var(--color-border-1);
}

.sc-outline-tabs :deep(.tabs) {
  width: 100%;
  border-bottom: 0;
}

.sc-palette-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0 var(--space-3) var(--space-4);
}

.sc-palette-title {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-4);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.sc-palette-title span {
  color: var(--color-text-3);
  font-weight: var(--font-weight-regular);
}

.sc-palette-group {
  margin: var(--space-5) 0;
}

.sc-palette-group h4 {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-regular);
}

.sc-palette {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}

.sc-palette-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  min-width: 0;
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  cursor: grab;
}

.sc-palette-item span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.sc-palette-item:hover {
  border-color: var(--color-primary-border);
  color: var(--color-primary-text);
}

.sc-palette-icon {
  color: var(--color-text-3);
}

.sc-palette-item:hover .sc-palette-icon {
  color: var(--color-primary-text);
}

.sc-palette-note {
  margin: var(--space-6) var(--space-1);
  color: var(--color-text-4);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
