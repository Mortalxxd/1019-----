<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Progress from '@ds-vue/components/Progress.vue'

const LINES = [
  { tone: 'primary', label: '主题色' },
  { tone: 'success', label: '成功' },
  { tone: 'warning', label: '警告' },
  { tone: 'danger', label: '危险' },
] as const
</script>

<template>
  <div class="page">
    <PageHeader title="进度条" description="让等待可被度量：完成了多少、还剩多少。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          进度分两种：能算出百分比的用进度条，只能给阶段感的用步骤条。
          颜色只表达结果：正常走主题色，超期警告、失败危险，不要拿颜色当装饰。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">线形四种语义色、进度环、不带文字与满进度。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">线形 · 语义色</span>
        <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 520px">
          <Progress v-for="item in LINES" :key="item.tone" :percent="68" :tone="item.tone" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不同进度</span>
        <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 520px">
          <Progress :percent="25" />
          <Progress :percent="60" />
          <Progress :percent="100" tone="success" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">进度环</span>
        <div class="btn-demo-row" style="align-items: center; gap: 24px">
          <Progress :percent="32" type="ring" />
          <Progress :percent="76" type="ring" tone="success" />
          <Progress :percent="94" type="ring" tone="warning" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不带文字</span>
        <div style="width: 100%; max-width: 320px"><Progress :percent="45" :show-text="false" /></div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">批量导入的实时进度：条 + 文字说明当前阶段。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px">
          <span class="section-desc">正在导入第 3 批（共 5 批）</span>
          <span class="section-desc">1,284 / 2,000 条</span>
        </div>
        <Progress :percent="64" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />进度百分比要真实，不要写「假装跑到 90% 再等」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每完成一步要立刻更新，让用户看到在动。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页里的进度条高度一致，不要大小混排。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />超过 100% 或负数要夹到合法区间，不能画出溢出条。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />读屏要能读到当前百分比，纯图形对无障碍用户无效。</li>
      </ul>
    </section>
  </div>
</template>
