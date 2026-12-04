<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Input from '@ds-vue/components/Input.vue'
import Textarea from '@ds-vue/components/Textarea.vue'
import Form from '@ds-vue/components/Form.vue'
import FormItem from '@ds-vue/components/FormItem.vue'
import Button from '@ds-vue/components/Button.vue'

const basic = ref('')
const withPrefix = ref('JT-1001')
const prefilled = ref('城际客运 · A 线')
const disabledValue = ref('不可编辑')
const errorValue = ref('zhangwei')
const note = ref('')
const formName = ref('')
const formTouched = ref(false)

const SIZES: { key: 'sm' | 'default' | 'lg'; label: string }[] = [
  { key: 'sm', label: '小' },
  { key: 'default', label: '中' },
  { key: 'lg', label: '大' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="输入框" description="承载单行文本与数字，靠前后缀、状态与尺寸区分场景。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          输入框只做「打字」这一件事，需要选择、日期或富文本时换对应控件。
          标签放在控件上方，说明文字放在下方；同一列里标签宽度一致，不做逐项参差。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础、前后缀、可清空、禁用、错误与尺寸六种形态。</p>
      </div>
      <div class="demo-grid-2">
        <FormItem label="基础"><Input v-model="basic" placeholder="请输入线路名称" /></FormItem>
        <FormItem label="带前缀文字"><Input v-model="withPrefix" prefix-text="线路" /></FormItem>
        <FormItem label="带前缀图标" hint="用于搜索与筛选"><Input placeholder="搜索线路、站点" prefix-icon="search" /></FormItem>
        <FormItem label="可清空"><Input v-model="prefilled" clearable /></FormItem>
        <FormItem label="带后缀单位"><Input placeholder="0" suffix-text="公里" /></FormItem>
        <FormItem label="禁用"><Input v-model="disabledValue" disabled /></FormItem>
        <FormItem label="错误" hint="账号已存在，换一个试试"><Input v-model="errorValue" error /></FormItem>
        <FormItem label="成功"><Input model-value="可用" success /></FormItem>
      </div>
      <div class="demo-row-3">
        <div v-for="size in SIZES" :key="size.key" class="btn-state-cell">
          <Input :size="size.key" :placeholder="`${size.label}号输入框`" />
          <span class="btn-state-label">{{ size.label }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">多行文本</h2>
        <p class="section-desc">需要换行与字数上限时用多行版本，右下角会显示已输入字数。</p>
      </div>
      <FormItem label="备注" hint="最多 60 字，用于补充说明">
        <Textarea v-model="note" :max-length="60" placeholder="补充说明" />
      </FormItem>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表单里成组出现：必填项标星号，校验失败在控件下方给出原因，不覆盖输入内容。</p>
      </div>
      <Form>
        <FormItem
          label="线路名称"
          required
          :rules="[{ required: true, message: '请填写线路名称' }, { min: 2, message: '至少 2 个字符' }]"
          :value="formName"
          :touched="formTouched"
        >
          <Input v-model="formName" placeholder="如：杭州东 — 宁波南" @blur="formTouched = true" />
        </FormItem>
        <FormItem label="操作">
          <div class="btn-demo-row">
            <Button variant="primary" @click="formTouched = true">提交</Button>
            <Button variant="tertiary" @click="formName = ''; formTouched = false">重置</Button>
          </div>
        </FormItem>
      </Form>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />占位文字写「请输入什么」，不要只写「请输入」，也不要拿占位文字代替标签。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />错误态必须同时给出文字原因；只变红边框等于让用户猜。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用态只用于「此刻不可改」，不要用它代替校验失败。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数字、日期这类有专用控件的内容不要用纯文本输入框凑。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一表单内输入框尺寸保持一致，尺寸差异只表达层级，不表达重要性。</li>
      </ul>
    </section>
  </div>
</template>
