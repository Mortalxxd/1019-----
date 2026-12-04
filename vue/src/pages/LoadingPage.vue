<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Spinner from '@ds-vue/components/Spinner.vue'
import Button from '@ds-vue/components/Button.vue'

const busy = ref(false)
function submit() {
  busy.value = true
  window.setTimeout(() => (busy.value = false), 1800)
}
</script>

<template>
  <div class="page">
    <PageHeader title="加载" description="告诉用户「正在处理」，避免重复点击与误判卡死。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          加载态按范围分三档：按钮内（行内小圈）、区块内（盖住一块内容）、整页（仅首屏或阻断式等待）。
          超过 1 秒的等待都要给反馈，超过 5 秒要给进度或可取消入口。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三档尺寸、两种色系、按钮内加载与区块占位。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸</span>
        <div class="btn-demo-row" style="align-items: center">
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">色系</span>
        <div class="btn-demo-row" style="align-items: center">
          <Spinner tone="primary" />
          <Spinner tone="inherit" />
          <span class="section-desc">跟随文字色的那一档，用于深色底或按钮内。</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">按钮内加载</span>
        <div class="btn-demo-row">
          <Button variant="primary" :loading="busy" @click="submit">{{ busy ? '提交中' : '提交' }}</Button>
          <Button variant="tertiary" loading>加载中</Button>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">区块内加载</span>
        <div class="demo-panel" style="display: flex; align-items: center; gap: 12px">
          <Spinner />
          <span class="section-desc">正在加载第 2 页数据，请稍候…</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表格加载时保留表头与列宽，只把表体换成加载提示；不要整块白屏。</p>
      </div>
      <div class="demo-panel" style="display: flex; flex-direction: column; align-items: center; gap: 10px">
        <Spinner size="lg" />
        <span class="section-desc">正在加载线路列表…</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载中禁止重复提交：按钮进入加载态后屏蔽点击。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />局部加载不要用整页遮罩，用户的滚动位置与阅读位置会被打断。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载超过 5 秒要给文字说明与取消入口，而不是一直转圈。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />骨架屏与转圈不要混用：同一块内容前后要一致。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />读屏要能听到「加载中」，纯图形对无障碍用户等于没有反馈。</li>
      </ul>
    </section>
  </div>
</template>
