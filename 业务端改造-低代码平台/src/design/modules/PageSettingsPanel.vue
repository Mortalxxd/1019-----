<script setup lang="ts">
/**
 * 页面设置：表单编辑器与大屏编辑器共用同一套外壳与分组。
 *
 * 左侧竖向分组（基础设置 / 消息通知 / 打印设置 / 提交校验 / 页面操作 / 权限设置），
 * 右侧是「分组标题 + 保存页面设置」的头部加分组内容。
 * 各分组常驻挂载、同格叠放，切分组只改可见性 —— 高度取最高分组，面板不重建。
 */
import { computed, ref } from 'vue'
import { Button, Checkbox, Input, Select, Tabs } from '@jiaotongbang/ds-vue'

type PageSettingsTab = 'basic' | 'notifications' | 'print' | 'validation' | 'actions' | 'permission'

interface PageSettingsValues {
  titleMode: 'default' | 'custom'
  title: string
  redirect: 'default' | 'page' | 'url'
  targetPage?: string
  url?: string
  hideNav: boolean
  notifications: boolean
  channel?: 'sms'
  print: boolean
}

defineProps<{ value: PageSettingsValues }>()
const emit = defineEmits<{ change: [patch: Partial<PageSettingsValues>]; save: [] }>()

const PAGE_SETTINGS_TABS: { id: PageSettingsTab; label: string }[] = [
  { id: 'basic', label: '基础设置' },
  { id: 'notifications', label: '消息通知' },
  { id: 'print', label: '打印设置' },
  { id: 'validation', label: '提交校验' },
  { id: 'actions', label: '页面操作' },
  { id: 'permission', label: '权限设置' },
]

const tab = ref<PageSettingsTab>('basic')
const current = computed(() => PAGE_SETTINGS_TABS.find((item) => item.id === tab.value))
const tabs = PAGE_SETTINGS_TABS.map((item) => ({ key: item.id, label: item.label }))

function pickTab(key: string) {
  const hit = PAGE_SETTINGS_TABS.find((item) => item.id === key)
  if (hit) tab.value = hit.id
}

const titleModeOptions = [
  { label: '默认：发起人＋发起的＋页面名称', value: 'default' },
  { label: '自定义标题', value: 'custom' },
]

const redirectOptions = [
  { label: '默认结果页面', value: 'default' },
  { label: '应用内页面', value: 'page' },
  { label: '外部链接', value: 'url' },
]

const channelOptions = [
  { label: '站内通知', value: '' },
  { label: '短信（需绑定服务）', value: 'sms' },
]

function patch(part: Partial<PageSettingsValues>) {
  emit('change', part)
}

function pickTitleMode(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  patch({ titleMode: next === 'custom' ? 'custom' : 'default' })
}

function pickRedirect(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  patch({ redirect: next === 'page' ? 'page' : next === 'url' ? 'url' : 'default' })
}

function pickChannel(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  patch({ channel: next === 'sms' ? 'sms' : undefined })
}
</script>

<template>
  <div class="ct-settings">
    <aside class="ct-settings-nav">
      <Tabs vertical aria-label="页面设置分组" :items="tabs" :model-value="tab" @update:model-value="pickTab" />
    </aside>

    <div class="ct-settings-body">
      <div class="ct-settings-head">
        <h3>{{ current?.label }}</h3>
        <Button variant="primary" size="small" @click="emit('save')">保存页面设置</Button>
      </div>

      <div class="ct-settings-panels">
        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'basic' }">
          <div class="ct-settings-form">
            <slot name="basic-extra" />
            <label class="ct-field">
              <span class="ct-field-label">页面标题</span>
              <Select
                aria-label="页面标题"
                :model-value="value.titleMode"
                :options="titleModeOptions"
                @update:model-value="pickTitleMode"
              />
            </label>
            <label v-if="value.titleMode === 'custom'" class="ct-field">
              <span class="ct-field-label">自定义标题</span>
              <Input :model-value="value.title" @update:model-value="(next: string) => patch({ title: next })" />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">提交后跳转</span>
              <Select
                aria-label="提交后跳转"
                :model-value="value.redirect"
                :options="redirectOptions"
                @update:model-value="pickRedirect"
              />
            </label>
            <label v-if="value.redirect === 'page'" class="ct-field">
              <span class="ct-field-label">目标页面</span>
              <Input
                placeholder="页面名称或标识"
                :model-value="value.targetPage ?? ''"
                @update:model-value="(next: string) => patch({ targetPage: next })"
              />
            </label>
            <label v-if="value.redirect === 'url'" class="ct-field">
              <span class="ct-field-label">链接地址</span>
              <Input
                placeholder="https://"
                :model-value="value.url ?? ''"
                @update:model-value="(next: string) => patch({ url: next })"
              />
            </label>
            <Checkbox
              label="隐藏应用导航，以单页方式呈现"
              :model-value="value.hideNav"
              @update:model-value="(next: boolean) => patch({ hideNav: next })"
            />
          </div>
        </div>

        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'notifications' }">
          <div class="ct-settings-form">
            <Checkbox
              label="任务到达时通知办理人"
              :model-value="value.notifications"
              @update:model-value="(next: boolean) => patch({ notifications: next })"
            />
            <label class="ct-field">
              <span class="ct-field-label">通知通道</span>
              <Select
                aria-label="通知通道"
                :model-value="value.channel ?? ''"
                :options="channelOptions"
                @update:model-value="pickChannel"
              />
            </label>
            <p class="ct-inspector-note">配置供流程消息节点使用。短信渠道需要有效的短信服务。</p>
          </div>
        </div>

        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'print' }">
          <div class="ct-settings-form">
            <p class="ct-inspector-note">尚未配置打印模板，请先绑定模板。</p>
            <Checkbox
              label="允许获权用户查看打印入口"
              :model-value="value.print"
              @update:model-value="(next: boolean) => patch({ print: next })"
            />
          </div>
        </div>

        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'validation' }">
          <div class="ct-settings-form">
            <p class="ct-inspector-note">
              提交校验按「规则组 → 字段条件 → 提示文案」配置，校验时机分为提交前与字段失焦。该能力依赖表单校验规则，已登记为组件需求，尚未在本页开放。
            </p>
          </div>
        </div>

        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'actions' }">
          <div class="ct-settings-form">
            <div class="ct-settings-row">
              <h4>提交与组件事件的流程绑定</h4>
              <Button variant="tertiary" size="small" @click="emit('save')">绑定已有流程</Button>
            </div>
            <p class="ct-inspector-note">这里配置触发事件及输入字段；流程节点在「流程配置」中维护。</p>
            <p class="ct-prop-note">尚未绑定。普通提交仅保存记录，按钮中打开流程表单也不会自动发起流程。</p>
            <slot name="actions-extra" />
          </div>
        </div>

        <div class="ct-settings-panel" :class="{ 'is-active': tab === 'permission' }">
          <div class="ct-settings-form">
            <p class="ct-inspector-note">
              页面权限按提交组与查看组分别授权，字段可见性可逐字段调整。该能力随「应用设置」模块还原，本页暂不开放。
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ct-settings {
  display: flex;
  flex: 1;
  min-height: 0;
}

.ct-settings-nav {
  width: 180px;
  flex: none;
  padding: var(--space-3);
  border-right: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-settings-body {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: var(--space-6) var(--space-8);
  background: var(--color-bg-white);
}

.ct-settings-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.ct-settings-head h3 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-settings-panels {
  display: grid;
}

.ct-settings-panel {
  grid-area: 1 / 1;
  min-width: 0;
}

.ct-settings-panels > .ct-settings-panel:not(.is-active) {
  visibility: hidden;
}

.ct-settings-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 640px;
  padding: var(--space-5);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-settings-row h4 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-inspector-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-prop-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
