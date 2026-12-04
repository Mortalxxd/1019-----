<script setup lang="ts">
/**
 * 样例 2 · 查询筛选页
 * 覆盖：主条件 + 「更多条件」折叠 + 已选条件回显 + 校验（validateForm）+ 重置
 * 注意：不要用 Collapse 硬凑；条件少时按钮切换就够，见下方 showMore。
 */
import { computed, ref } from 'vue'
import { Button, DateRangePicker, Form, FormItem, Input, Select, Tag } from '@jiaotongbang/ds-vue'
import { validateForm } from '@jiaotongbang/ds-vue'
import type { DateRange, FormRule, SelectOption } from '@jiaotongbang/ds-vue'

const showMore = ref(false)

const form = ref({
  routeName: '',
  status: '',
  driver: '',
  range: null as DateRange | null,
})

const errors = ref<Record<string, string>>({})

const statusOptions: SelectOption[] = [
  { label: '全部', value: '' },
  { label: '启用', value: '启用' },
  { label: '停运', value: '停运' },
]

const schema: Record<string, FormRule[]> = {
  routeName: [{ max: 32, message: '线路名称最多 32 个字符' }],
  driver: [{ pattern: /^[\u4e00-\u9fa5]{2,8}$/, message: '请输入 2–8 位中文姓名' }],
}

const activeChips = computed(() =>
  [
    form.value.routeName ? { key: 'routeName', text: `线路：${form.value.routeName}` } : null,
    form.value.status ? { key: 'status', text: `状态：${form.value.status}` } : null,
    form.value.driver ? { key: 'driver', text: `驾驶员：${form.value.driver}` } : null,
    form.value.range ? { key: 'range', text: '已选日期区间' } : null,
  ].filter((item): item is { key: string; text: string } => Boolean(item)),
)

function submit() {
  errors.value = validateForm(
    { routeName: form.value.routeName, driver: form.value.driver },
    schema,
  )
  if (Object.keys(errors.value).length) return
  // TODO 替换为真实查询
}

function reset() {
  form.value = { routeName: '', status: '', driver: '', range: null }
  errors.value = {}
}

</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">班次查询</h1>
      <p class="page-desc">按线路、状态、驾驶员与出车日期组合筛选，条件越少结果越全。</p>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">筛选条件</h2>
        <p class="section-desc">常用条件放在第一行，「更多条件」里放低频项。</p>
      </div>

      <Form layout="horizontal">
        <FormItem label="线路名称" :error="errors.routeName" hint="支持模糊匹配">
          <Input v-model="form.routeName" placeholder="如：杭州东 — 宁波南" clearable />
        </FormItem>
        <FormItem label="状态">
          <Select v-model="form.status" :options="statusOptions" placeholder="全部状态" />
        </FormItem>
        <FormItem v-if="showMore" label="驾驶员" :error="errors.driver">
          <Input v-model="form.driver" placeholder="输入中文姓名" clearable />
        </FormItem>
        <FormItem v-if="showMore" label="出车日期">
          <DateRangePicker v-model="form.range" placeholder="选择日期范围" />
        </FormItem>
      </Form>

      <div style="display: flex; gap: var(--space-2); align-items: center; margin-top: var(--space-3)">
        <Button variant="primary" @click="submit">查询</Button>
        <Button @click="reset">重置</Button>
        <Button variant="text" @click="showMore = !showMore">
          {{ showMore ? '收起条件' : '更多条件' }}
        </Button>
      </div>
    </section>

    <section v-if="activeChips.length" class="card">
      <div class="section-head">
        <h2 class="section-title">已选条件</h2>
        <p class="section-desc">点标签可单独移除某个条件。</p>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: var(--space-2)">
        <Tag v-for="chip in activeChips" :key="chip.key" tone="blue" variant="soft">
          {{ chip.text }}
        </Tag>
        <Button variant="text" @click="reset">全部清空</Button>
      </div>
    </section>
  </div>
</template>
