<script setup lang="ts">
import { h, onBeforeUnmount } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Button from '@ds-vue/components/Button.vue'
import { notification, useNotificationCleanup } from '@ds-vue/components/notification'

const cleanup = useNotificationCleanup()
onBeforeUnmount(cleanup)

function basic(type: 'success' | 'error' | 'warning' | 'info') {
  notification[type]({ title: `${type === 'success' ? '同步完成' : type === 'error' ? '同步失败' : type === 'warning' ? '部分失败' : '有新消息'}`, description: '点击右上角关闭，或等 4.5 秒自动收起。' })
}

function withAction() {
  notification.open({
    title: '导出已就绪',
    description: '共 1,284 条记录，链接 24 小时内有效。',
    duration: 0,
    action: h(Button, { variant: 'text', size: 'small' }, () => '立即下载'),
  })
}

function placement(where: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left') {
  notification.info({ title: '位置演示', description: `停在 ${where}`, placement: where, duration: 6000 })
}
</script>

<template>
  <div class="page">
    <PageHeader title="通知提醒" description="标题 + 正文 + 一个动作，停在角落不挡主流程。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          通知与全局提示的分工：提示是一行短句、说完就走；通知有标题与正文，可以带一个操作，
          停在屏幕角落等你处理（「导出好了，去下载」）。同一套语义图标，保证同一个「成功」到处长得一样。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种语义、带操作、四个停靠位置。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">四种语义</span>
        <div class="btn-demo-row">
          <Button variant="tertiary" @click="basic('success')">成功</Button>
          <Button variant="tertiary" @click="basic('error')">失败</Button>
          <Button variant="tertiary" @click="basic('warning')">警告</Button>
          <Button variant="tertiary" @click="basic('info')">普通</Button>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带操作 · 不自动关闭</span>
        <Button variant="primary" @click="withAction">模拟导出完成</Button>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">位置</span>
        <div class="btn-demo-row">
          <Button variant="tertiary" @click="placement('top-right')">右上</Button>
          <Button variant="tertiary" @click="placement('bottom-right')">右下</Button>
          <Button variant="tertiary" @click="placement('top-left')">左上</Button>
          <Button variant="tertiary" @click="placement('bottom-left')">左下</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">长任务：提交后先给加载提示，跑完再补一条带操作的通知。</p>
      </div>
      <div class="demo-panel">
        <Button
          variant="secondary"
          icon="play"
          @click="
            notification.open({
              title: '批量导入已开始',
              description: '预计 2 分钟，完成后会在右上角通知你。',
            })
          "
        >
          开始批量导入
        </Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题写结果（「同步完成」），正文写数据量与下一步。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一个通知只放一个操作，多个动作会让人犹豫。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要用户操作的不要自动关闭，默认停留时间改为「不自动收起」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一屏最多 4 条，超出后旧的被挤掉，别让角落堆满。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />全局最多用一个停靠位置，四角齐发会显得系统在报警。</li>
      </ul>
    </section>
  </div>
</template>
