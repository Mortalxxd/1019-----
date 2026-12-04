<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Checkbox from '@ds-vue/components/Checkbox.vue'
import CheckboxGroup from '@ds-vue/components/CheckboxGroup.vue'

const agreed = ref(false)
const picked = ref<string[]>(['sms'])
const all = ref<string[]>(['a', 'b', 'c'])

const NOTIFY_OPTIONS = [
  { label: '短信通知', value: 'sms' },
  { label: '站内信', value: 'inbox' },
  { label: '企业微信', value: 'wecom' },
  { label: '电话外呼（暂不可用）', value: 'call', disabled: true },
]

const PERMISSIONS = [
  { label: '查看', value: 'a' },
  { label: '编辑', value: 'b' },
  { label: '导出', value: 'c' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="复选框" description="可多选，也可以用来表达一项独立的是 / 否。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          复选有两种用法：一组里选多个（通知方式、权限项），或单独一项表示同意（我已阅读并同意）。
          单独一项必须紧跟它所修饰的对象，不要放在离它很远的地方。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">单个、竖向成组、横向成组、含禁用项、全选与半选。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">单个</span>
        <div class="btn-demo-row">
          <Checkbox v-model="agreed" label="我已阅读并同意《数据使用规范》" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">竖向成组</span>
        <CheckboxGroup v-model="picked" :options="NOTIFY_OPTIONS" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">横向成组</span>
        <CheckboxGroup
          v-model="picked"
          direction="horizontal"
          :options="[{ label: '短信', value: 'sms' }, { label: '站内信', value: 'inbox' }, { label: '企业微信', value: 'wecom' }]"
        />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">全选 · 勾选后逐项联动</span>
        <div class="btn-demo-row">
          <Checkbox
            :model-value="all.length === PERMISSIONS.length"
            label="全部权限"
            @change="(next) => (all = next ? PERMISSIONS.map((item) => item.value) : [])"
          />
        </div>
        <CheckboxGroup v-model="all" :options="PERMISSIONS" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">表格内裸控件</span>
        <div class="btn-demo-row">
          <Checkbox :model-value="true" aria-label="选择第一行" />
          <span class="section-desc">列宽固定时只放控件，表头列负责说明这是「选择列」。</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">权限配置：勾选项之间是「可叠加」的关系，因此用复选而不是下拉多选。</p>
      </div>
      <div class="demo-panel">
        <span class="frm-label">角色权限</span>
        <CheckboxGroup v-model="all" direction="horizontal" :options="PERMISSIONS" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选项文案用肯定式（「接收短信通知」），不要用否定式让人二次思考。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />互斥的选项不要用复选表达，那是单选的活。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />全选要有「部分选中」的中间态，否则用户不知道还差什么。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />协议类单项勾选必须默认不勾，不能替用户做主。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用项保留显示并说明原因。</li>
      </ul>
    </section>
  </div>
</template>
