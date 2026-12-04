<script setup lang="ts">
/**
 * 从 Excel 搭建企业台账（原型 `components/ExcelLedgerDialog.vue`，350 行）。
 * 步骤照原型：上传台账 Excel → 选用工作表 → 台账名称 / 页面办理方式 → 字段映射 → 创建。
 * 本交付件不接真实解析：上传后用一份示例表头走完整个流程。
 */
import { computed, ref } from 'vue'
import { Alert, Button, Input, Modal, Select, Tag, message } from '@jiaotongbang/ds-vue'

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ created: [count: number] }>()

type FieldRow = { id: string; source: string; label: string; key: string; type: string; required: boolean; use: boolean }

const step = ref(0)
const fileName = ref('')
const sheet = ref('Sheet1')
const ledgerName = ref('')
const ledgerDesc = ref('')
const mode = ref('page')

const sheets = ['Sheet1', '隐患整改台账', '车辆基础信息']

const fields = ref<FieldRow[]>([
  { id: 'f1', source: '序号', label: '序号', key: 'no', type: '数字', required: false, use: true },
  { id: 'f2', source: '车牌号', label: '车牌号', key: 'plateNo', type: '文本', required: true, use: true },
  { id: 'f3', source: '检查日期', label: '检查日期', key: 'checkDate', type: '日期', required: true, use: true },
  { id: 'f4', source: '隐患描述', label: '隐患描述', key: 'hazard', type: '多行文本', required: false, use: true },
  { id: 'f5', source: '整改人', label: '整改人', key: 'owner', type: '文本', required: false, use: false },
])

const usedFields = computed(() => fields.value.filter((f) => f.use))

function pickFile() {
  fileName.value = '隐患整改台账.xlsx'
  message.info('本交付件不接真实文件解析，已用示例表头继续')
  step.value = 1
}

function next() {
  if (step.value === 1 && !sheet.value) {
    message.warning('先选一张工作表')
    return
  }
  if (step.value === 2 && !ledgerName.value.trim()) {
    message.warning('台账名称必填')
    return
  }
  step.value = Math.min(3, step.value + 1)
}

function submit() {
  if (!usedFields.value.length) {
    message.warning('至少保留一个字段')
    return
  }
  emit('created', usedFields.value.length)
  open.value = false
  step.value = 0
  fileName.value = ''
  ledgerName.value = ''
}

function toggle(row: FieldRow) {
  row.use = !row.use
}
</script>

<template>
  <Modal v-model:open="open" title="从 Excel 搭建企业台账" size="xl" :footer="false">
    <div class="ct-ws-panel">
      <div class="ct-ws-steps">
        <span v-for="(label, i) in ['上传文件', '选用工作表', '台账信息', '字段映射']" :key="label" :class="{ 'is-done': step >= i, 'is-active': step === i }">
          {{ i + 1 }}. {{ label }}
        </span>
      </div>

      <template v-if="step === 0">
        <label class="ct-frm-row">
          <span>Excel应用名称</span>
          <Input v-model="ledgerName" placeholder="例如：隐患整改台账" />
        </label>
        <label class="ct-frm-row">
          <span>Excel应用说明</span>
          <Input v-model="ledgerDesc" placeholder="说明这张台账给谁用、记录什么" />
        </label>
        <div class="ct-frm-row">
          <span>上传台账Excel</span>
          <Button variant="secondary" icon="upload" @click="pickFile">选择文件</Button>
          <span class="ct-frm-hint">{{ fileName || '支持 .xlsx / .xls' }}</span>
        </div>
      </template>

      <template v-else-if="step === 1">
        <label class="ct-frm-row">
          <span>选用工作表</span>
          <Select v-model="sheet" :options="sheets.map((s) => ({ value: s, label: s }))" />
        </label>
        <Alert tone="primary" title="已识别 5 列" description="序号、车牌号、检查日期、隐患描述、整改人。下一步可改字段名称、类型与必填。" />
      </template>

      <template v-else-if="step === 2">
        <label class="ct-frm-row">
          <span>台账名称</span>
          <Input v-model="ledgerName" placeholder="例如：隐患整改台账" />
        </label>
        <label class="ct-frm-row">
          <span>页面办理方式</span>
          <Select
            v-model="mode"
            :options="[
              { value: 'page', label: '列表页直接办理' },
              { value: 'form', label: '表单页填报' },
            ]"
          />
        </label>
      </template>

      <template v-else>
        <h3>字段映射 <span class="ct-panel-count">已选 {{ usedFields.length }} 个</span></h3>
        <div class="ct-ws-fieldmap">
          <div class="ct-ws-fieldmap-head">
            <span>选用</span><span>字段名称</span><span>字段标识</span><span>字段类型</span><span>必填</span>
          </div>
          <div v-for="row in fields" :key="row.id" class="ct-ws-fieldmap-row">
            <input type="checkbox" :checked="row.use" :aria-label="`选用 ${row.source}`" @change="toggle(row)" />
            <Input v-model="row.label" :aria-label="`字段名称 ${row.source}`" />
            <Input v-model="row.key" :aria-label="`字段标识 ${row.source}`" />
            <strong>{{ row.type }}</strong>
            <Tag :tone="row.required ? 'green' : 'blue'">{{ row.required ? '必填' : '选填' }}</Tag>
          </div>
        </div>
      </template>

      <div class="ct-ws-panel-foot">
        <Button v-if="step > 0" @click="step -= 1">上一步</Button>
        <Button v-if="step < 3" variant="primary" @click="next">下一步</Button>
        <Button v-else variant="primary" @click="submit">创建台账应用</Button>
      </div>
    </div>
  </Modal>
</template>
