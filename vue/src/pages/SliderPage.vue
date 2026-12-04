<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Slider from '@ds-vue/components/Slider.vue'

const volume = ref(60)
const radius = ref(5)
const scale = ref(50)
const marks = [
  { value: 0, label: '全部' },
  { value: 50, label: '一半' },
  { value: 100, label: '全部' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="滑块" description="拖动取值，适合「大致范围」而不是精确数字。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          滑块让人一眼看到「当前在整段区间里的哪个位置」，用来调音量、亮度、筛选范围这类不需要精确到个位的值。
          需要精确数值时用数字输入框，别指望用户把滑块拖到 37。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础拖动、刻度标注、步进与禁用。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div class="demo-grid-2">
          <Slider v-model="volume" aria-label="音量" />
          <Slider v-model="scale" :show-value="false" aria-label="不显示数值" />
        </div>
        <span class="section-desc">左侧显示当前数值，右侧关闭数值显示。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">刻度</span>
        <div class="demo-grid-2">
          <Slider v-model="scale" :marks="marks" aria-label="带刻度" />
        </div>
        <span class="section-desc">刻度只做位置标注，不改变可选值。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">步进与禁用</span>
        <div class="demo-grid-2">
          <Slider v-model="radius" :min="0" :max="12" :step="1" aria-label="圆角" />
          <Slider :model-value="40" disabled aria-label="禁用" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">地图视野：一次调好缩放比例与路况量级。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 20px; max-width: 420px">
          <Slider v-model="scale" aria-label="缩放比例" />
          <Slider v-model="volume" :min="0" :max="100" :step="5" aria-label="路况量级" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />区间跨度大时用滑块，需要精确到个位时用数字输入框或直接键入。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />区间两端要有意义（0–100、1–12），不要出现「3 到 87」这种没有直觉的刻度。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />拖完的结果要能被键盘微调：左右方向键一步，Home / End 到两端。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要用它表达「开关」——两态请用开关，一态到底只会让人多拖一次。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />拖动过程可以实时预览，但写回数据要在明确的一次落点之后，避免频繁提交。</li>
      </ul>
    </section>
  </div>
</template>
