<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Mentions from '@ds-vue/components/Mentions.vue'
import type { MentionOption } from '@ds-vue/components/Mentions.vue'

const note = ref('@林悦 早高峰班次已加密，请复核。')

const people: MentionOption[] = [
  { value: 'linyue', label: '林悦', description: '运营 · 排班' },
  { value: 'chenzhiyuan', label: '陈志远', description: '机务 · 检修' },
  { value: 'zhoumin', label: '周敏', description: '客服 · 投诉' },
  { value: 'lijianguo', label: '李建国', description: '驾驶 · 一车队' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="提及" description="输入 @ 弹出同事，选中即插入，通知会自动发给他。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          提及用于工单评论、公告、审批意见里「要指定某个人看到」的场合。
          敲 @ 就出候选人，选中后插入「@姓名 」，比让用户手动打全名可靠得多。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础提及、字数上限与禁用。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <Mentions v-model="note" :options="people" :rows="3" />
        <span class="section-desc">在输入框里敲 @ 试一下；候选可用上下键选、回车插入。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">字数上限</span>
        <Mentions :options="people" :max-length="80" :rows="2" placeholder="最多 80 字" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用</span>
        <Mentions :options="people" :default-value="'工单已归档，不能再评论。'" disabled />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">工单处理说明：提及机务与客服，一次说清。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 8px">
          <span class="section-desc" style="margin: 0">处理说明</span>
          <Mentions
            v-model="note"
            :options="people"
            :rows="3"
            placeholder="输入 @ 提及相关同事"
          />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选人要带岗位或部门，重名时才知道选谁。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />提及会发通知，批量 @全体 要限制，不然一次打扰整个部门。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选中后插入的是人名而不是账号，读起来才像一句话。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选列表要能用键盘走完，纯鼠标在长文里很打断思路。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不需要指定人的普通备注不要用提及，用多行文本即可。</li>
      </ul>
    </section>
  </div>
</template>
