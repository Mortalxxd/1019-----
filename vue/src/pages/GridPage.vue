<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Row from '@ds-vue/components/Row.vue'
import Col from '@ds-vue/components/Col.vue'
import Text from '@ds-vue/components/Text.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="栅格" description="24 份等分，把一行切成对齐的列。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          栅格解决「同一行的几块内容宽度怎么分」。24 份是为了能被 2 / 3 / 4 / 6 / 8 整除：
          两列各 12、三列各 8、四列各 6。列宽由容器决定，不写死像素。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">等分、不等分、偏移、换行与列间距三档。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">两列等分 · 12 + 12</span>
        <Row :gutter="'md'" style="width: 100%">
          <Col :span="12"><div class="demo-panel">12</div></Col>
          <Col :span="12"><div class="demo-panel">12</div></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">三列等分 · 8 + 8 + 8</span>
        <Row :gutter="'md'" style="width: 100%">
          <Col v-for="index in 3" :key="index" :span="8"><div class="demo-panel">8</div></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">主次分栏 · 16 + 8</span>
        <Row :gutter="'md'" style="width: 100%">
          <Col :span="16"><div class="demo-panel">主区 16</div></Col>
          <Col :span="8"><div class="demo-panel">侧栏 8</div></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">偏移 · 8 + 偏移 8 + 8</span>
        <Row :gutter="'md'" style="width: 100%">
          <Col :span="8"><div class="demo-panel">8</div></Col>
          <Col :span="8" :offset="8"><div class="demo-panel">8（向左空 8 份）</div></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">换行 · 5 列 6 份会掉到第二行</span>
        <Row :gutter="'lg'" wrap style="width: 100%">
          <Col v-for="index in 5" :key="index" :span="6"><div class="demo-panel">6</div></Col>
        </Row>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">详情页：左侧主内容 16 份、右侧补充信息 8 份，窄屏自动变单列。</p>
      </div>
      <div class="demo-panel">
        <Row :gutter="'md'">
          <Col :span="16" :md="24"><div class="demo-panel"><Text tone="secondary">主内容区</Text></div></Col>
          <Col :span="8" :md="24"><div class="demo-panel"><Text tone="secondary">补充信息</Text></div></Col>
        </Row>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一份 = 1/24，不要出现 5 份一行这种除不尽的组合。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />列间距只用 8 / 16 / 24 三档，与间距容器同一套。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />窄屏要给出降级：两列并排在小屏上会挤，改成单列。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要用栅格做页面整体布局，整体布局交给布局容器。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />列内内容自己负责垂直间距，栅格只管宽度。</li>
      </ul>
    </section>
  </div>
</template>
