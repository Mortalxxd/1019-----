<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Button from '@ds-vue/components/Button.vue'
import { message, useMessageCleanup } from '@ds-vue/components/message'

const cleanup = useMessageCleanup()
onBeforeUnmount(cleanup)

const types = [
  { key: 'success', label: '成功', desc: '操作已生效，用户不需要再做后续动作。' },
  { key: 'error', label: '失败', desc: '操作没成功，并说明原因。' },
  { key: 'warning', label: '警告', desc: '已生效但有风险，需要用户留意。' },
  { key: 'info', label: '普通', desc: '中性说明，不含结果判断。' },
] as const

function fire(type: 'success' | 'error' | 'warning' | 'info') {
  const text = {
    success: '已保存',
    error: '保存失败，请稍后重试',
    warning: '已保存，但 3 条记录未同步',
    info: '已复制到剪贴板',
  }[type]
  message[type](text)
}

function withKey() {
  message.loading('正在提交…', { key: 'submit' })
  window.setTimeout(() => message.success('提交成功', { key: 'submit' }), 1400)
}
</script>

<template>
  <div class="page">
    <PageHeader title="全局提示" description="顶部居中一闪而过的短反馈，不打断操作。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          全局提示是「说完就走」的一行短句，出现在页面顶部居中，默认 3 秒自动收起，也可以手动关闭。
          它只说结果，不承载操作：需要在提示里点按钮的，用通知提醒。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种语义、原地替换（加载 → 成功）、多条堆积与继续加载。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">四种语义</span>
        <div class="btn-demo-row">
          <Button v-for="type in types" :key="type.key" variant="tertiary" @click="fire(type.key)">
            {{ type.label }}
          </Button>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">原地替换</span>
        <Button variant="primary" @click="withKey">提交（加载 → 成功）</Button>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">持续加载 · 需要手动关闭</span>
        <Button variant="tertiary" @click="message.loading('正在导出，完成后会通知你')">开始导出</Button>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">全部关闭</span>
        <Button variant="tertiary" @click="message.destroy()">关闭所有提示</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">同一件事不要既弹全局提示又弹通知：选一个层级说清楚。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <span class="btn-state-label">保存成功</span>
          <Button variant="tertiary" @click="message.success('草稿已保存')">保存草稿</Button>
        </div>
        <div class="btn-demo-row" style="margin-top: 12px">
          <span class="btn-state-label">删除后撤销</span>
          <Button variant="tertiary" tone="danger" @click="message.warning('已删除 1 条记录')">删除记录</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />文案写结果（「已保存」），不写「操作成功」这类没有信息量的词。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />失败提示要带原因或下一步（「保存失败，请稍后重试」）。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一屏最多堆 5 条，再多会盖住页面内容。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载中的提示不自动消失，完成时用同一个 key 原地替换。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />离开页面时清理提示，别让它在下一屏继续飘着。</li>
      </ul>
    </section>
  </div>
</template>
