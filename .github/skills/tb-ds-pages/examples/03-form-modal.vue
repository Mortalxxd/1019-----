<script setup lang="ts">
/**
 * 样例 3 · 新增 / 编辑表单（居中弹窗）
 * 覆盖：Modal + Form + 校验 + 提交 loading + 有未保存内容时的关闭确认
 * 字段 ≤ 8 个用 Modal；超过 8 个改 Drawer（同一套 Form 结构）。
 */
import { computed, ref } from 'vue'
import { Button, Form, FormItem, Input, InputNumber, Modal, Popconfirm, Select, Switch, Textarea, message } from '@jiaotongbang/ds-vue'
import { validateForm } from '@jiaotongbang/ds-vue'
import type { FormRule, SelectOption } from '@jiaotongbang/ds-vue'

const open = ref(false)
const submitting = ref(false)
const mode = ref<'create' | 'edit'>('create')
const errors = ref<Record<string, string>>({})

const form = ref({
  routeName: '',
  status: '启用',
  seats: 45,
  enabled: true,
  note: '',
})

const statusOptions: SelectOption[] = [
  { label: '启用', value: '启用' },
  { label: '停运', value: '停运' },
]

const schema: Record<string, FormRule[]> = {
  routeName: [{ required: true, message: '请填写线路名称' }, { max: 32, message: '最多 32 个字符' }],
  seats: [{ required: true, message: '请填写座位数' }],
}

const dirty = computed(() => Boolean(form.value.routeName || form.value.note))

function openCreate() {
  mode.value = 'create'
  form.value = { routeName: '', status: '启用', seats: 45, enabled: true, note: '' }
  errors.value = {}
  open.value = true
}

function openEdit() {
  mode.value = 'edit'
  form.value = { routeName: '杭州东 — 宁波南', status: '启用', seats: 45, enabled: true, note: '工作日每 30 分钟一班' }
  errors.value = {}
  open.value = true
}

async function submit() {
  errors.value = validateForm(
    { routeName: form.value.routeName, seats: String(form.value.seats) },
    schema,
  )
  if (Object.keys(errors.value).length) return

  submitting.value = true
  try {
    // TODO 替换为真实提交
    await new Promise((resolve) => setTimeout(resolve, 400))
    message.success(mode.value === 'create' ? '已创建' : '已保存')
    open.value = false
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">线路表单</h1>
      <p class="page-desc">演示新增 / 编辑共用一套表单，关闭前有未保存提示。</p>
      <div class="page-header-extra">
        <Button variant="primary" @click="openCreate">新建线路</Button>
        <Button @click="openEdit">编辑示例</Button>
      </div>
    </div>

    <Modal
      v-model:open="open"
      :title="mode === 'create' ? '新建线路' : '编辑线路'"
      description="带 * 的为必填项"
      size="md"
      :loading="submitting"
    >
      <Form layout="vertical" :columns="1">
        <FormItem label="线路名称" required :error="errors.routeName" hint="与站点公告保持一致">
          <Input v-model="form.routeName" placeholder="如：杭州东 — 宁波南" clearable />
        </FormItem>
        <FormItem label="状态">
          <Select v-model="form.status" :options="statusOptions" />
        </FormItem>
        <FormItem label="座位数" required :error="errors.seats">
          <InputNumber v-model="form.seats" :min="1" :max="200" suffix="座" />
        </FormItem>
        <FormItem label="启用" hint="停用后不在售票端展示">
          <Switch v-model="form.enabled" label="启用" />
        </FormItem>
        <FormItem label="备注">
          <Textarea v-model="form.note" :rows="3" :max-length="120" placeholder="补充说明，最多 120 字" />
        </FormItem>
      </Form>

      <template #footer>
        <Popconfirm
          v-if="dirty"
          title="放弃填写的内容？"
          description="关闭后本次修改不会保存。"
          confirm-text="放弃"
          cancel-text="继续填写"
          @confirm="open = false"
        >
          <Button>取消</Button>
        </Popconfirm>
        <Button v-else @click="open = false">取消</Button>
        <Button variant="primary" :loading="submitting" @click="submit">
          {{ mode === 'create' ? '创建' : '保存' }}
        </Button>
      </template>
    </Modal>
  </div>
</template>
