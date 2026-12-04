<script setup lang="ts">
/**
 * 右栏：组件属性（对应 React `screen/ScreenInspector.tsx`）。
 *
 * - 顶部两页签：组件设置 / 数据与交互（原型 `pages.js` 的 `.property-tabs`）；
 * - 页签之上是「位置与尺寸」（横向位置/纵向位置/宽度/高度/层级，原型 `.uv-box-settings`）；
 * - 组件设置下按原型 `UnifiedVisualSettings` 分节：展示内容 → 动态比较样式（指标卡）→
 *   区域边界（地图）→ 查询复用 → 数据绑定；
 * - 数据与交互下是动作设置（原型「点击组件或数据项」）。
 *
 * 分节与「表单设计器」的属性面板同一形态：`h4` 小标题 + 常驻字段，切页签不重排。
 */
import { computed, ref } from 'vue'
import { Button, Checkbox, Input, Select, Tabs, Textarea, Upload } from '@jiaotongbang/ds-vue'
import type { UploadFile } from '@jiaotongbang/ds-vue'
import ScreenColorField from './ScreenColorField.vue'
import { screenCompareColors } from './vchart'
import { SCREEN_ASSETS, SCREEN_DISTRICTS, screenDemoOf } from '../data/screen/screenAssets'
import { SCREEN_GEO_PRESETS, parseScreenGeo } from '../data/screen/screenGeo'
import {
  SCREEN_DATA_TYPES,
  isScreenFieldType,
  screenThemeOf,
  type ScreenBinding,
  type ScreenComponent,
  type ScreenComponentState,
  type ScreenComparison,
  type ScreenDoc,
  type ScreenGeoBoundary,
  type ScreenInteraction,
  type ScreenMapping,
} from '../data/screen/screenData'

type PanelTab = 'props' | 'event'

const props = defineProps<{
  doc: ScreenDoc
  component: ScreenComponent | null
  selection: string[]
}>()

const emit = defineEmits<{
  patch: [patch: Partial<ScreenComponent>]
  patchBinding: [id: string, patch: Partial<ScreenBinding>]
  resetThemeStyle: []
  align: [kind: 'x' | 'y' | 'space']
  openBinding: [binding: ScreenBinding | null]
  /** 打开全部绑定的管理抽屉 */
  manageBindings: []
}>()

const KIND_LABEL: Record<ScreenBinding['kind'], string> = {
  json: '静态示例数据',
  api: '本应用只读 API',
  standard: '数据底座授权资产',
  metric: '数据底座指标',
}

const STATE_OPTIONS: { label: string; value: ScreenComponentState }[] = [
  { label: '普通', value: 'normal' },
  { label: '禁用交互', value: 'disabled' },
  { label: '只读展示', value: 'readonly' },
  { label: '隐藏', value: 'hidden' },
]

const CHART_SERIES_TYPES = ['line', 'area', 'stacked']

const tab = ref<PanelTab>('props')
const geoError = ref('')
/** 每次选完文件就换 key 重置上传器，否则错误文件会占住唯一位，用户改好文件也传不进来 */
const geoAttempt = ref(0)

const preset = computed(() => screenThemeOf(props.doc.theme?.key))
const palette = computed(() => props.doc.theme?.palette ?? preset.value.palette)
const pageComponentCount = computed(() => props.doc.pages.reduce((sum, page) => sum + page.components.length, 0))

const binding = computed(() => props.doc.bindings.find((item) => item.id === props.component?.bindingId))
const asset = computed(() => SCREEN_ASSETS.find((item) => item.id === binding.value?.sourceId))
const demo = computed(() => (props.component ? screenDemoOf(props.component.type) : undefined))
const fields = computed(() => asset.value?.fields ?? demo.value?.fields ?? [])
const needsData = computed(() => Boolean(props.component && SCREEN_DATA_TYPES.includes(props.component.type)))
const isField = computed(() => Boolean(props.component && isScreenFieldType(props.component.type)))
const state = computed<ScreenComponentState>(() => props.component?.state ?? 'normal')

const comparison = computed<ScreenComparison>(() => {
  const fallback = screenCompareColors(props.doc.theme?.key)
  return (
    props.component?.comparison ?? {
      enabled: false,
      field: '',
      label: '环比',
      unit: '%',
      precision: 2,
      placement: 'secondary',
      showArrow: true,
      positiveColor: fallback.positive,
      zeroColor: preset.value.theme.sub,
      negativeColor: fallback.negative,
    }
  )
})

function patch(part: Partial<ScreenComponent>) {
  emit('patch', part)
}

function patchMapping(part: Partial<ScreenMapping>) {
  if (!props.component) return
  patch({ mapping: { ...props.component.mapping, ...part } })
}

function patchInteraction(part: Partial<ScreenInteraction>) {
  if (!props.component) return
  patch({ interaction: { ...props.component.interaction, ...part } })
}

/** 右栏改绑定直接落到文档，不重开弹窗 */
function patchBindingOf(part: Partial<ScreenBinding>) {
  const current = binding.value
  if (!current) return
  emit('patchBinding', current.id, part)
}

function setComparison(part: Partial<ScreenComparison>) {
  patch({ comparison: { ...comparison.value, ...part } })
}

function pickTab(key: string) {
  tab.value = key === 'event' ? 'event' : 'props'
}

const boundaryOptions = computed(() => [
  { label: '示例区域（未上传边界）', value: 'demo' },
  ...SCREEN_GEO_PRESETS.map((item) => ({ label: item.label, value: item.id })),
  ...(props.component?.geojson ? [{ label: '自定义边界（已上传）', value: 'custom' }] : []),
])

async function readFiles(files: UploadFile[]) {
  const file = files[files.length - 1]?.originFile
  geoAttempt.value += 1
  if (!file) return
  const result = parseScreenGeo(await file.text(), file.size)
  if (result.error) {
    geoError.value = result.error
    return
  }
  geoError.value = ''
  patch({ geojson: result.geojson ?? null, geoBoundary: 'custom' })
}

function clearBoundary() {
  geoError.value = ''
  patch({ geojson: null, geoBoundary: 'demo' })
}

function toggleColumn(key: string, next: boolean) {
  if (!props.component) return
  const columns = props.component.mapping.columns
  patchMapping({ columns: next ? [...columns, key] : columns.filter((item) => item !== key) })
}

function toggleFilter(key: 'district' | 'dateFrom', next: boolean) {
  const current = binding.value
  if (!current) return
  const filters = current.filters
  if (key === 'district') {
    patchBindingOf({
      filters: next ? [...new Set([...filters, 'district'])] : filters.filter((item) => item !== 'district'),
    })
    return
  }
  patchBindingOf({
    filters: next
      ? [...new Set([...filters, 'dateFrom', 'dateTo'])]
      : filters.filter((item) => item !== 'dateFrom' && item !== 'dateTo'),
  })
}

function onOpenCurrent() {
  emit('openBinding', binding.value ?? null)
}

function setBindingKind(value: string | string[]) {
  const current = binding.value
  if (!current) return
  const kind = String(Array.isArray(value) ? (value[0] ?? '') : value) as ScreenBinding['kind']
  emit('patchBinding', current.id, { kind, sourceId: kind === 'json' ? '' : current.sourceId })
}

const sourceOptions = computed(() => {
  const kind = binding.value?.kind
  return [
    { label: '请选择', value: '' },
    ...SCREEN_ASSETS.filter((item) => (kind === 'api' ? item.kind === 'api' : item.kind !== 'api')).map((item) => ({
      label: item.name,
      value: item.id,
    })),
  ]
})
</script>

<template>
  <aside class="sc-right" aria-label="组件属性">
    <div v-if="!component" class="sc-inspector-empty">
      选择组件，配置样式、数据和交互。
      <br />
      <br />
      全部页面共 {{ pageComponentCount }} 个组件
    </div>

    <template v-else>
      <div class="sc-prop-tabs">
        <Tabs
          aria-label="组件属性分区"
          size="sm"
          variant="segment"
          :items="[
            { key: 'props', label: '组件设置' },
            { key: 'event', label: '数据与交互' },
          ]"
          :model-value="tab"
          @update:model-value="pickTab"
        />
      </div>

      <div class="sc-prop-scroll">
        <div v-if="selection.length > 1" class="sc-actions">
          <Button variant="tertiary" size="small" @click="emit('align', 'x')">左对齐</Button>
          <Button variant="tertiary" size="small" @click="emit('align', 'y')">顶对齐</Button>
          <Button variant="tertiary" size="small" @click="emit('align', 'space')">水平等距</Button>
        </div>

        <div v-if="tab === 'props'" class="sc-panel-body">
          <div class="sc-box-settings">
            <h4>位置与尺寸</h4>
            <div class="sc-grid2">
              <label class="sc-field">
                <span>横向位置</span>
                <Input type="number" aria-label="横向位置" :model-value="String(component.x)" @update:model-value="(value: string) => patch({ x: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>纵向位置</span>
                <Input type="number" aria-label="纵向位置" :model-value="String(component.y)" @update:model-value="(value: string) => patch({ y: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>宽度</span>
                <Input type="number" aria-label="宽度" :min="30" :model-value="String(component.w)" @update:model-value="(value: string) => patch({ w: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>高度</span>
                <Input type="number" aria-label="高度" :min="25" :model-value="String(component.h)" @update:model-value="(value: string) => patch({ h: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>层级</span>
                <Input type="number" aria-label="层级" :min="0" :model-value="String(component.z)" @update:model-value="(value: string) => patch({ z: Number(value) })" />
              </label>
            </div>
          </div>

          <section class="sc-prop-group">
            <h4>展示内容</h4>
            <label class="sc-field">
              <span>标题</span>
              <Input aria-label="标题" :model-value="component.title" @update:model-value="(value: string) => patch({ title: value })" />
            </label>

            <label v-if="component.type === 'text'" class="sc-field">
              <span>文本</span>
              <Textarea :rows="3" aria-label="文本" :model-value="component.text" @update:model-value="(value: string) => patch({ text: value })" />
            </label>
            <label v-if="component.type === 'image'" class="sc-field">
              <span>图片地址</span>
              <Input aria-label="图片地址" :model-value="component.bgImage" placeholder="https://…" @update:model-value="(value: string) => patch({ bgImage: value })" />
            </label>

            <template v-if="isField">
              <label class="sc-field">
                <span>占位提示</span>
                <Input aria-label="占位提示" :model-value="component.placeholder ?? ''" @update:model-value="(value: string) => patch({ placeholder: value })" />
              </label>
              <label class="sc-field">
                <span>描述</span>
                <Textarea :rows="2" aria-label="描述" :model-value="component.description ?? ''" @update:model-value="(value: string) => patch({ description: value })" />
              </label>
              <label v-if="['fc-radio', 'fc-checkbox', 'fc-select', 'fc-multiselect'].includes(component.type)" class="sc-field">
                <span>选项（每行一项）</span>
                <Textarea
                  :rows="3"
                  aria-label="选项"
                  :model-value="(component.options ?? []).join('\n')"
                  @update:model-value="(value: string) => patch({ options: value.split('\n').map((item) => item.trim()).filter(Boolean) })"
                />
              </label>
              <Checkbox label="必填" :model-value="Boolean(component.required)" @update:model-value="(next: boolean) => patch({ required: next })" />
            </template>

            <!-- 颜色控件自带「色块 + 十六进制 + 箭头」，最小宽度较宽，各占一行 -->
            <ScreenColorField label="文字颜色" :value="component.color" :palette="palette" @change="(value) => patch({ color: value })" />
            <ScreenColorField label="背景颜色" :value="component.background" :palette="palette" @change="(value) => patch({ background: value })" />
            <div class="sc-grid2">
              <label class="sc-field">
                <span>高度</span>
                <Input type="number" aria-label="高度" :min="40" :max="4320" :model-value="String(component.h)" @update:model-value="(value: string) => patch({ h: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>字号</span>
                <Input type="number" aria-label="字号" :min="10" :max="200" :model-value="String(component.fontSize)" @update:model-value="(value: string) => patch({ fontSize: Number(value) })" />
              </label>
            </div>

            <Checkbox label="透明背景" :model-value="Boolean(component.transparentBackground)" @update:model-value="(next: boolean) => patch({ transparentBackground: next })" />

            <!-- 文本 / 时钟默认不画底；配了背景图才铺图，用于顶部标题底板这类素材 -->
            <template v-if="component.type === 'text' || component.type === 'clock'">
              <label class="sc-field">
                <span>背景图地址</span>
                <Input aria-label="背景图地址" :model-value="component.bgImage" placeholder="https://…" @update:model-value="(value: string) => patch({ bgImage: value })" />
              </label>
              <label class="sc-field">
                <span>背景图填充</span>
                <Select
                  aria-label="背景图填充"
                  :model-value="component.bgFit"
                  :options="[
                    { label: '拉伸铺满', value: 'stretch' },
                    { label: '等比覆盖', value: 'cover' },
                    { label: '等比适应', value: 'contain' },
                    { label: '平铺', value: 'repeat' },
                  ]"
                  @update:model-value="(value) => patch({ bgFit: String(value) as ScreenComponent['bgFit'] })"
                />
              </label>
            </template>

            <div v-if="needsData" class="sc-grid2">
              <label class="sc-field">
                <span>标题字号</span>
                <Input type="number" aria-label="标题字号" :min="10" :max="100" :model-value="String(component.titleFontSize || 14)" @update:model-value="(value: string) => patch({ titleFontSize: Number(value) })" />
              </label>
              <label class="sc-field">
                <span>单位字号</span>
                <Input type="number" aria-label="单位字号" :min="10" :max="100" :model-value="String(component.unitFontSize ?? 20)" @update:model-value="(value: string) => patch({ unitFontSize: Number(value) })" />
              </label>
            </div>

            <div class="sc-grid2">
              <label class="sc-field">
                <span>状态</span>
                <Select aria-label="状态" :model-value="state" :options="STATE_OPTIONS" @update:model-value="(value) => patch({ state: String(value) as ScreenComponentState })" />
              </label>
              <label class="sc-field">
                <span>透明度</span>
                <Input type="number" aria-label="透明度" :min="0" :max="1" :model-value="String(component.opacity)" @update:model-value="(value: string) => patch({ opacity: Number(value) })" />
              </label>
            </div>
            <Checkbox label="显示边框" :model-value="component.borderWidth > 0" @update:model-value="(next: boolean) => patch({ borderWidth: next ? 1 : 0 })" />

            <div v-if="needsData" class="sc-grid2">
              <label class="sc-field">
                <span>单位</span>
                <Input aria-label="单位" :model-value="component.unit" @update:model-value="(value: string) => patch({ unit: value })" />
              </label>
              <label class="sc-field">
                <span>小数位数</span>
                <Input type="number" aria-label="小数位数" :min="0" :max="10" :model-value="String(component.precision)" @update:model-value="(value: string) => patch({ precision: Number(value) })" />
              </label>
            </div>
          </section>

          <section v-if="component.type === 'map'" class="sc-prop-group">
            <h4>区域边界</h4>
            <label class="sc-field">
              <span>区域边界</span>
              <Select
                aria-label="区域边界"
                :model-value="component.geoBoundary ?? 'demo'"
                :options="boundaryOptions"
                @update:model-value="(value) => patch({ geoBoundary: String(value) as ScreenGeoBoundary })"
              />
            </label>
            <Upload
              :key="`${component.id}-${geoAttempt}`"
              accept=".json,.geojson"
              :max-size-m-b="1"
              :max-count="1"
              hint="上传获权行政边界 GeoJSON，单个不超过 1MB"
              @change="readFiles"
            />
            <p class="sc-info">区域名称使用 properties.name 与数据维度匹配。未上传时仅呈现示意区域。</p>
            <p v-if="geoError" class="sc-error">{{ geoError }}</p>
            <Button v-if="component.geojson" variant="tertiary" size="small" @click="clearBoundary">清除已上传边界</Button>
          </section>

          <section v-if="component.type === 'metric'" class="sc-prop-group">
            <h4>动态比较样式</h4>
            <Checkbox label="启用比较样式" :model-value="comparison.enabled" @update:model-value="(next: boolean) => setComparison({ enabled: next })" />
            <template v-if="comparison.enabled">
              <label class="sc-field">
                <span>显示位置</span>
                <Select
                  aria-label="显示位置"
                  :model-value="comparison.placement"
                  :options="[
                    { label: '主指标下方', value: 'secondary' },
                    { label: '主指标本身', value: 'value' },
                  ]"
                  @update:model-value="(value) => setComparison({ placement: String(value) as ScreenComparison['placement'] })"
                />
              </label>
              <label class="sc-field">
                <span>比较字段</span>
                <Select
                  aria-label="比较字段"
                  :model-value="comparison.field"
                  :options="[{ label: '请选择数值字段', value: '' }, ...fields.map((field) => ({ label: field.label, value: field.key }))]"
                  @update:model-value="(value) => setComparison({ field: String(value) })"
                />
              </label>
              <div v-if="comparison.placement === 'secondary'" class="sc-grid2">
                <label class="sc-field">
                  <span>比较标题</span>
                  <Input aria-label="比较标题" :model-value="comparison.label" @update:model-value="(value: string) => setComparison({ label: value })" />
                </label>
                <label class="sc-field">
                  <span>比较单位</span>
                  <Input aria-label="比较单位" :model-value="comparison.unit" @update:model-value="(value: string) => setComparison({ unit: value })" />
                </label>
              </div>
              <label class="sc-field">
                <span>比较小数位</span>
                <Input type="number" aria-label="比较小数位" :min="0" :max="10" :model-value="String(comparison.precision)" @update:model-value="(value: string) => setComparison({ precision: Number(value) })" />
              </label>
              <Checkbox label="显示方向箭头" :model-value="comparison.showArrow" @update:model-value="(next: boolean) => setComparison({ showArrow: next })" />
              <ScreenColorField label="大于0颜色" :value="comparison.positiveColor" :palette="palette" @change="(value) => setComparison({ positiveColor: value })" />
              <ScreenColorField label="等于0颜色" :value="comparison.zeroColor" :palette="palette" @change="(value) => setComparison({ zeroColor: value })" />
              <ScreenColorField label="小于0颜色" :value="comparison.negativeColor" :palette="palette" @change="(value) => setComparison({ negativeColor: value })" />
              <p class="sc-info">按来源原值判断方向；颜色由你定义，不重算环比。</p>
            </template>
          </section>

          <template v-if="needsData">
            <section class="sc-prop-group">
              <h4>查询复用</h4>
              <label class="sc-field">
                <span>已命名绑定</span>
                <Select
                  aria-label="已命名绑定"
                  :model-value="component.bindingId"
                  :options="[
                    { label: '独立查询（未复用）', value: '' },
                    ...doc.bindings.map((item) => ({ label: `${item.name} · ${KIND_LABEL[item.kind]}`, value: item.id })),
                  ]"
                  @update:model-value="(value) => patch({ bindingId: String(value) })"
                />
              </label>
              <div class="sc-actions">
                <Button variant="tertiary" size="small" @click="onOpenCurrent">{{ binding ? '编辑当前绑定' : '新建数据绑定' }}</Button>
                <Button variant="text" size="small" @click="emit('manageBindings')">管理全部绑定</Button>
              </div>
              <p class="sc-info">多个组件选同一条绑定即共用来源与刷新策略；字段映射仍各自配置。</p>
            </section>

            <section class="sc-prop-group">
              <h4>数据绑定</h4>
              <template v-if="binding">
                <label class="sc-field">
                  <span>数据来源</span>
                  <Select
                    aria-label="数据来源"
                    :model-value="binding.kind"
                    :options="[
                      { label: KIND_LABEL.json, value: 'json' },
                      { label: KIND_LABEL.api, value: 'api' },
                      { label: KIND_LABEL.standard, value: 'standard' },
                      ...(binding.kind === 'metric' ? [{ label: KIND_LABEL.metric, value: 'metric' }] : []),
                    ]"
                    @update:model-value="setBindingKind"
                  />
                </label>

                <p v-if="binding.kind === 'json'" class="sc-info">静态示例数据在「{{ binding.name }}」的绑定配置里维护记录数组。</p>
                <template v-else>
                  <label class="sc-field">
                    <span>结果路径</span>
                    <Input aria-label="结果路径" :model-value="binding.responsePath" placeholder="items" @update:model-value="(value: string) => patchBindingOf({ responsePath: value })" />
                  </label>
                  <label class="sc-field">
                    <span>{{ binding.kind === 'api' ? '只读 API' : '授权资产' }}</span>
                    <Select
                      :aria-label="binding.kind === 'api' ? '只读 API' : '授权资产'"
                      :model-value="binding.sourceId"
                      :options="sourceOptions"
                      @update:model-value="(value) => patchBindingOf({ sourceId: String(value) })"
                    />
                  </label>
                </template>

                <template v-if="component.type !== 'table'">
                  <label class="sc-field">
                    <span>维度字段</span>
                    <Select
                      aria-label="维度字段"
                      :model-value="component.mapping.label"
                      :options="fields.map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))"
                      @update:model-value="(value) => patchMapping({ label: String(value) })"
                    />
                  </label>
                  <label class="sc-field">
                    <span>数值字段</span>
                    <Select
                      aria-label="数值字段"
                      :model-value="component.mapping.value"
                      :options="fields.map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))"
                      @update:model-value="(value) => patchMapping({ value: String(value) })"
                    />
                  </label>
                </template>

                <template v-if="component.type === 'table'">
                  <div class="sc-field">
                    <span>显示列</span>
                    <div class="sc-checkset">
                      <Checkbox
                        v-for="field in fields"
                        :key="field.key"
                        :label="field.label"
                        :model-value="component.mapping.columns.includes(field.key)"
                        @update:model-value="(next: boolean) => toggleColumn(field.key, next)"
                      />
                    </div>
                  </div>
                  <label class="sc-field">
                    <span>每页条数</span>
                    <Select
                      aria-label="每页条数"
                      :model-value="String(component.limit || 10)"
                      :options="[10, 20, 50, 100].map((size) => ({ label: String(size), value: String(size) }))"
                      @update:model-value="(value) => patch({ limit: Number(value) })"
                    />
                  </label>
                </template>

                <label v-if="CHART_SERIES_TYPES.includes(component.type)" class="sc-field">
                  <span>系列字段</span>
                  <Select
                    aria-label="系列字段"
                    :model-value="component.mapping.series ?? ''"
                    :options="[{ label: '请选择', value: '' }, ...fields.map((field) => ({ label: field.label, value: field.key }))]"
                    @update:model-value="(value) => patchMapping({ series: String(value) })"
                  />
                </label>

                <div class="sc-field">
                  <span>查询参数</span>
                  <div class="sc-checkset">
                    <Checkbox label="辖区" :model-value="binding.filters.includes('district')" @update:model-value="(next: boolean) => toggleFilter('district', next)" />
                    <Checkbox label="日期区间" :model-value="binding.filters.includes('dateFrom')" @update:model-value="(next: boolean) => toggleFilter('dateFrom', next)" />
                  </div>
                </div>

                <label class="sc-field">
                  <span>自动刷新间隔（秒，0 为不刷新）</span>
                  <Input type="number" aria-label="自动刷新间隔" :min="0" :max="3600" :model-value="String(binding.refresh)" @update:model-value="(value: string) => patchBindingOf({ refresh: Number(value) })" />
                </label>

                <p class="sc-info">
                  {{ asset ? `${asset.grain} · ${asset.unit}` : '静态数据' }}
                  <br />
                  {{ asset?.period }}
                  <br />
                  数据水位：本地示例 · 2026-11-04
                </p>
              </template>

              <template v-else>
                <p class="sc-info">
                  尚未绑定数据，画布用示例数据预览（{{ fields.length }} 个字段）。
                  <br />
                  绑定后自动改用真实来源，示例数据不参与发布取数。
                </p>
                <div class="sc-actions">
                  <Button variant="primary" size="small" @click="emit('openBinding', null)">新建数据绑定</Button>
                </div>
              </template>
            </section>
          </template>

          <Button variant="tertiary" size="small" @click="emit('resetThemeStyle')">恢复主题样式</Button>
        </div>

        <div v-else class="sc-panel-body">
          <section class="sc-prop-group">
            <h4>点击动作</h4>
            <label class="sc-field">
              <span>点击动作</span>
              <Select
                aria-label="点击动作"
                :model-value="component.interaction.action"
                :options="[
                  { label: '不执行', value: 'none' },
                  { label: '打开大屏页面', value: 'page' },
                  { label: '更新全屏筛选', value: 'filter' },
                ]"
                @update:model-value="(value) => patchInteraction({ action: String(value) as ScreenComponent['interaction']['action'] })"
              />
            </label>
            <label v-if="component.interaction.action === 'page'" class="sc-field">
              <span>目标页面</span>
              <Select
                aria-label="目标页面"
                :model-value="component.interaction.target"
                :options="[{ label: '请选择', value: '' }, ...doc.pages.map((page) => ({ label: page.name, value: page.id }))]"
                @update:model-value="(value) => patchInteraction({ target: String(value) })"
              />
            </label>
            <template v-if="component.interaction.action === 'filter'">
              <label class="sc-field">
                <span>来源字段</span>
                <Select
                  aria-label="来源字段"
                  :model-value="component.interaction.field"
                  :options="fields.map((field) => ({ label: field.label, value: field.key }))"
                  @update:model-value="(value) => patchInteraction({ field: String(value) })"
                />
              </label>
              <label class="sc-field">
                <span>目标筛选</span>
                <Select
                  aria-label="目标筛选"
                  :model-value="component.interaction.parameter"
                  :options="[
                    { label: '区域', value: 'district' },
                    { label: '风险码', value: 'risk' },
                  ]"
                  @update:model-value="(value) => patchInteraction({ parameter: String(value) as 'district' | 'risk' })"
                />
              </label>
            </template>
            <p class="sc-info">
              跳转继承当前获权范围；无可用字段时不执行，不调用写业务接口。
              <br />
              可选辖区：{{ SCREEN_DISTRICTS.join('、') }}
            </p>
          </section>
        </div>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.sc-right {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border-left: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.sc-inspector-empty {
  padding: var(--space-8) var(--space-4);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  text-align: center;
}

/* 右栏页签（组件设置 / 数据与交互）：固定在顶部，不随内容滚动 */
.sc-prop-tabs {
  display: flex;
  align-items: center;
  flex: none;
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

/* 只有内容区滚动，滚动条不覆盖顶部胶囊 */
.sc-prop-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.sc-panel-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
}

.sc-prop-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-1);
}

.sc-prop-group h4 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.sc-box-settings {
  flex: none;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-1);
}

.sc-box-settings h4 {
  margin: 0 0 var(--space-2);
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.sc-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  margin-bottom: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.sc-grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}

.sc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-bottom: var(--space-2);
}

.sc-checkset {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-3);
}

.sc-info {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-error {
  margin: 0 0 var(--space-2);
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* 容器已自己画通栏线，页签自身的下边框必须关掉，否则两条线叠成一深一浅 */
.sc-prop-tabs :deep(.tabs) {
  border-bottom: 0;
}
</style>
