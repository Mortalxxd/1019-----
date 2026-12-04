<script setup lang="ts">
/**
 * 大屏里的 22 类表单控件预览（对应 React `screen/ScreenFieldVisual.tsx`）。
 *
 * 组件库把表单控件与数据展示放在同一套左栏里，点进画布后控件以只读形态呈现
 * （录入发生在运行时）。这里用中台控件绘制，不接数据、不提交，保证「点一下就能看到实物」。
 */
import { computed } from 'vue'
import { CheckboxGroup, DatePicker, Icon, Input, RadioGroup, Select, Tag, Textarea } from '@jiaotongbang/ds-vue'
import { screenThemeOf, type ScreenComponent } from '../data/screen/screenData'

const props = defineProps<{
  component: ScreenComponent
  themeKey: string
}>()

const OPTIONS = [
  { label: '选项一', value: 'a' },
  { label: '选项二', value: 'b' },
]

const PEOPLE = [
  { label: '林悦 · 应用管理员', value: 'lin' },
  { label: '孙岚 · 运营专员', value: 'sun' },
]

const DEPARTMENTS = [
  { label: '安全监管科', value: 'safety' },
  { label: '运输管理科', value: 'transport' },
]

const LIST_ROWS = [
  { name: '示例记录一', status: '正常' },
  { name: '示例记录二', status: '待处理' },
]

const preset = computed(() => screenThemeOf(props.themeKey))
const placeholder = computed(() => props.component.placeholder || '请输入')
const options = computed(() => {
  const custom = (props.component.options ?? []).map((label, index) => ({ label, value: `o${index + 1}` }))
  return custom.length >= 2 ? custom : OPTIONS
})
</script>

<template>
  <div class="sc-fv" :style="{ color: preset.theme.text }">
    <span class="sc-fv-label">
      {{ component.title }}
      <i v-if="component.required" class="sc-fv-required">*</i>
    </span>
    <div class="sc-fv-body">
      <Input v-if="component.type === 'fc-text'" :placeholder="placeholder" />
      <Textarea v-else-if="component.type === 'fc-textarea'" :rows="3" :placeholder="placeholder" />
      <Input v-else-if="component.type === 'fc-number'" :placeholder="placeholder" />
      <RadioGroup
        v-else-if="component.type === 'fc-radio'"
        :options="options"
        :default-value="options[0]?.value"
        direction="horizontal"
        :name="`sc-${component.id}`"
      />
      <CheckboxGroup
        v-else-if="component.type === 'fc-checkbox'"
        :options="options"
        :default-value="[options[0]?.value ?? '']"
        direction="horizontal"
      />
      <Select
        v-else-if="component.type === 'fc-select'"
        :placeholder="placeholder"
        :options="options"
        model-value=""
        :aria-label="component.title"
      />
      <Select
        v-else-if="component.type === 'fc-multiselect'"
        multiple
        :placeholder="placeholder"
        :options="options"
        :model-value="[]"
        :aria-label="component.title"
      />
      <Select
        v-else-if="component.type === 'fc-person'"
        placeholder="请选择人员"
        :options="PEOPLE"
        model-value=""
        :aria-label="component.title"
      />
      <Select
        v-else-if="component.type === 'fc-department'"
        placeholder="请选择部门"
        :options="DEPARTMENTS"
        model-value=""
        :aria-label="component.title"
      />
      <DatePicker v-else-if="component.type === 'fc-date'" placeholder="选择日期" disabled />
      <div v-else-if="component.type === 'fc-daterange'" class="sc-fv-range">
        <DatePicker placeholder="开始日期" disabled />
        <span class="sc-fv-range-sep">至</span>
        <DatePicker placeholder="结束日期" disabled />
      </div>
      <div v-else-if="component.type === 'fc-image'" class="sc-fv-placeholder">
        <Icon name="photo" :size="20" />
        <span>上传图片</span>
      </div>
      <div v-else-if="component.type === 'fc-upload'" class="sc-fv-placeholder">
        <Icon name="upload" :size="20" />
        <span>上传附件</span>
      </div>
      <div v-else-if="component.type === 'fc-rating'" class="sc-fv-rating">
        <Icon v-for="index in [0, 1, 2, 3, 4]" :key="index" name="star" :size="18" :variant="index < 3 ? 'filled' : 'outline'" />
      </div>
      <div v-else-if="component.type === 'fc-layout'" class="sc-fv-placeholder">
        <Icon name="layout-grid" :size="20" />
        <span>布局容器</span>
      </div>
      <div v-else-if="component.type === 'fc-list'" class="sc-fv-list">
        <div class="sc-fv-list-head">
          <span>名称</span>
          <span>状态</span>
          <span>操作</span>
        </div>
        <div v-for="row in LIST_ROWS" :key="row.name" class="sc-fv-list-row">
          <span>{{ row.name }}</span>
          <span><Tag :tone="row.status === '正常' ? 'green' : 'orange'">{{ row.status }}</Tag></span>
          <span class="sc-fv-list-action">查看</span>
        </div>
      </div>
      <Select
        v-else-if="component.type === 'fc-cascade'"
        placeholder="请选择（逐级）"
        :options="OPTIONS"
        model-value=""
        :aria-label="component.title"
      />
      <div v-else-if="component.type === 'fc-location'" class="sc-fv-placeholder">
        <Icon name="map-pin" :size="20" />
        <span>选择定位</span>
      </div>
      <div v-else-if="component.type === 'fc-signature'" class="sc-fv-placeholder">
        <Icon name="pencil" :size="20" />
        <span>手写签名区</span>
      </div>
      <div v-else-if="component.type === 'fc-richtext'" class="sc-fv-richtext">
        <div class="sc-fv-richtext-bar">
          <b>B</b>
          <i>I</i>
          <span>≡</span>
        </div>
        <Textarea :rows="3" placeholder="请输入内容" />
      </div>
      <div v-else-if="component.type === 'fc-seal'" class="sc-fv-placeholder">
        <Icon name="shield-check" :size="20" />
        <span>电子签章</span>
      </div>
      <Input v-else-if="component.type === 'fc-address'" placeholder="请选择地址" />
    </div>
    <small v-if="component.description" class="sc-fv-desc">{{ component.description }}</small>
  </div>
</template>

<style scoped>
.sc-fv {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: var(--space-1) 0;
  /* 设计态只做呈现，交互动画留给画布本身（拖拽 / 选中） */
  pointer-events: none;
}

.sc-fv-label {
  flex: none;
  font-size: var(--font-size-caption);
  opacity: 0.85;
}

.sc-fv-body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  align-items: flex-start;
}

.sc-fv-body > * {
  width: 100%;
}

.sc-fv-range {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.sc-fv-range > * {
  flex: 1 1 0;
  min-width: 0;
}

.sc-fv-range-sep {
  flex: none;
  font-size: var(--font-size-caption);
  opacity: 0.7;
}

.sc-fv-rating {
  display: flex;
  gap: var(--space-1);
  color: var(--color-warning-border-hover);
}

.sc-fv-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  width: 100%;
  min-height: 56px;
  height: 100%;
  padding: var(--space-2);
  border: 1px dashed var(--color-on-solid-border);
  border-radius: var(--radius-sm);
  background: var(--color-on-solid-fill);
  color: var(--color-on-solid-text-strong);
  font-size: var(--font-size-caption);
}

.sc-fv-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  font-size: var(--font-size-caption);
}

.sc-fv-list-head,
.sc-fv-list-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 88px 56px;
  gap: var(--space-2);
  align-items: center;
  padding: var(--space-1) var(--space-2);
  color: var(--color-on-solid-text-strong);
}

.sc-fv-list-head {
  border-bottom: 1px solid var(--color-on-solid-border);
}

.sc-fv-list-row {
  border-radius: var(--radius-sm);
  background: var(--color-on-solid-fill);
}

.sc-fv-list-action {
  opacity: 0.75;
  text-decoration: underline;
}

.sc-fv-richtext {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
}

.sc-fv-richtext-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-on-solid-border);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: var(--color-on-solid-fill);
  color: var(--color-on-solid-text-strong);
  font-size: var(--font-size-caption);
  opacity: 0.85;
}

.sc-fv-required {
  margin-left: var(--space-1);
  color: var(--color-danger-border);
  font-style: normal;
}

.sc-fv-desc {
  flex: none;
  font-size: var(--font-size-caption);
  opacity: 0.7;
}
</style>
