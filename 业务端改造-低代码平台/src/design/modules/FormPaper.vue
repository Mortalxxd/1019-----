<script setup lang="ts">
/**
 * 页面纸张：预览态、画布态、运行态共用同一份字段渲染，
 * 保证「页面预览」看到的就是画布上排的组件，不另写一套。
 */
import { computed } from 'vue'
import { Button, Icon, Input, Select, Textarea } from '@jiaotongbang/ds-vue'
import type { StudioField, StudioPage } from '../data/pageDesignData'

export type PaperMode = 'preview' | 'canvas' | 'runtime'

const props = defineProps<{
  page: StudioPage
  mode: PaperMode
  device: 'desktop' | 'mobile'
  selectedField?: string
  values?: Record<string, string>
  hint?: string
}>()

const emit = defineEmits<{
  'field-action': [action: string, fieldId: string]
  'value-change': [key: string, value: string]
  submit: []
  cancel: []
}>()

/** 数据展示组件在画布上的说明文案 */
const VISUAL_HINTS: Record<string, string> = {
  'visual:text': '展示一段固定或取数的文本',
  'visual:image': '展示图片或图组',
  'visual:clock': '当前时间与时区',
  'visual:panel': '装饰性容器与背景',
  'visual:metric': '单个指标的数值与环比',
  'visual:ranking': '按数值排序的榜单',
  'visual:table': '取数后的明细表格',
  'visual:progress': '进度环或进度条',
  'visual:bar': '柱形对比',
  'visual:line': '趋势折线',
  'visual:donut': '环形占比',
  'visual:pie': '饼图占比',
  'visual:area': '面积趋势',
  'visual:scatter': '散点相关性',
  'visual:stacked': '堆叠柱形',
  'visual:map': '区域分布地图',
}

const visibleFields = computed(() => props.page.fields.filter((field) => (field.state ?? 'normal') !== 'hidden'))
const runtime = computed(() => props.mode === 'runtime')
const preview = computed(() => props.mode !== 'runtime')
const showSubmit = computed(
  () =>
    props.mode !== 'canvas' &&
    (props.page.type === 'workflow' || (props.page.type === 'form' && !props.page.settings.hideSubmit)),
)

const paperDescription = computed(() =>
  props.page.id === 'page-mvxl38tgopi' ? '请核对您的信息并提交相关材料。' : '请按实际业务情况填写。',
)

function valueOf(field: StudioField): string {
  return String(props.values?.[field.key] ?? '')
}

function visualHint(field: StudioField): string {
  return VISUAL_HINTS[field.type] ?? '数据展示组件'
}

function isControlDisabled(field: StudioField): boolean {
  return field.state === 'disabled' || field.state === 'readonly'
}

function selectOptions(field: StudioField) {
  return [
    { label: `请选择${field.label}`, value: '' },
    ...(field.options ?? []).map((option) => ({ label: option, value: option })),
  ]
}

function isCanvasField(field: StudioField): boolean {
  return props.mode === 'canvas' && props.selectedField === field.id
}

function fieldPlaceholder(field: StudioField): string {
  return field.placeholder || `请输入${field.label}`
}

function pickField(field: StudioField) {
  if (props.mode === 'canvas') emit('field-action', 'select', field.id)
}
</script>

<template>
  <div class="ct-paper-wrap">
    <div class="ct-form-paper" :class="{ 'is-mobile': device === 'mobile' }">
      <div class="ct-paper-head">
        <span class="ct-paper-emblem" aria-hidden="true">
          <Icon name="users" />
        </span>
        <h2>{{ page.name }}</h2>
        <p>{{ paperDescription }}</p>
      </div>

      <div class="ct-form-grid">
        <div
          v-for="field in visibleFields"
          :key="field.id"
          class="ct-field"
          :class="{ 'ct-canvas-field': mode === 'canvas', 'is-selected': isCanvasField(field) }"
          :tabindex="mode === 'canvas' ? 0 : undefined"
          :role="mode === 'canvas' ? 'button' : undefined"
          @click="pickField(field)"
          @keydown.enter.prevent="pickField(field)"
          @keydown.space.prevent="pickField(field)"
        >
          <span class="ct-field-label" :class="{ 'is-required': field.required }">{{ field.label }}</span>

          <div v-if="field.type.startsWith('visual:')" class="ct-visual-placeholder">
            <strong>{{ field.label }}</strong>
            <span>{{ visualHint(field) }}</span>
          </div>

          <div
            v-else-if="(field.type === 'upload' || field.type === 'image') && (preview || field.state === 'readonly')"
            class="ct-upload-box"
          >
            <Icon name="upload" :size="16" />
            <span>{{ mode === 'canvas' ? '点击上传' : `上传${field.label}` }}</span>
            <small>图片 / PDF</small>
          </div>

          <button v-else-if="field.type === 'upload' || field.type === 'image'" type="button" class="ct-upload-box">
            <Icon name="upload" :size="16" />
            <span>点击上传</span>
            <small>图片 / PDF</small>
          </button>

          <div
            v-else-if="(field.type === 'select' || field.type === 'multiselect') && (preview || field.state === 'readonly')"
            class="ct-input-preview"
          >
            {{ `请选择${field.label}` }}
          </div>

          <Select
            v-else-if="field.type === 'select' || field.type === 'multiselect'"
            :model-value="valueOf(field)"
            :aria-label="field.label"
            :placeholder="`请选择${field.label}`"
            :options="selectOptions(field)"
            @update:model-value="
              (next) => emit('value-change', field.key, Array.isArray(next) ? next[0] ?? '' : next)
            "
          />

          <div
            v-else-if="field.type === 'textarea' && (preview || field.state === 'readonly')"
            class="ct-input-preview is-textarea"
          >
            {{ fieldPlaceholder(field) }}
          </div>

          <Textarea
            v-else-if="field.type === 'textarea'"
            :rows="3"
            :aria-label="field.label"
            :placeholder="field.placeholder"
            :model-value="valueOf(field)"
            @update:model-value="(next: string) => emit('value-change', field.key, next)"
          />

          <div v-else-if="preview" class="ct-input-preview">{{ fieldPlaceholder(field) }}</div>

          <Input
            v-else
            :type="field.type === 'number' ? 'number' : 'text'"
            :aria-label="field.label"
            :placeholder="field.placeholder"
            :disabled="isControlDisabled(field)"
            :model-value="valueOf(field)"
            @update:model-value="(next: string) => emit('value-change', field.key, next)"
          />

          <span v-if="isCanvasField(field)" class="ct-field-tools">
            <button
              type="button"
              title="上移"
              :aria-label="`上移${field.label}`"
              @click.stop="emit('field-action', 'move-up', field.id)"
            >
              <Icon name="arrow-up" :size="12" />
            </button>
            <button
              type="button"
              title="下移"
              :aria-label="`下移${field.label}`"
              @click.stop="emit('field-action', 'move-down', field.id)"
            >
              <Icon name="arrow-down" :size="12" />
            </button>
            <button
              type="button"
              title="复制"
              :aria-label="`复制${field.label}`"
              @click.stop="emit('field-action', 'copy', field.id)"
            >
              <Icon name="copy" :size="12" />
            </button>
            <button
              type="button"
              title="移除"
              :aria-label="`移除${field.label}`"
              @click.stop="emit('field-action', 'remove', field.id)"
            >
              <Icon name="trash" :size="12" />
            </button>
          </span>
        </div>
      </div>

      <div v-if="showSubmit" class="ct-paper-foot">
        <Button v-if="page.type === 'workflow'" variant="tertiary" :disabled="!runtime" @click="emit('cancel')">
          {{ page.settings.workflowButtons.cancelLabel }}
        </Button>
        <Button variant="primary" :disabled="!runtime" @click="emit('submit')">
          {{ page.type === 'workflow' ? page.settings.workflowButtons.submitLabel : '保存数据' }}
        </Button>
      </div>
    </div>

    <p v-if="showSubmit" class="ct-paper-hint">
      {{ hint ?? (runtime ? '预览中不写入业务数据' : '填写体验请打开预览') }}
    </p>
  </div>
</template>

<style scoped>
.ct-paper-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 680px;
}

.ct-form-paper {
  width: 100%;
  max-width: 680px;
  padding: var(--space-6) var(--space-6) var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
  box-shadow: var(--shadow-sm);
}

.ct-form-paper.is-mobile {
  max-width: 390px;
}

.ct-paper-wrap .ct-form-paper {
  max-width: none;
}

.ct-paper-head {
  text-align: center;
}

.ct-paper-emblem {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-bottom: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
}

.ct-paper-head h2 {
  margin: 0 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
}

.ct-paper-head p {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-body);
}

.ct-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
  margin-top: var(--space-5);
}

.ct-form-paper.is-mobile .ct-form-grid {
  grid-template-columns: minmax(0, 1fr);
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

.ct-canvas-field {
  position: relative;
  padding: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
}

.ct-canvas-field:hover {
  border-color: var(--color-primary-border);
}

.ct-canvas-field.is-selected {
  border-color: var(--color-primary-solid);
  background: var(--color-primary-bg-subtle);
}

.ct-field-tools {
  position: absolute;
  top: -12px;
  right: var(--space-2);
  display: inline-flex;
  gap: var(--space-1);
  padding: var(--space-1);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-sm);
  background: var(--color-bg-white);
  box-shadow: var(--shadow-sm);
}

.ct-field-tools button {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 18px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-2);
  cursor: pointer;
}

.ct-field-tools button:hover {
  background: var(--color-primary-solid);
  color: var(--color-bg-white);
}

.ct-visual-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  min-height: 96px;
  padding: var(--space-4);
  border: 1px dashed var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  text-align: center;
}

.ct-visual-placeholder strong {
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
}

.ct-upload-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-4);
  border: 1px dashed var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  cursor: pointer;
}

.ct-upload-box:hover {
  border-color: var(--color-primary-border);
  color: var(--color-primary-text);
}

.ct-upload-box small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

/* 单行输入预览：必须 flex 居中。block + 固定高 + line-height 是「文字偏上」的经典写法——
   行盒只有 17.5px，剩下的 14.5px 全落在文字下方 */
.ct-input-preview {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 var(--space-3);
  overflow: hidden;
  border: 1px solid var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  color: var(--color-text-3);
  line-height: var(--line-height-tight);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ct-input-preview.is-textarea {
  display: block;
  height: auto;
  min-height: 76px;
  padding: var(--space-2) var(--space-3);
  line-height: var(--line-height-relaxed);
  white-space: normal;
}

.ct-paper-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-6);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border-1);
}

.ct-paper-hint {
  margin: var(--space-3) 0 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  text-align: center;
}
</style>
