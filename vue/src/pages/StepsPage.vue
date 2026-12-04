<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Steps from '@ds-vue/components/Steps.vue'
import type { StepItem } from '@ds-vue/components/Steps.vue'
import Button from '@ds-vue/components/Button.vue'

const BASIC: StepItem[] = [
  { title: '填写信息' },
  { title: '提交审核' },
  { title: '审核通过' },
  { title: '发布上线' },
]

const WITH_DESC: StepItem[] = [
  { title: '提交申请', description: '2026-11-28 09:12' },
  { title: '部门初审', description: '2026-11-28 14:30' },
  { title: 'HR 复核', description: '进行中' },
  { title: '归档', description: '待处理' },
]

const REJECTED: StepItem[] = [
  { title: '提交申请', status: 'finish' },
  { title: '部门初审', status: 'finish' },
  { title: 'HR 复核', status: 'error' },
  { title: '归档', status: 'wait' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="步骤条" description="一件需要多步完成的事，走到第几步了。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          步骤条表达流程位置，不表达时间轴：当前步高亮、已完成为对勾、未到为灰。
          能算出百分比的用进度条；只关心「走到哪」的用点状节点。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">横向四步、带说明、出错态、竖向与点状。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">横向 · 进行到第二步</span>
        <Steps :items="BASIC" :current="1" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带时间说明</span>
        <Steps :items="WITH_DESC" :current="2" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">出错态 · 某一步被驳回</span>
        <Steps :items="REJECTED" :current="2" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">竖向</span>
        <Steps :items="WITH_DESC" :current="1" direction="vertical" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">点状 · 只关心位置</span>
        <Steps :items="BASIC" :current="2" type="dot" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">向导式表单：上一步 / 下一步，配合步骤条说明进度。</p>
      </div>
      <div class="demo-panel">
        <Steps :items="[{ title: '基础信息' }, { title: '班次与票价' }, { title: '审核提交' }]" :current="1" />
        <div class="btn-demo-row" style="margin-top: 20px">
          <Button variant="tertiary">上一步</Button>
          <Button variant="primary">下一步</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />步骤数量控制在 3–5 步，超过就拆成两个流程。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每步标题用名词短语（「提交审核」），不用问句。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />已完成的步骤允许点击回看，未到的不允许跳步。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />出错态要停在出错那一步，并说明原因，不要自动跳到下一步。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />时间轴与步骤条别混用：讲经过用时间轴，讲流程位置用步骤条。</li>
      </ul>
    </section>
  </div>
</template>
