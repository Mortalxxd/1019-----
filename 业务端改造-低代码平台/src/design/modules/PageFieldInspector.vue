<script setup lang="ts">
/**
 * 页面设计 · 右侧属性面板。
 *
 * 口径来自原型的两层脚本：`form-controls.js` 的 FormPropertyEditor 给分节与控件，
 * `inspector220.js` 是只改呈现的补丁：页签叫「组件设置 / 数据与交互」、顶部有组件头与
 * 分组跳转条、默认值默认折叠、排列与标题位置挪到业务配置之后。两层叠加才是真实长相。
 *
 * 控件全部换成中台组件；复制 / 移除只走画布上的组件工具条。
 */
import { computed, nextTick, ref } from 'vue'
import { Button, Checkbox, Icon, Input, Select, Tabs, Textarea, message } from '@jiaotongbang/ds-vue'
import type { StudioField, StudioPage } from '../data/pageDesignData'
import { FIELD_TYPE_LABEL } from '../data/pageDesignData'
import { API_SEED } from '../data/apiManageData'
import { STUDIO_MODELS } from '../data/modelDesignData'
import { settingsSeed } from '../data/portalSettingsData'
import {
  OPTION_SOURCES,
  asBool,
  asCondition,
  asEvents,
  asNum,
  asStr,
  defaultModes,
  fieldEvents,
  hasDefaultSection,
  hasLayoutSection,
  hasOptionsSection,
  hasTrait,
  hasValidationSection,
  specItems,
  type FieldConfigValue,
  type FieldEventConfig,
  type SpecItem,
  type StudioCondition,
  type StudioFieldConfig,
  type StudioFieldState,
  type StudioOptionSource,
} from '../data/pageFieldSchema'
import PageConditionEditor from './PageConditionEditor.vue'
import PagePropSection from './PagePropSection.vue'

const props = defineProps<{
  field: StudioField | null
  page: StudioPage
  width: number
}>()

const emit = defineEmits<{
  patch: [patch: Partial<StudioField>]
  'patch-config': [patch: StudioFieldConfig]
}>()

type PanelTab = 'props' | 'advanced'
type ConditionKey = 'visibleWhen' | 'requiredWhen' | 'defaultWhen'

const DICTIONARIES = settingsSeed().dictionaries

/** 动作可引用的能力：本应用已启用的 API */
const CAPABILITY_OPTIONS = API_SEED.filter((api) => api.enabled).map((api) => ({ label: api.name, value: api.id }))

const tab = ref<PanelTab>('props')
const openKeys = ref<string[]>(['basic', 'ability', 'validation'])
const actionTarget = ref<string | null>(null)
const actionApi = ref(CAPABILITY_OPTIONS[0]?.value ?? '')
const scrollRef = ref<HTMLDivElement | null>(null)

const typeLabel = computed(() => (props.field ? FIELD_TYPE_LABEL[props.field.type] ?? props.field.type : ''))
const config = computed<StudioFieldConfig>(() => (props.field?.config ?? {}) as StudioFieldConfig)
const events = computed(() => asEvents(config.value.events ?? null))

const isVisual = computed(() => Boolean(props.field?.type.startsWith('visual:')))
const isButton = computed(() => props.field?.type === 'button')
const isList = computed(() => props.field?.type === 'list')

const modelFields = computed(() => {
  const model = STUDIO_MODELS.find((item) => item.id === props.page.modelId)
  return model?.fields ?? []
})

const otherFieldOptions = computed(() =>
  props.page.fields.filter((item) => item.id !== props.field?.id).map((item) => ({ label: item.label, value: item.key })),
)

const propTabs = [
  { key: 'props', label: '组件设置' },
  { key: 'advanced', label: '数据与交互' },
]

const stateTabs = [
  { key: 'normal', label: '普通' },
  { key: 'disabled', label: '禁用' },
  { key: 'readonly', label: '只读' },
  { key: 'hidden', label: '隐藏' },
]

const descriptionPositionOptions = [
  { label: '顶部', value: 'top' },
  { label: '底部', value: 'bottom' },
]

const textFormatOptions = [
  { label: '普通文本', value: 'plain' },
  { label: '中国大陆手机号', value: 'mobileCN' },
  { label: '居民身份证（18位）', value: 'identityCN18' },
  { label: '电子邮箱', value: 'email' },
]

const optionSourceOptions = OPTION_SOURCES.map((item) => ({ label: item.label, value: item.value }))

const widthOptions = [
  { label: '填满当前栏', value: 'full' },
  { label: '当前栏的一半', value: 'half' },
]

const labelPositionOptions = [
  { label: '顶部', value: 'top' },
  { label: '左侧', value: 'left' },
]

const layoutFields = [
  { key: 'width', label: '宽', type: 'text' },
  { key: 'height', label: '高', type: 'text' },
  { key: 'marginTop', label: '上间距(px)', type: 'number' },
  { key: 'marginBottom', label: '下间距(px)', type: 'number' },
  { key: 'marginLeft', label: '左间距(px)', type: 'number' },
  { key: 'marginRight', label: '右间距(px)', type: 'number' },
  { key: 'padding', label: '内边距 padding(px)', type: 'number' },
] as const

const deviceOptions = [
  { key: 'pc', label: 'PC' },
  { key: 'mobile', label: '移动端' },
]

const abilityItems = computed<SpecItem[]>(() => (props.field ? specItems(props.field.type, config.value) : []))

function isOpen(key: string): boolean {
  return openKeys.value.includes(key)
}

function toggleKey(key: string) {
  openKeys.value = isOpen(key) ? openKeys.value.filter((item) => item !== key) : [...openKeys.value, key]
}

/** 分组跳转：先展开目标分节，再把它滚到可视区 */
async function jumpTo(key: string) {
  if (!isOpen(key)) openKeys.value = [...openKeys.value, key]
  await nextTick()
  const host = scrollRef.value
  const target = host?.querySelector<HTMLElement>(`[data-ct-jump="${key}"]`)
  if (!host || !target) return
  host.scrollTo({ top: host.scrollTop + target.getBoundingClientRect().top - host.getBoundingClientRect().top - 8 })
}

function patchField(part: Partial<StudioField>) {
  emit('patch', part)
}

function setConfig(key: string, value: FieldConfigValue | string[]) {
  emit('patch-config', { [key]: Array.isArray(value) ? value[0] ?? '' : value } as StudioFieldConfig)
}

function setLabel(next: string) {
  patchField({ label: next })
}

function setState(state: StudioFieldState) {
  patchField({ state, config: { ...config.value, state } })
}

function condOf(key: ConditionKey) {
  return asCondition(config.value[key] ?? null)
}

function setCondition(key: ConditionKey, next: StudioCondition | null) {
  setConfig(key, next)
}

function specBooleanValue(item: SpecItem): boolean {
  return asBool(
    config.value[item.key],
    item.key === 'allowActions' || item.key === 'allowDetail' || item.key === 'multiple',
  )
}

function specStringValue(item: SpecItem): string {
  return asStr(config.value[item.key], item.options?.[0]?.value ?? '')
}

function specNumberText(item: SpecItem): string {
  return String(asNum(config.value[item.key], 0))
}

function setSpec(item: SpecItem, value: string | string[] | number | boolean) {
  setConfig(item.key, (Array.isArray(value) ? value[0] ?? '' : value) as FieldConfigValue)
}

const defaultModeOptions = computed(() =>
  props.field
    ? defaultModes(props.field.type).map((item) => ({
        label: item.value === 'literal' && props.field?.type === 'date' ? '自定义日期' : item.label,
        value: item.value,
      }))
    : [],
)

const defaultMode = computed(() => asStr(config.value.defaultMode, 'literal'))

function setOptionSource(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  setConfig('optionSource', next as StudioOptionSource)
}

function setDictionary(raw: string | string[]) {
  const id = Array.isArray(raw) ? raw[0] ?? '' : raw
  const dictionary = DICTIONARIES.find((item) => item.id === id)
  setConfig('dictionaryId', id)
  patchField({
    options: (dictionary?.items ?? []).filter((item) => item.enabled).map((item) => item.label),
  })
}

const listGroups = computed(() => {
  if (!props.field || props.field.type !== 'list') return []
  const groups: { key: string; title: string }[] = [
    { key: 'columns', title: '显示字段' },
    { key: 'optionalColumns', title: '可选字段' },
    { key: 'filterFields', title: '筛选字段' },
  ]
  if (asBool(config.value.allowStatistics)) groups.push({ key: 'metrics', title: '核心指标' })
  return groups
})

function pickedOf(key: string): string[] {
  return (asStr(config.value[key]) || '').split(',').filter(Boolean)
}

function toggleListField(groupKey: string, fieldKey: string, checked: boolean) {
  const picked = pickedOf(groupKey)
  setConfig(groupKey, (checked ? [...picked, fieldKey] : picked.filter((key) => key !== fieldKey)).join(','))
}

const devicesPicked = computed(() => (asStr(config.value.devices) || 'pc,mobile').split(',').filter(Boolean))

function toggleDevice(key: string, checked: boolean) {
  setConfig(
    'devices',
    (checked ? [...devicesPicked.value, key] : devicesPicked.value.filter((item) => item !== key)).join(','),
  )
}

const jumps = computed(() => {
  const field = props.field
  if (!field || isVisual.value) return []
  const list = [{ key: 'basic', label: '基础设置' }]
  if (hasOptionsSection(field.type)) list.push({ key: 'options', label: '选项' })
  if (hasDefaultSection(field.type)) list.push({ key: 'default', label: '默认值' })
  list.push({ key: 'ability', label: '组件能力' })
  if (hasValidationSection(field.type)) list.push({ key: 'validation', label: '校验' })
  return list
})

function eventConfig(key: string): FieldEventConfig | undefined {
  return events.value[key]
}

function patchEvents(next: Record<string, FieldEventConfig>) {
  setConfig('events', next)
}

function pickActionApi(value: string | string[]) {
  actionApi.value = Array.isArray(value) ? value[0] ?? '' : value
}

function addAction(eventKey: string, eventLabel: string) {
  if (!actionApi.value) {
    message.warning('请先选择要引用的能力')
    return
  }
  const api = API_SEED.find((item) => item.id === actionApi.value)
  const current = events.value[eventKey] ?? { enabled: true, actions: [] }
  patchEvents({
    ...events.value,
    [eventKey]: {
      enabled: true,
      actions: [...current.actions, { apiId: actionApi.value, label: api?.name ?? actionApi.value }],
    },
  })
  actionTarget.value = null
  message.success(`已为「${eventLabel}」添加动作`)
}

function removeAction(eventKey: string, index: number) {
  const current = events.value[eventKey]
  if (!current) return
  const actions = current.actions.filter((_, i) => i !== index)
  const next: Record<string, FieldEventConfig> = { ...events.value }
  if (actions.length) next[eventKey] = { ...current, actions }
  else delete next[eventKey]
  patchEvents(next)
}

function removeEvent(eventKey: string) {
  const next: Record<string, FieldEventConfig> = { ...events.value }
  delete next[eventKey]
  patchEvents(next)
}

function toggleActionTarget(key: string) {
  actionTarget.value = actionTarget.value === key ? null : key
}

const fieldEventList = computed(() => (props.field ? fieldEvents(props.field.type) : []))
</script>

<template>
  <aside class="ct-props" aria-label="组件属性" :style="{ width: width + 'px' }">
    <div v-if="!field" class="ct-prop-empty">
      <p>选择画布中的字段</p>
      <small>配置属性与交互</small>
    </div>

    <template v-else>
      <div class="ct-prop-tabs">
        <Tabs
          size="sm"
          variant="segment"
          aria-label="组件属性分区"
          :items="propTabs"
          :model-value="tab"
          @update:model-value="(next: string) => (tab = next === 'advanced' ? 'advanced' : 'props')"
        />
      </div>

      <div class="ct-prop-heading">
        <strong>{{ field.label || typeLabel || '未命名组件' }}</strong>
        <small>{{ typeLabel }}{{ field.key ? ` · ${field.key}` : '' }}</small>
      </div>

      <nav v-if="tab === 'props' && jumps.length" class="ct-prop-jumps" aria-label="组件设置分组">
        <button v-for="item in jumps" :key="item.key" type="button" @click="jumpTo(item.key)">
          {{ item.label }}
        </button>
      </nav>

      <div ref="scrollRef" class="ct-prop-scroll">
        <template v-if="tab === 'props'">
          <div v-if="isVisual" class="ct-prop-group">
            <h4>{{ typeLabel }}</h4>
            <p class="ct-prop-note">数据展示类组件的取值与交互在「数据与交互」中配置。</p>

            <div data-ct-jump="ability">
              <PagePropSection title="组件能力" :open="isOpen('ability')" @toggle="toggleKey('ability')">
                <div v-if="abilityItems.length" class="ct-prop-group">
                  <template v-for="item in abilityItems" :key="item.key">
                    <Checkbox
                      v-if="item.kind === 'boolean'"
                      :label="item.label"
                      :model-value="specBooleanValue(item)"
                      @update:model-value="(next: boolean) => setSpec(item, next)"
                    />
                    <label v-else-if="item.kind === 'select'" class="ct-field">
                      <span class="ct-field-label">{{ item.label }}</span>
                      <Select
                        :aria-label="item.label"
                        :model-value="specStringValue(item)"
                        :options="item.options ?? []"
                        @update:model-value="(next) => setSpec(item, next)"
                      />
                    </label>
                    <label v-else class="ct-field">
                      <span class="ct-field-label">{{ item.label }}</span>
                      <Input
                        :type="item.kind === 'number' ? 'number' : 'text'"
                        :aria-label="item.label"
                        :model-value="item.kind === 'number' ? specNumberText(item) : specStringValue(item)"
                        @update:model-value="
                          (next: string) => setSpec(item, item.kind === 'number' ? Number(next) : next)
                        "
                      />
                    </label>
                  </template>
                </div>
                <p v-else class="ct-prop-note">该类组件暂无额外能力项，按默认形态呈现。</p>
              </PagePropSection>
            </div>

            <div v-if="hasLayoutSection(field.type)" data-ct-jump="placement">
              <PagePropSection title="排列与标题位置" :open="isOpen('placement')" @toggle="toggleKey('placement')">
                <div class="ct-prop-group">
                  <label class="ct-field">
                    <span class="ct-field-label">控件宽度（当前栏）</span>
                    <Select
                      aria-label="控件宽度"
                      :model-value="field.width ?? 'full'"
                      :options="widthOptions"
                      @update:model-value="(next) => patchField({ width: next === 'half' ? 'half' : 'full' })"
                    />
                  </label>
                  <label class="ct-field">
                    <span class="ct-field-label">标题位置</span>
                    <Select
                      aria-label="标题位置"
                      :model-value="field.labelPosition ?? 'top'"
                      :options="labelPositionOptions"
                      @update:model-value="
                        (next) => patchField({ labelPosition: next === 'left' ? 'left' : undefined })
                      "
                    />
                  </label>
                  <p class="ct-prop-note">移动端自动填满当前栏，标题置顶。</p>
                </div>
              </PagePropSection>
            </div>
          </div>

          <div v-else class="ct-prop-group">
            <div data-ct-jump="basic">
              <PagePropSection title="基础设置" :open="isOpen('basic')" @toggle="toggleKey('basic')">
                <div class="ct-prop-group">
                  <label v-if="hasTrait(field.type, 'title')" class="ct-field">
                    <span class="ct-field-label is-required">标题</span>
                    <Input :model-value="field.label" :max-length="100" @update:model-value="setLabel" />
                  </label>
                  <label v-if="hasTrait(field.type, 'hint')" class="ct-field">
                    <span class="ct-field-label">输入提示</span>
                    <Input
                      :model-value="asStr(config.hint, field.placeholder ?? '')"
                      :max-length="200"
                      :placeholder="`请输入${field.label}`"
                      @update:model-value="(next: string) => setConfig('hint', next)"
                    />
                  </label>
                  <template v-if="hasTrait(field.type, 'description')">
                    <label class="ct-field">
                      <span class="ct-field-label">描述</span>
                      <Textarea
                        :rows="2"
                        :max-length="1000"
                        :model-value="field.description ?? ''"
                        @update:model-value="(next: string) => patchField({ description: next })"
                      />
                    </label>
                    <label class="ct-field">
                      <span class="ct-field-label">描述位置</span>
                      <Select
                        aria-label="描述位置"
                        :model-value="asStr(config.descriptionPosition, 'bottom')"
                        :options="descriptionPositionOptions"
                        @update:model-value="(next) => setConfig('descriptionPosition', next)"
                      />
                    </label>
                  </template>
                  <div v-if="hasTrait(field.type, 'state')" class="ct-field">
                    <span class="ct-field-label">状态</span>
                    <Tabs
                      variant="segment"
                      size="sm"
                      aria-label="字段状态"
                      :items="stateTabs"
                      :model-value="field.state ?? 'normal'"
                      @update:model-value="(next: string) => setState(next as StudioFieldState)"
                    />
                  </div>
                  <PageConditionEditor
                    label="按条件显示"
                    :condition="condOf('visibleWhen')"
                    :options="otherFieldOptions"
                    @update="(next: StudioCondition | null) => setCondition('visibleWhen', next)"
                  />
                </div>
              </PagePropSection>
            </div>

            <div v-if="hasOptionsSection(field.type)" data-ct-jump="options">
              <div class="ct-prop-group">
                <h4>选项</h4>
                <label class="ct-field">
                  <span class="ct-field-label">选项类型</span>
                  <Select
                    aria-label="选项类型"
                    :model-value="asStr(config.optionSource, 'manual')"
                    :options="optionSourceOptions"
                    @update:model-value="setOptionSource"
                  />
                </label>
                <label v-if="asStr(config.optionSource, 'manual') === 'manual'" class="ct-field">
                  <span class="ct-field-label">选项（每行一项）</span>
                  <Textarea
                    :rows="4"
                    :model-value="(field.options ?? []).join('\n')"
                    @update:model-value="(next: string) => patchField({ options: next.split('\n').filter(Boolean) })"
                  />
                  <small>填写选项名称，选项会自动保存为应用字典，可在「应用设置 → 数据字典」统一维护。</small>
                </label>
                <label v-if="asStr(config.optionSource) === 'dictionary'" class="ct-field">
                  <span class="ct-field-label">选择字典</span>
                  <Select
                    aria-label="选择字典"
                    :model-value="asStr(config.dictionaryId)"
                    :options="DICTIONARIES.map((item) => ({ label: item.name, value: item.id }))"
                    @update:model-value="setDictionary"
                  />
                </label>
                <p v-if="['form', 'linked'].includes(asStr(config.optionSource))" class="ct-prop-note">
                  关联来源在「数据模型」与「API 管理」中维护；这里只登记取值方式，不复制来源数据。
                </p>
                <p v-if="asStr(config.optionSource) === 'api'" class="ct-prop-note">
                  从 API 获取的选项按接口返回实时解析，失败时下拉置空并提示。
                </p>
                <p v-if="asStr(config.optionSource) === 'standard'" class="ct-prop-note">
                  只读取当前应用获权的标准数据行列；不把标准数据复制为本地业务表或授予写回权限。
                </p>
              </div>
            </div>

            <div v-if="hasDefaultSection(field.type)" data-ct-jump="default">
              <PagePropSection title="默认值" :open="isOpen('default')" @toggle="toggleKey('default')">
                <div class="ct-prop-group">
                  <label class="ct-field">
                    <span class="ct-field-label">默认值来源</span>
                    <Select
                      aria-label="默认值来源"
                      :model-value="defaultMode"
                      :options="defaultModeOptions"
                      @update:model-value="(next) => setConfig('defaultMode', next)"
                    />
                  </label>
                  <label v-if="defaultMode === 'literal'" class="ct-field">
                    <span class="ct-field-label">默认值</span>
                    <Input
                      aria-label="默认值"
                      :model-value="asStr(config.defaultValue)"
                      :placeholder="`默认${field.label}`"
                      @update:model-value="(next: string) => setConfig('defaultValue', next)"
                    />
                  </label>
                  <label v-if="defaultMode === 'system'" class="ct-field">
                    <span class="ct-field-label">系统变量</span>
                    <Input
                      aria-label="系统变量"
                      :model-value="asStr(config.systemVariable)"
                      placeholder="如 [system.currentUser]"
                      @update:model-value="(next: string) => setConfig('systemVariable', next)"
                    />
                    <small>取当前登录人、当前时间等系统值，运行时按实际上下文填充。</small>
                  </label>
                  <label v-if="defaultMode === 'form'" class="ct-field">
                    <span class="ct-field-label">联动来源字段</span>
                    <Select
                      aria-label="联动来源字段"
                      :model-value="asStr(config.formSource)"
                      :options="otherFieldOptions"
                      @update:model-value="(next) => setConfig('formSource', next)"
                    />
                  </label>
                  <label v-if="defaultMode === 'formula'" class="ct-field">
                    <span class="ct-field-label">公式</span>
                    <Textarea
                      :rows="3"
                      :model-value="asStr(config.formulaSource)"
                      placeholder="如 SUM([字段标识])"
                      @update:model-value="(next: string) => setConfig('formulaSource', next)"
                    />
                    <small>公式在提交时按当前表单值计算，本轮只保存定义。</small>
                  </label>
                  <template v-if="defaultMode === 'conditional'">
                    <p class="ct-prop-note">
                      从上到下使用首个满足条件的默认值；未匹配时留空。只读当前可读字段，不代替业务校验。
                    </p>
                    <PageConditionEditor
                      label="按条件给默认值"
                      :condition="condOf('defaultWhen')"
                      :options="otherFieldOptions"
                      @update="(next: StudioCondition | null) => setCondition('defaultWhen', next)"
                    />
                  </template>
                </div>
              </PagePropSection>
            </div>

            <div data-ct-jump="ability">
              <PagePropSection title="组件能力" :open="isOpen('ability')" @toggle="toggleKey('ability')">
                <div v-if="abilityItems.length" class="ct-prop-group">
                  <template v-for="item in abilityItems" :key="item.key">
                    <Checkbox
                      v-if="item.kind === 'boolean'"
                      :label="item.label"
                      :model-value="specBooleanValue(item)"
                      @update:model-value="(next: boolean) => setSpec(item, next)"
                    />
                    <label v-else-if="item.kind === 'select'" class="ct-field">
                      <span class="ct-field-label">{{ item.label }}</span>
                      <Select
                        :aria-label="item.label"
                        :model-value="specStringValue(item)"
                        :options="item.options ?? []"
                        @update:model-value="(next) => setSpec(item, next)"
                      />
                    </label>
                    <label v-else class="ct-field">
                      <span class="ct-field-label">{{ item.label }}</span>
                      <Input
                        :type="item.kind === 'number' ? 'number' : 'text'"
                        :aria-label="item.label"
                        :model-value="item.kind === 'number' ? specNumberText(item) : specStringValue(item)"
                        @update:model-value="
                          (next: string) => setSpec(item, item.kind === 'number' ? Number(next) : next)
                        "
                      />
                    </label>
                  </template>
                </div>
                <p v-else class="ct-prop-note">该类组件暂无额外能力项，按默认形态呈现。</p>
              </PagePropSection>
            </div>

            <div v-if="field.type === 'layout'" data-ct-jump="layout">
              <PagePropSection title="布局样式" :open="isOpen('layout')" @toggle="toggleKey('layout')">
                <div class="ct-prop-group">
                  <label v-for="item in layoutFields" :key="item.key" class="ct-field">
                    <span class="ct-field-label">{{ item.label }}</span>
                    <Input
                      :type="item.type"
                      :aria-label="item.label"
                      :model-value="asStr(config[item.key])"
                      @update:model-value="(next: string) => setConfig(item.key, next)"
                    />
                  </label>
                </div>
              </PagePropSection>
            </div>

            <div v-if="listGroups.length" data-ct-jump="list-fields" class="ct-prop-group">
              <div v-for="group in listGroups" :key="group.key" class="ct-checkset">
                <strong>{{ group.title }}</strong>
                <Checkbox
                  v-for="item in modelFields"
                  :key="item.key"
                  :label="item.label"
                  :model-value="pickedOf(group.key).includes(item.key)"
                  @update:model-value="(next: boolean) => toggleListField(group.key, item.key, next)"
                />
                <p v-if="modelFields.length === 0" class="ct-prop-note">先为页面选择数据模型。</p>
              </div>
            </div>

            <div v-if="hasValidationSection(field.type)" data-ct-jump="validation">
              <PagePropSection title="校验" :open="isOpen('validation')" @toggle="toggleKey('validation')">
                <div class="ct-prop-group">
                  <template v-if="field.type === 'text'">
                    <label class="ct-field">
                      <span class="ct-field-label">文本类型</span>
                      <Select
                        aria-label="文本类型"
                        :model-value="asStr(config.textFormat, 'plain')"
                        :options="textFormatOptions"
                        @update:model-value="(next) => setConfig('textFormat', next)"
                      />
                    </label>
                    <p v-if="asStr(config.textFormat, 'plain') !== 'plain'" class="ct-prop-note">
                      格式校验不验证手机号、邮箱的归属或身份证的真实性。
                    </p>
                  </template>
                  <Checkbox
                    v-if="hasTrait(field.type, 'required')"
                    label="必填"
                    :model-value="Boolean(field.required)"
                    @update:model-value="(next: boolean) => patchField({ required: next })"
                  />
                  <PageConditionEditor
                    v-if="hasTrait(field.type, 'required')"
                    label="按条件必填"
                    :condition="condOf('requiredWhen')"
                    :options="otherFieldOptions"
                    @update="(next: StudioCondition | null) => setCondition('requiredWhen', next)"
                  />
                  <template v-if="hasTrait(field.type, 'length')">
                    <label class="ct-field">
                      <span class="ct-field-label">{{ field.type === 'number' ? '最少数字位数' : '最小长度' }}</span>
                      <Input
                        type="number"
                        aria-label="最小长度"
                        :model-value="String(asNum(config.minLength, 0))"
                        @update:model-value="(next: string) => setConfig('minLength', Number(next))"
                      />
                    </label>
                    <label class="ct-field">
                      <span class="ct-field-label">
                        {{ field.type === 'number' ? '最多数字位数' : '最大长度 / 字数上限' }}
                      </span>
                      <Input
                        type="number"
                        aria-label="最大长度"
                        :model-value="
                          String(
                            asNum(config.maxLength, field.type === 'text' ? 200 : field.type === 'textarea' ? 2000 : 0),
                          )
                        "
                        @update:model-value="(next: string) => setConfig('maxLength', Number(next))"
                      />
                    </label>
                  </template>
                  <Checkbox
                    v-if="hasTrait(field.type, 'counter')"
                    label="显示文本计数器"
                    :model-value="asBool(config.counter)"
                    @update:model-value="(next: boolean) => setConfig('counter', next)"
                  />
                </div>
              </PagePropSection>
            </div>

            <div v-if="hasLayoutSection(field.type)" data-ct-jump="placement">
              <PagePropSection title="排列与标题位置" :open="isOpen('placement')" @toggle="toggleKey('placement')">
                <div class="ct-prop-group">
                  <label class="ct-field">
                    <span class="ct-field-label">控件宽度（当前栏）</span>
                    <Select
                      aria-label="控件宽度"
                      :model-value="field.width ?? 'full'"
                      :options="widthOptions"
                      @update:model-value="(next) => patchField({ width: next === 'half' ? 'half' : 'full' })"
                    />
                  </label>
                  <label class="ct-field">
                    <span class="ct-field-label">标题位置</span>
                    <Select
                      aria-label="标题位置"
                      :model-value="field.labelPosition ?? 'top'"
                      :options="labelPositionOptions"
                      @update:model-value="
                        (next) => patchField({ labelPosition: next === 'left' ? 'left' : undefined })
                      "
                    />
                  </label>
                  <p class="ct-prop-note">移动端自动填满当前栏，标题置顶。</p>
                </div>
              </PagePropSection>
            </div>
          </div>
        </template>

        <div v-else class="ct-prop-group">
          <p v-if="isList" class="ct-prop-note">关联数据和自定义操作在属性中配置。</p>
          <p v-else-if="isButton" class="ct-prop-note">
            按钮的事件动作在「页面设置 → 页面操作」中维护；此处只登记数据绑定。
          </p>
          <template v-else-if="field.type === 'layout'">
            <h4>显示设备</h4>
            <Checkbox
              v-for="item in deviceOptions"
              :key="item.key"
              :label="item.label"
              :model-value="devicesPicked.includes(item.key)"
              @update:model-value="(next: boolean) => toggleDevice(item.key, next)"
            />
          </template>
          <template v-else>
            <template v-if="!isVisual">
              <h4>数据绑定</h4>
              <label class="ct-field">
                <span class="ct-field-label">绑定的数据源字段</span>
                <Select
                  aria-label="绑定数据源字段"
                  placeholder="选择数据源字段"
                  :model-value="asStr(config.boundField) || undefined"
                  :disabled="modelFields.length === 0"
                  :options="modelFields.map((item) => ({ label: item.label, value: item.key }))"
                  @update:model-value="(next) => setConfig('boundField', next)"
                />
              </label>
              <p v-if="modelFields.length === 0" class="ct-prop-note">先为页面选择数据模型。</p>
            </template>
            <h4>动作设置</h4>
            <article v-for="item in fieldEventList" :key="item.key" class="ct-event-card">
              <header>
                <strong>{{ item.label }}</strong>
                <Button
                  variant="tertiary"
                  size="small"
                  :icon="eventConfig(item.key) ? 'edit' : 'plus'"
                  @click="toggleActionTarget(item.key)"
                >
                  {{ eventConfig(item.key) ? '编辑动作' : '添加动作' }}
                </Button>
              </header>
              <small>
                {{
                  eventConfig(item.key)
                    ? `${eventConfig(item.key)?.actions.length} 个动作按顺序执行`
                    : '尚未绑定后续操作'
                }}
              </small>
              <ul v-if="eventConfig(item.key)" class="ct-event-actions">
                <li v-for="(action, index) in eventConfig(item.key)?.actions ?? []" :key="`${action.apiId}-${index}`">
                  <Icon name="bolt" :size="13" />
                  <span>{{ action.label }}</span>
                  <Button variant="text" size="small" @click="removeAction(item.key, index)">移除</Button>
                </li>
              </ul>
              <div v-if="actionTarget === item.key" class="ct-event-editor">
                <label class="ct-field">
                  <span class="ct-field-label">引用能力</span>
                  <Select
                    aria-label="引用能力"
                    :model-value="actionApi"
                    :options="CAPABILITY_OPTIONS"
                    @update:model-value="pickActionApi"
                  />
                </label>
                <div class="ct-prop-actions">
                  <Button variant="tertiary" size="small" @click="actionTarget = null">取消</Button>
                  <Button variant="primary" size="small" @click="addAction(item.key, item.label)">添加</Button>
                </div>
              </div>
              <Button
                v-if="eventConfig(item.key)"
                variant="text"
                size="small"
                tone="danger"
                @click="removeEvent(item.key)"
              >
                移除事件
              </Button>
            </article>
            <p v-if="fieldEventList.length === 0" class="ct-prop-note">该类组件没有可登记的事件。</p>
          </template>
        </div>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.ct-props {
  display: flex;
  flex-direction: column;
  width: 320px;
  min-width: 290px;
  max-width: 520px;
  flex: none;
  overflow: hidden;
  border-left: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-prop-tabs {
  display: flex;
  align-items: center;
  flex: none;
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-prop-heading {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4) var(--space-2);
}

.ct-prop-heading strong {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
}

.ct-prop-heading small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  overflow-wrap: anywhere;
}

.ct-prop-jumps {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: var(--space-1);
  padding: 0 var(--space-4) var(--space-2);
  border-bottom: 1px solid var(--color-border-1);
}

.ct-prop-jumps button {
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-sm);
  background: var(--color-fill-1);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  cursor: pointer;
}

.ct-prop-jumps button:hover,
.ct-prop-jumps button:focus-visible {
  border-color: var(--color-primary-border);
  background: var(--color-primary-bg-selected);
  color: var(--color-primary-text);
}

.ct-prop-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: var(--space-2) var(--space-4) var(--space-4);
}

.ct-prop-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-prop-group h4 {
  margin: var(--space-2) 0 0;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-prop-group + .ct-prop-group {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border-1);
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

.ct-field-label.is-required::after {
  content: '*';
  margin-left: var(--space-1);
  color: var(--color-danger-solid);
}

.ct-field small {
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

.ct-prop-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-prop-empty {
  padding: var(--space-8) var(--space-4);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  text-align: center;
}

.ct-prop-empty p {
  margin: 0 0 var(--space-1);
}

.ct-checkset {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  max-height: 240px;
  overflow: auto;
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
}

.ct-checkset strong {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-event-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
}

.ct-event-card header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
}

.ct-event-card header strong {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-event-card > small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-event-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ct-event-actions li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-fill-1);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-event-actions li span {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ct-event-editor {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-2);
  border: 1px dashed var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
}

.ct-event-editor .ct-prop-actions {
  justify-content: flex-end;
}

/* 容器已自己画通栏线，页签自身的下边框必须关掉，否则两条线叠成一深一浅 */
.ct-prop-tabs :deep(.tabs) {
  border-bottom: 0;
}
</style>
