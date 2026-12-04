<script setup lang="ts">
/**
 * 创建应用（原型 `components/CreateAppDialog.vue`）。
 * 四个创建方式：空白 / 按模板 / 按 Excel / AI 生成；业务应用 + 空白创建多一个「开发形态」。
 * AI 段是原型自带的（需求 → 生成候选 → 采纳），这里保留结构，生成走本地模板建议。
 */
import { computed, ref } from 'vue'
import { Button, Icon, Input, Modal, Select, Textarea, message } from '@jiaotongbang/ds-vue'
import { CREATE_TEMPLATES } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(
  defineProps<{
    initialMode?: string
    existingNames?: string[]
  }>(),
  { initialMode: 'blank', existingNames: () => [] },
)

const emit = defineEmits<{
  submitted: [payload: { name: string; description: string; icon: string }]
  excel: []
}>()

const APP_TYPES = [
  { id: 'business', name: '业务应用' },
  { id: 'screen', name: '大屏应用' },
]

const METHODS = [
  { id: 'blank', name: '空白创建' },
  { id: 'template', name: '按模板创建' },
  { id: 'excel', name: '按 Excel 创建', businessOnly: true },
  { id: 'ai', name: 'AI 生成' },
]

const form = ref({
  type: 'business' as 'business' | 'screen',
  method: props.initialMode === 'template' ? 'template' : 'blank',
  template: 'vehicle-hazard',
  development: 'lowcode',
  name: '',
  description: '',
  prompt: '',
  iconUpload: '',
})

const error = ref('')
const running = ref(false)
const proposal = ref<{ provider: string; pages: Array<{ name: string; type: string; fields: string[] }> } | null>(null)

const ways = computed(() => METHODS.filter((m) => form.value.type === 'business' || !('businessOnly' in m && m.businessOnly)))
const templates = computed(() => CREATE_TEMPLATES[form.value.type])

const submitLabel = computed(() => {
  if (form.value.method === 'excel') return '选择 Excel'
  if (form.value.method === 'ai') return '采纳并创建草稿'
  return '创建并进入设计'
})

function selectType(id: string) {
  form.value.type = id as 'business' | 'screen'
  form.value.template = CREATE_TEMPLATES[form.value.type][0][0]
}

function selectMethod(id: string) {
  form.value.method = id
  proposal.value = null
  error.value = ''
}

function generate() {
  if (!form.value.prompt.trim()) {
    error.value = '先写清使用者、页面、字段和需要的操作'
    return
  }
  error.value = ''
  running.value = true
  window.setTimeout(() => {
    running.value = false
    proposal.value = {
      provider: 'template',
      pages: [
        { name: '车辆台账', type: '列表', fields: ['车牌号', '所属组织', '状态'] },
        { name: '隐患整改', type: '表单', fields: ['隐患描述', '整改期限', '责任人'] },
      ],
    }
    message.info('本交付件不调用真实 AI，这里给出的是本地模板建议')
  }, 600)
}

function cancelGenerate() {
  running.value = false
}

function suggestTemplate() {
  proposal.value = {
    provider: 'template',
    pages: [{ name: '基础台账', type: '列表', fields: ['名称', '编号', '状态'] }],
  }
}

function submit() {
  if (form.value.method === 'excel') {
    emit('excel')
    return
  }
  const name = form.value.name.trim() || (form.value.method === 'ai' ? 'AI 生成的应用草稿' : '')
  if (!name) {
    error.value = '应用名称必填'
    return
  }
  if (name.length > 80) {
    error.value = '应用名称不超过 80 字'
    return
  }
  if (props.existingNames.includes(name)) {
    error.value = '已有同名应用，换个名称'
    return
  }
  error.value = ''
  emit('submitted', { name, description: form.value.description.trim(), icon: form.value.iconUpload })
  open.value = false
  form.value = { ...form.value, name: '', description: '', prompt: '', iconUpload: '' }
}
</script>

<template>
  <Modal v-model:open="open" title="创建应用" size="lg">
    <div class="ct-frm">
      <div class="ct-frm-label">应用类型</div>
      <div class="ct-ws-choice">
        <button
          v-for="item in APP_TYPES"
          :key="item.id"
          type="button"
          class="ct-ws-choice-item"
          :class="{ 'is-active': form.type === item.id }"
          @click="selectType(item.id)"
        >
          {{ item.name }}
        </button>
      </div>

      <div class="ct-frm-label">创建方式</div>
      <div class="ct-ws-choice">
        <button
          v-for="item in ways"
          :key="item.id"
          type="button"
          class="ct-ws-choice-item"
          :class="{ 'is-active': form.method === item.id }"
          @click="selectMethod(item.id)"
        >
          {{ item.name }}
        </button>
      </div>

      <label v-if="form.method === 'template'" class="ct-frm-row">
        <span>应用模板</span>
        <Select v-model="form.template" :options="templates.map(([value, label]) => ({ value, label }))" />
      </label>

      <label v-if="form.type === 'business' && form.method === 'blank'" class="ct-frm-row">
        <span>开发形态</span>
        <Select
          v-model="form.development"
          :options="[
            { value: 'lowcode', label: '可视化低代码' },
            { value: 'hybrid', label: '低代码与代码扩展' },
            { value: 'code', label: '独立代码应用' },
          ]"
        />
      </label>

      <template v-if="form.method !== 'excel'">
        <div class="ct-frm-row">
          <span>应用图标</span>
          <div class="ct-ws-iconrow">
            <span class="ct-ws-icon">
              <Icon name="layout-grid" :size="20" />
            </span>
            <Button variant="secondary" icon="upload" @click="message.info('本交付件不接真实文件上传，创建后可在设计里替换图标')">
              上传图标
            </Button>
            <Button v-if="form.iconUpload" variant="text" @click="form.iconUpload = ''">恢复默认</Button>
            <span class="ct-frm-hint">{{ form.iconUpload ? '已使用上传图标' : '未上传时使用默认图标' }}</span>
          </div>
        </div>

        <label class="ct-frm-row">
          <span>应用名称<em>*</em></span>
          <Input v-model="form.name" :max-length="80" placeholder="请输入应用名称" clearable />
        </label>
        <label class="ct-frm-row">
          <span>应用说明</span>
          <Textarea v-model="form.description" :rows="3" placeholder="简要说明应用用途、面向对象与主要能力" />
        </label>
      </template>

      <template v-if="form.method === 'ai'">
        <label class="ct-frm-row">
          <span>应用需求<em>*</em></span>
          <Textarea v-model="form.prompt" :rows="4" placeholder="说明使用者、页面、字段和需要的操作" />
        </label>
        <div class="ct-ws-choice">
          <Button v-if="!running" @click="generate">生成候选</Button>
          <Button v-else @click="cancelGenerate">取消生成</Button>
          <Button @click="suggestTemplate">查看模板建议（不调用 AI）</Button>
        </div>
        <div v-if="proposal" class="ct-ws-proposal">
          <strong>{{ proposal.provider === 'template' ? '本地模板建议，未调用 AI' : 'AI 候选，请核对' }}</strong>
          <ul>
            <li v-for="page in proposal.pages" :key="page.name">
              <b>{{ page.name }} · {{ page.type }}</b>
              <p>{{ page.fields.join('、') }}</p>
            </li>
          </ul>
        </div>
      </template>

      <p v-if="error" class="ct-frm-error" role="alert">{{ error }}</p>
    </div>

    <template #footer>
      <Button @click="open = false">取消</Button>
      <Button variant="primary" :loading="running" @click="submit">{{ submitLabel }}</Button>
    </template>
  </Modal>
</template>
