<script setup lang="ts">
/**
 * 样例 7 · 多步骤业务页
 * 覆盖：Steps 步骤条 + 分步表单 + 上一步/下一步禁用 + 放弃确认 + 每步校验
 */
import { computed, ref } from 'vue'
import { Button, Form, FormItem, Input, Popconfirm, Select, Steps, message } from '@jiaotongbang/ds-vue'
import { validateForm } from '@jiaotongbang/ds-vue'
import type { FormRule, SelectOption, StepItem } from '@jiaotongbang/ds-vue'

const current = ref(0)
const submitting = ref(false)
const errors = ref<Record<string, string>>({})

const steps: StepItem[] = [
  { title: '线路信息', description: '名称与起讫站' },
  { title: '班次设置', description: '发车间隔与票价' },
  { title: '确认提交', description: '核对后提交审核' },
]

const form = ref({
  routeName: '',
  startStation: '',
  endStation: '',
  interval: '30',
  price: '',
})

const intervalOptions: SelectOption[] = [
  { label: '15 分钟', value: '15' },
  { label: '30 分钟', value: '30' },
  { label: '60 分钟', value: '60' },
]

const schemaByStep: Record<number, Record<string, FormRule[]>> = {
  0: {
    routeName: [{ required: true, message: '请填写线路名称' }],
    startStation: [{ required: true, message: '请填写起点站' }],
    endStation: [{ required: true, message: '请填写终点站' }],
  },
  1: {
    price: [{ required: true, message: '请填写票价' }, { pattern: /^\d+(\.\d{1,2})?$/, message: '最多两位小数' }],
  },
  2: {},
}

const currentSchema = computed(() => {
  const schema = schemaByStep[current.value] ?? {}
  const values: Record<string, string> = {}
  for (const key of Object.keys(schema)) {
    values[key] = String(form.value[key as keyof typeof form.value] ?? '')
  }
  return { schema, values }
})

function next() {
  const { schema, values } = currentSchema.value
  errors.value = validateForm(values, schema)
  if (Object.keys(errors.value).length) return
  if (current.value < steps.length - 1) current.value += 1
}

function prev() {
  errors.value = {}
  if (current.value > 0) current.value -= 1
}

async function submit() {
  const { schema, values } = currentSchema.value
  errors.value = validateForm(values, schema)
  if (Object.keys(errors.value).length) return

  submitting.value = true
  try {
    // TODO 替换为真实提交
    await new Promise((resolve) => setTimeout(resolve, 400))
    message.success('已提交审核')
  } finally {
    submitting.value = false
  }
}

function abandon() {
  current.value = 0
  errors.value = {}
  form.value = { routeName: '', startStation: '', endStation: '', interval: '30', price: '' }
  message.info('已放弃本次填写')
}
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">开通线路</h1>
      <p class="page-desc">三步完成：填信息 → 设班次 → 提交审核；每步单独校验。</p>
    </div>

    <section class="card">
      <Steps :items="steps" :current="current" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">{{ steps[current].title }}</h2>
        <p class="section-desc">{{ steps[current].description }}</p>
      </div>

      <Form layout="vertical">
        <template v-if="current === 0">
          <FormItem label="线路名称" required :error="errors.routeName">
            <Input v-model="form.routeName" placeholder="如：杭州东 — 宁波南" clearable />
          </FormItem>
          <FormItem label="起点站" required :error="errors.startStation">
            <Input v-model="form.startStation" placeholder="如：杭州东站" clearable />
          </FormItem>
          <FormItem label="终点站" required :error="errors.endStation">
            <Input v-model="form.endStation" placeholder="如：宁波南站" clearable />
          </FormItem>
        </template>

        <template v-else-if="current === 1">
          <FormItem label="发车间隔">
            <Select v-model="form.interval" :options="intervalOptions" />
          </FormItem>
          <FormItem label="票价（元）" required :error="errors.price" hint="最多两位小数">
            <Input v-model="form.price" placeholder="如：68.00" clearable />
          </FormItem>
        </template>

        <template v-else>
          <FormItem label="线路名称">{{ form.routeName }}</FormItem>
          <FormItem label="起讫站">{{ form.startStation }} → {{ form.endStation }}</FormItem>
          <FormItem label="发车间隔">{{ form.interval }} 分钟</FormItem>
          <FormItem label="票价">{{ form.price }} 元</FormItem>
        </template>
      </Form>

      <div style="display: flex; gap: var(--space-2); margin-top: var(--space-4)">
        <Button :disabled="current === 0" @click="prev">上一步</Button>
        <Button v-if="current < steps.length - 1" variant="primary" @click="next">下一步</Button>
        <Button v-else variant="primary" :loading="submitting" @click="submit">提交审核</Button>
        <Popconfirm
          title="放弃本次填写？"
          description="已填内容不会保留。"
          confirm-text="放弃"
          cancel-text="继续填写"
          @confirm="abandon"
        >
          <Button variant="text">放弃</Button>
        </Popconfirm>
      </div>
    </section>
  </div>
</template>
