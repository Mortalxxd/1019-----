<script setup lang="ts">
/**
 * 02 页面管理涉及的弹窗：新建/编辑页面、移除页面、转为流程页面、交互预览。
 * 「未保存修改」确认由外壳负责，这里不再重复一份。
 */
import { computed, ref } from 'vue'
import { Button, Form, FormItem, Input, Modal, Select, Tag, Tabs, message } from '@jiaotongbang/ds-vue'
import { CREATE_TYPES, STUDIO_PAGES, type StudioPage, type StudioPageType } from '../data/pageDesignData'
import FormPaper from './FormPaper.vue'

interface PageFormValue {
  id?: string
  name: string
  group: string
  type: StudioPageType
  createPath: 'blank' | 'reuse' | 'standard' | 'excel'
  reuseModelId: string
}

const props = defineProps<{
  formValue: PageFormValue | null
  groups: string[]
  removePage: StudioPage | null
  convertPage: StudioPage | null
  previewPage: StudioPage | null
}>()

const emit = defineEmits<{
  'update-form-value': [value: PageFormValue]
  'cancel-form': []
  'submit-form': []
  'cancel-remove': []
  'confirm-remove': []
  'cancel-convert': []
  'confirm-convert': []
  'close-preview': []
}>()

const CREATE_PATHS = [
  { value: 'blank', label: '创建空白' },
  { value: 'reuse', label: '复用本应用数据模型' },
  { value: 'standard', label: '从标准表复制结构' },
  { value: 'excel', label: '从 Excel 创建表单' },
] as const

const editing = computed(() => Boolean(props.formValue?.id))
const formTitle = computed(() => (editing.value ? '编辑页面' : '新建页面'))

const paths = computed(() => {
  const value = props.formValue
  if (!value) return []
  return CREATE_PATHS.filter((path) => value.type === 'form' || (path.value !== 'standard' && path.value !== 'excel')).map(
    (path) =>
      path.value === 'blank'
        ? { ...path, label: value.type === 'workflow' ? '创建空白流程' : '创建空白表单' }
        : { ...path },
  )
})

const reusableModels = computed(() =>
  STUDIO_PAGES.map((page) => page.modelName).filter((name, index, list) => list.indexOf(name) === index),
)

const reuseModelOptions = computed(() => [
  { label: '请选择', value: '' },
  ...reusableModels.value.map((name) => ({ label: name, value: name })),
])

const typeOptions = CREATE_TYPES.map((item) => ({ label: item.label, value: item.value }))

const formNote = computed(() => {
  const value = props.formValue
  if (!value || editing.value) return ''
  if (value.type === 'screen') return '大屏不套用表单权限模板；请配置页面查看权限、门户和数据范围。'
  if (value.createPath === 'reuse') return '首次关联模型须在新页明确授权，不套用默认权限模板。'
  return '新页面默认权限：全体企业成员可提交；成员查看本人提交数据。创建后可在页面权限中调整。'
})

function patch(patchValue: Partial<PageFormValue>) {
  if (!props.formValue) return
  emit('update-form-value', { ...props.formValue, ...patchValue })
}

function pickType(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  patch({ type: next as StudioPageType, createPath: 'blank' })
}

/* ------------------------------------------------------------ 交互预览 */

const device = ref<'desktop' | 'mobile'>('desktop')
const values = ref<Record<string, string>>({})

const deviceItems = [
  { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC 预览' },
  { key: 'mobile', icon: 'device-mobile', ariaLabel: '手机预览' },
]

function pickDevice(key: string) {
  device.value = key === 'mobile' ? 'mobile' : 'desktop'
}

function onValueChange(key: string, value: string) {
  values.value = { ...values.value, [key]: value }
}

function handleSubmit() {
  const page = props.previewPage
  if (!page) return
  const missing = page.fields.find(
    (field) => field.required && field.state !== 'hidden' && !String(values.value[field.key] ?? '').trim(),
  )
  if (missing) {
    message.warning(`请填写「${missing.label}」`)
    return
  }
  message.success('预览提交通过校验；预览不写入业务数据')
}
</script>

<template>
  <Modal
    :open="Boolean(formValue)"
    :title="formTitle"
    :size="formValue?.createPath === 'standard' ? 'xl' : 'lg'"
    :mask-closable="false"
    :footer="false"
    @close="emit('cancel-form')"
  >
    <div v-if="formValue" class="ct-dialog-form">
      <Form :columns="1">
        <FormItem label="页面名称" required>
          <Input
            :model-value="formValue.name"
            :max-length="60"
            @update:model-value="(next: string) => patch({ name: next })"
          />
        </FormItem>
      </Form>

      <p v-if="!editing" class="ct-dialog-note">{{ formNote }}</p>

      <Form :columns="1">
        <FormItem label="所属分组">
          <Input
            list="ct-page-groups"
            :model-value="formValue.group"
            @update:model-value="(next: string) => patch({ group: next })"
          />
        </FormItem>
      </Form>
      <datalist id="ct-page-groups">
        <option v-for="group in groups" :key="group" :value="group" />
      </datalist>

      <Form :columns="1">
        <FormItem label="页面类型">
          <Select
            aria-label="页面类型"
            :model-value="formValue.type"
            :disabled="editing"
            :options="typeOptions"
            @update:model-value="pickType"
          />
        </FormItem>
      </Form>

      <Form v-if="!editing && (formValue.type === 'form' || formValue.type === 'workflow')" :columns="1">
        <FormItem label="创建方式">
          <Select
            aria-label="创建方式"
            :model-value="formValue.createPath"
            :options="paths"
            @update:model-value="
              (value) => patch({ createPath: (Array.isArray(value) ? value[0] ?? '' : value) as PageFormValue['createPath'] })
            "
          />
        </FormItem>
      </Form>

      <template v-if="!editing && formValue.createPath === 'reuse'">
        <Form :columns="1">
          <FormItem label="本应用自有模型" required>
            <Select
              aria-label="本应用自有模型"
              :model-value="formValue.reuseModelId"
              :options="reuseModelOptions"
              @update:model-value="
                (value) => patch({ reuseModelId: Array.isArray(value) ? value[0] ?? '' : value })
              "
            />
          </FormItem>
        </Form>
        <p class="ct-dialog-note">
          引用相同模型，不复制记录。已有字段生成可搭建控件；实际权限与来源页取交集。原流程不复制。
        </p>
      </template>

      <p v-if="!editing && formValue.createPath === 'standard'" class="ct-dialog-note">
        只复制字段结构为应用自有模型，不复制原数据，也不直接读写原表；之后的结构调整由本应用维护。
      </p>

      <p v-if="!editing && formValue.type === 'workflow'" class="ct-dialog-note">
        创建页面后，在「流程配置」选择新建或复制流程。空白创建时建立自有模型；复用时使用选定模型，不自动复制原流程。
      </p>

      <p v-if="editing" class="ct-dialog-note">
        现有字段、数据模型、流程与历史记录保持关联。普通表单可通过「转为流程页面」入口转换。
      </p>

      <div class="ct-dialog-actions">
        <Button variant="tertiary" @click="emit('cancel-form')">取消</Button>
        <Button variant="primary" :disabled="!formValue.name.trim()" @click="emit('submit-form')">
          保存页面草稿
        </Button>
      </div>
    </div>
  </Modal>

  <Modal
    :open="Boolean(removePage)"
    title="移除页面"
    size="sm"
    :mask-closable="false"
    :footer="false"
    @close="emit('cancel-remove')"
  >
    <p class="ct-dialog-text">
      确认从当前草稿移除「{{ removePage?.name }}」？模型与已发布版本保留。有引用或业务数据的页面不能直接移除。
    </p>
    <div class="ct-dialog-actions">
      <Button variant="tertiary" @click="emit('cancel-remove')">取消</Button>
      <Button variant="primary" tone="danger" @click="emit('confirm-remove')">确认移除</Button>
    </div>
  </Modal>

  <Modal
    :open="Boolean(convertPage)"
    title="转为流程页面"
    size="lg"
    :mask-closable="false"
    :footer="false"
    @close="emit('cancel-convert')"
  >
    <div class="ct-dialog-form">
      <p class="ct-dialog-text">将「{{ convertPage?.name }}」转为流程页面，并创建本页默认流程。</p>
      <dl class="ct-dialog-detail">
        <div>
          <dt>页面编号</dt>
          <dd class="ct-mono">{{ convertPage?.id }}</dd>
        </div>
        <div>
          <dt>沿用模型</dt>
          <dd>{{ convertPage?.modelName }}</dd>
        </div>
      </dl>
      <p class="ct-dialog-text">尚无环境业务记录。</p>
      <p class="ct-dialog-note">
        保留原页面、模型、字段和已有记录。仅改变当前草稿；发布新版本后，新提交才进入流程，旧记录不会自动补发审批。
      </p>
      <div class="ct-dialog-actions">
        <Button variant="tertiary" @click="emit('cancel-convert')">取消</Button>
        <Button variant="primary" @click="emit('confirm-convert')">确认转换</Button>
      </div>
    </div>
  </Modal>

  <Modal
    :open="Boolean(previewPage)"
    description="按当前草稿检查填写体验；预览不会提交业务数据。"
    size="xl"
    :footer="false"
    @close="emit('close-preview')"
  >
    <template #head>
      <span class="ct-dialog-title">
        {{ previewPage?.name }}
        <Tag>交互预览</Tag>
      </span>
    </template>

    <div v-if="previewPage" class="ct-preview-modal">
      <div class="ct-preview-modal-bar">
        <Tabs
          variant="segment"
          aria-label="预览终端"
          :items="deviceItems"
          :model-value="device"
          @update:model-value="pickDevice"
        />
      </div>
      <div class="ct-preview-modal-stage">
        <FormPaper
          :page="previewPage"
          mode="runtime"
          :device="device"
          :values="values"
          @value-change="onValueChange"
          @submit="handleSubmit"
          @cancel="emit('close-preview')"
        />
      </div>
    </div>

    <template #footer>
      <Button variant="tertiary" @click="emit('close-preview')">关闭预览</Button>
    </template>
  </Modal>
</template>

<style scoped>
.ct-dialog-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-dialog-note {
  margin: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-dialog-text {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  line-height: var(--line-height-relaxed);
}

.ct-dialog-detail {
  margin: 0;
  font-size: var(--font-size-caption);
}

.ct-dialog-detail > div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-1) 0;
}

.ct-dialog-detail dt {
  color: var(--color-text-3);
}

.ct-dialog-detail dd {
  margin: 0;
  color: var(--color-text-1);
}

.ct-mono {
  font-family: var(--font-family-mono);
}

.ct-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
}

.ct-dialog-title {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-preview-modal {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
}

.ct-preview-modal-bar {
  position: relative;
  display: flex;
  justify-content: center;
  gap: var(--space-3);
}

.ct-preview-modal-stage {
  display: flex;
  justify-content: center;
  padding: var(--space-5) var(--space-5) 0;
  overflow: auto;
  border-radius: var(--radius-lg);
  background: var(--color-fill-1);
}
</style>
