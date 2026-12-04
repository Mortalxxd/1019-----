<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Timeline from '@ds-vue/components/Timeline.vue'
import type { TimelineItemData } from '@ds-vue/components/Timeline.vue'

const BASIC: TimelineItemData[] = [
  { key: '1', title: '提交离职申请', description: '王强 · 调度中心', time: '11-28 09:12' },
  { key: '2', title: '部门初审通过', description: '李娜 · 调度主管', time: '11-28 14:30' },
  { key: '3', title: 'HR 复核中', description: '等待 HRBP 处理', time: '11-29 10:00', tone: 'warning' },
  { key: '4', title: '归档', description: '待处理', time: '—', tone: 'neutral' },
]

const LABEL: TimelineItemData[] = [
  { key: '1', title: '创建运单', description: '由调度中心创建', time: '09:12', tone: 'success', icon: 'check' },
  { key: '2', title: '车辆接单', description: '浙A·12345', time: '09:40', tone: 'primary', icon: 'truck' },
  { key: '3', title: '在途', description: '预计 14:20 到达', time: '11:05', tone: 'primary', icon: 'route' },
  { key: '4', title: '异常：道路管制', description: '已通知收货方', time: '13:10', tone: 'danger', icon: 'alert-triangle' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="时间轴" description="按时间讲清一件事的经过，谁在什么时候做了什么。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          时间轴按时间倒序或正序讲「经过」，不是流程位置（那用步骤条）。
          节点颜色表达结果：正常用主题色、成功绿、异常红；中性灰表示还没发生。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">时间在右、时间独立成列、节点图标与语义色。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">时间在右 · 审批记录</span>
        <Timeline :items="BASIC" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">时间独立成列 · 带节点图标</span>
        <Timeline :items="LABEL" mode="label" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">运单轨迹：节点图标区分「接单 / 在途 / 异常」，颜色标出异常。</p>
      </div>
      <div class="demo-panel">
        <Timeline
          :items="[
            { key: 'a', title: '已揽收', description: '杭州东站营业部', time: '08:30', tone: 'success', icon: 'check' },
            { key: 'b', title: '运输中', description: '浙A·12345 · 预计 14:20 到达', time: '11:05', tone: 'primary', icon: 'truck' },
            { key: 'c', title: '待派送', time: '—', tone: 'neutral' },
          ]"
          mode="label"
        />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一条记录只讲一件事，包含「谁、做了什​么、什么时候」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />时间格式全页统一，不要一半「11-28」一半「昨天」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />节点颜色只表达结果，不要按顺序彩虹上色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />超过 10 条要折叠或分页，长轴很难读。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />尚未发生的节点用中性灰，不要用实色假装已完成。</li>
      </ul>
    </section>
  </div>
</template>
