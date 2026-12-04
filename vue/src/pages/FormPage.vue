<script setup lang="ts">
import { reactive, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Form from '@ds-vue/components/Form.vue'
import FormItem from '@ds-vue/components/FormItem.vue'
import Input from '@ds-vue/components/Input.vue'
import Textarea from '@ds-vue/components/Textarea.vue'
import Select from '@ds-vue/components/Select.vue'
import Switch from '@ds-vue/components/Switch.vue'
import Button from '@ds-vue/components/Button.vue'
import { validateForm } from '@ds-vue/components/formRules'
import { message } from '@ds-vue/components/message'

const form = reactive({ name: '', code: '', city: '', note: '', enabled: true })
const touched = reactive<Record<string, boolean>>({})
const errors = ref<Record<string, string>>({})

const SCHEMA = {
  name: [{ required: true, message: '请填写线路名称' }, { min: 2, message: '至少 2 个字符' }],
  code: [{ pattern: /^JT-\d{4}$/, message: '格式为 JT-四位数字' }],
  city: [{ required: true, message: '请选择所属城市' }],
}

function submit() {
  touched.name = true
  touched.city = true
  errors.value = validateForm({ name: form.name, code: form.code, city: form.city }, SCHEMA)
  if (!Object.keys(errors.value).length) message.success('提交成功')
}

function reset() {
  form.name = ''
  form.code = ''
  form.city = ''
  form.note = ''
  touched.name = false
  touched.city = false
  errors.value = {}
}
</script>

<template>
  <div class="page">
    <PageHeader title="表单" description="把字段、标签、必填与校验收进同一套网格。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          表单默认「标签在上、控件在下」，两列并排时同一行的标签与控件对齐；需要紧凑时用「标签在左」。
          必填项在标签右侧标星，校验失败在控件下方给出原因，页面里不要出现只有红框没有文字的错。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">上下布局、左右布局、跨列字段与校验态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">上下布局 · 默认</span>
        <Form>
          <FormItem label="线路名称" required hint="用于排班与对账">
            <Input v-model="form.name" placeholder="如：杭州东 — 宁波南" />
          </FormItem>
          <FormItem label="线路编号" hint="格式 JT-四位数字">
            <Input v-model="form.code" placeholder="JT-1001" />
          </FormItem>
        </Form>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">左右布局</span>
        <Form layout="horizontal">
          <FormItem label="所属城市" layout="horizontal" required>
            <Select v-model="form.city" :options="[{ label: '杭州', value: 'hz' }, { label: '宁波', value: 'nb' }]" placeholder="请选择" />
          </FormItem>
          <FormItem label="是否启用" layout="horizontal">
            <Switch v-model="form.enabled" label="启用该线路" />
          </FormItem>
        </Form>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">跨列 · 备注占满整行</span>
        <Form>
          <FormItem label="线路名称"><Input placeholder="占一列" /></FormItem>
          <FormItem label="线路编号"><Input placeholder="占一列" /></FormItem>
          <FormItem label="备注" span hint="最多 200 字">
            <Textarea :max-length="200" placeholder="补充说明" />
          </FormItem>
        </Form>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">完整表单：必填校验、格式校验、提交与重置。用户碰过的字段才报错。</p>
      </div>
      <Form>
        <FormItem
          label="线路名称"
          required
          :rules="SCHEMA.name"
          :value="form.name"
          :touched="touched.name"
        >
          <Input v-model="form.name" placeholder="如：杭州东 — 宁波南" @blur="touched.name = true" />
        </FormItem>
        <FormItem label="线路编号" :rules="SCHEMA.code" :value="form.code" :touched="Boolean(form.code)">
          <Input v-model="form.code" placeholder="JT-1001" />
        </FormItem>
        <FormItem label="所属城市" required :error="errors.city" :hint="errors.city ? undefined : '决定线路归属与授权范围'">
          <Select
            v-model="form.city"
            :options="[{ label: '杭州', value: 'hz' }, { label: '宁波', value: 'nb' }]"
            placeholder="请选择"
            @change="touched.city = true; errors.city = ''"
          />
        </FormItem>
        <div class="frm-field is-span-2">
          <div class="frm-control btn-demo-row">
            <Button variant="primary" @click="submit">提交</Button>
            <Button variant="tertiary" @click="reset">重置</Button>
          </div>
        </div>
      </Form>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />必填星号只在标签右侧，不要用红色标签文字代替。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />校验时机：失焦或提交时校验，不要在用户刚输入第一个字符时就报错。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />错误文案要说怎么改（「格式为 JT-四位数字」），不要只说「格式错误」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一行最多两个字段，需要长文本的字段独占一行。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />提交失败要把焦点移到第一个出错的字段，别让人自己找。</li>
      </ul>
    </section>
  </div>
</template>
