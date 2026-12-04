<script setup lang="ts">
/**
 * 应用设计工作区（全屏）。
 *
 * 从应用宫格点「设计」进入：头部是应用身份 + 草稿状态 + 预览/保存，下面是 7 个模块页签，
 * 内容区按模块切换。各模块自持状态（页面 / 模型 / 流程 / 接口各自一份 mock 种子），
 * 通过 `dirty` 事件回传「有未保存修改」，避免把一个巨型 store 塞进外壳。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Button, Icon, Input, Modal, Tabs, message } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../data/apps'
import type { ProtoApp } from './data/data'
import PagesModule from './modules/PagesModule.vue'
import ModelsModule from './modules/ModelsModule.vue'
import FlowsModule from './modules/FlowsModule.vue'
import ApiModule from './modules/ApiModule.vue'
import PortalModule from './modules/PortalModule.vue'
import SettingsModule from './modules/SettingsModule.vue'
import ReleaseModule from './modules/ReleaseModule.vue'

const props = defineProps<{ open: boolean; app: WsApp | null }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const MODULES = [
  { key: 'pages', label: '页面管理', icon: 'file-text' },
  { key: 'models', label: '数据模型', icon: 'database' },
  { key: 'flows', label: '流程管理', icon: 'sitemap' },
  { key: 'api', label: 'API管理', icon: 'server' },
  { key: 'portal', label: '门户管理', icon: 'layout-grid' },
  { key: 'settings', label: '应用设置', icon: 'settings' },
  { key: 'release', label: '应用发布', icon: 'package' },
] as const

const tab = ref<string>('pages')
const dirty = ref(false)
const draftName = ref('主工作草稿')
const draftOpen = ref(false)
const draftInput = ref('')

/** 宫格数据（WsApp）→ 设计模块认的应用形状（ProtoApp） */
const designApp = computed<ProtoApp | null>(() => {
  const app = props.app
  if (!app) return null
  return {
    id: app.id,
    title: app.name,
    desc: app.description,
    status: app.status,
    tags: [app.category],
    pages: app.pageCount,
    source: app.source,
    version: app.version,
    instances: app.instanceCount,
    owner: app.owner,
    updated: app.updated,
    actions: [],
    icon: app.icon,
  }
})

/** 换应用时回到第一个模块，并把草稿状态清干净（草稿是应用级的） */
watch(
  () => props.app?.id,
  () => {
    tab.value = 'pages'
    dirty.value = false
    draftName.value = '主工作草稿'
  },
)

/**
 * 带蒙层的弹层必须锁住背景滚动。
 * 本交付件的外壳里唯一滚动容器是 `.ct-main-body`（`.ct-app` 已 100vh + overflow hidden），
 * 所以只锁 body 拦不住它——这也是「弹窗开着，滚轮仍把背后内容滚走」的直接原因。
 * `.ct-main-body` 已有 `scrollbar-gutter: stable`，宽度本就不抖；body 才需要补 padding-right。
 */
let releaseScrollLock: (() => void) | null = null

function lockBackgroundScroll() {
  if (releaseScrollLock) return
  const targets = [document.body, document.querySelector<HTMLElement>('.ct-main-body')].filter(
    (el): el is HTMLElement => Boolean(el),
  )
  const saved = targets.map((el) => ({ el, overflow: el.style.overflow, paddingRight: el.style.paddingRight }))
  const gap = window.innerWidth - document.documentElement.clientWidth
  for (const el of targets) {
    el.style.overflow = 'hidden'
    if (gap > 0 && el === document.body) el.style.paddingRight = `${gap}px`
  }
  releaseScrollLock = () => {
    for (const s of saved) {
      s.el.style.overflow = s.overflow
      s.el.style.paddingRight = s.paddingRight
    }
    releaseScrollLock = null
  }
}

watch(
  () => props.open,
  (open) => (open ? lockBackgroundScroll() : releaseScrollLock?.()),
  { immediate: true },
)

onBeforeUnmount(() => releaseScrollLock?.())

function close() {
  if (dirty.value) {
    message.warning('有未保存的修改，已保留草稿内容')
  }
  emit('update:open', false)
}

function saveDraft() {
  dirty.value = false
  message.success(`草稿「${draftName.value}」已保存`)
}

function copyLink() {
  const link = `${window.location.origin}${window.location.pathname}#/workspace/design?app=${props.app?.id ?? ''}`
  navigator.clipboard?.writeText(link).then(
    () => message.success('已复制定位链接'),
    () => message.info(link),
  )
}

function openRename() {
  draftInput.value = draftName.value
  draftOpen.value = true
}

function confirmRename() {
  const next = draftInput.value.trim()
  if (!next) return
  draftName.value = next
  draftOpen.value = false
  dirty.value = true
  message.success('草稿名称已更新')
}
</script>

<template>
  <div
    v-if="open && app && designApp"
    class="ct-designer-layer"
    role="dialog"
    aria-modal="true"
    :aria-label="`${app.name} · 应用设计`"
  >
    <div class="ct-designer-mask" @click="close" />
    <div class="ct-designer">
      <header class="ct-designer-head">
        <div class="ct-designer-identity">
          <Button variant="text" icon="arrow-left" aria-label="返回应用管理" @click="close" />
          <span class="app-icon" :class="`is-${app.toneName}`">
            <Icon :name="app.icon" :size="20" />
          </span>
          <div class="ct-designer-name">
            <strong>{{ app.name }}</strong>
            <div class="ct-designer-context">
              应用设计 <span class="ct-dot">/</span> 开发环境 <span class="ct-dot">·</span>
              <span :class="dirty ? 'is-pending' : 'is-saved'">{{ dirty ? '有未保存修改' : '草稿已保存' }}</span>
            </div>
          </div>
          <Button variant="text" icon="edit" @click="openRename">{{ draftName }}</Button>
        </div>
        <div class="ct-designer-actions">
          <Button variant="secondary" icon="play" @click="message.info('预览将在使用端打开当前页面')">预览</Button>
          <Button variant="primary" icon="save" @click="saveDraft">保存草稿</Button>
          <Button variant="text" @click="copyLink">保存并复制定位链接</Button>
          <Button variant="text" icon="x" aria-label="关闭应用设计" @click="close" />
        </div>
      </header>

      <div class="tabs-bar ct-design-tabs">
        <Tabs :items="MODULES.map((m) => ({ key: m.key, label: m.label }))" :model-value="tab" aria-label="应用设计模块" @update:model-value="(v: string) => (tab = v)" />
        <span class="ct-design-help">{{ app.source }} · {{ app.owner }}</span>
      </div>

      <div class="ct-design-body">
        <PagesModule v-if="tab === 'pages'" :app="designApp" @dirty="dirty = true" @saved="dirty = false" />
        <ModelsModule v-else-if="tab === 'models'" :app="designApp" @dirty="dirty = true" />
        <FlowsModule v-else-if="tab === 'flows'" :app="designApp" @dirty="dirty = true" />
        <ApiModule v-else-if="tab === 'api'" :app="designApp" @dirty="dirty = true" />
        <PortalModule v-else-if="tab === 'portal'" :app="designApp" @dirty="dirty = true" />
        <SettingsModule v-else-if="tab === 'settings'" :app="designApp" @dirty="dirty = true" />
        <ReleaseModule v-else :app="designApp" />
      </div>
    </div>

    <Modal v-model:open="draftOpen" title="重命名草稿" size="sm" :footer="false">
      <div class="ct-stack">
        <p class="ct-muted">草稿只影响自己这一条工作线，不改变已发布版本。</p>
        <Input v-model="draftInput" aria-label="草稿名称" placeholder="请输入草稿名称" />
        <div class="ct-ws-empty-actions">
          <Button @click="draftOpen = false">取消</Button>
          <Button variant="primary" @click="confirmRename">保存</Button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
/* 满屏弹窗也要留边：以原平台**最终生效**的规则为准——
   宽 `100vw - 120px`、高 `100vh - 90px`（左右各 60、上下各 45），圆角 xl、二级阴影 + 遮罩。
   注意原平台 `st-modal` 有两条同名规则，32/24 那条被这条覆盖，抄的时候别抄到作废的那条。

   层级必须用 token：中台 Modal / Drawer 的浮层是 `--z-modal`(1010)，这里若手写更大的数字
   （曾写成 1400），工作区里点开的任何弹窗都会被大弹窗盖住。用 `--z-mask`(1000) 正好压在中台浮层之下。 */
.ct-designer-layer {
  position: fixed;
  inset: 0;
  z-index: var(--z-mask);
  display: grid;
  place-items: center;
}

.ct-designer-mask {
  position: absolute;
  inset: 0;
  background: var(--color-mask);
}

.ct-designer {
  position: relative;
  display: flex;
  flex-direction: column;
  width: calc(100vw - 120px);
  height: calc(100vh - 90px);
  max-width: calc(100vw - 120px);
  max-height: calc(100vh - 90px);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: var(--color-bg-white);
  box-shadow: var(--shadow-hover);
}

.ct-designer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border-1);
}

.ct-designer-identity {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.ct-designer-name {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ct-designer-name strong {
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-designer-context {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-dot {
  padding: 0 var(--space-1);
  color: var(--color-text-4);
}

.is-pending {
  color: var(--color-warning-text);
}

.is-saved {
  color: var(--color-success-text);
}

.ct-designer-actions {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-2);
}

/* 画线与「关掉 .tabs 自己的下边框」都由中台 .tabs-bar 负责，这里只补右侧帮助文字的布局，
   不要再写 border-bottom——写了就是两条线（用户看到的「页签下面多一条灰线」） */
.ct-design-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: var(--space-4);
  padding: 0 var(--space-5);
}

.ct-design-help {
  flex: none;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-design-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.ct-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-muted {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-ws-empty-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
