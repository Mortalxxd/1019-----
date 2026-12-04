<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Divider from '@ds-vue/components/Divider.vue'
import Text from '@ds-vue/components/Text.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="分割线" description="分组靠留白，留白不够才用线。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          分割线是最后的办法：能用 16 或 24 像素的留白分组的，就不要画线。
          线只在「留白已经很大、仍需要明确断点」时出现，且全站只用一种线样式。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">水平、带文案三种对齐、虚线、竖线。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">水平</span>
        <div style="width: 100%">
          <Text tone="secondary">上方内容</Text>
          <Divider />
          <Text tone="secondary">下方内容</Text>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带文案 · 居中 / 靠左 / 靠右</span>
        <div style="width: 100%">
          <Divider>居中标题</Divider>
          <Divider align="left">靠左标题</Divider>
          <Divider align="right">靠右标题</Divider>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">虚线</span>
        <div style="width: 100%"><Divider dashed /></div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">竖线 · 行内分隔</span>
        <div class="btn-demo-row" style="align-items: center">
          <Text>查看</Text>
          <Divider vertical />
          <Text>编辑</Text>
          <Divider vertical />
          <Text>删除</Text>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">卡片里分三段内容时，用带文案的分割线切段，比再加一张卡片轻。</p>
      </div>
      <div class="demo-panel">
        <Text tone="secondary">基础信息</Text>
        <Divider align="left">班次与票价</Divider>
        <Text tone="secondary">工作日 6:30–19:30，每 30 分钟一班</Text>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />先试留白，再加线：线越多界面越碎。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页面里线的颜色与粗细必须一致。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />带文案的分割线上的文字要短，超过 8 个字改用小节标题。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />竖线只用于同一行内的并列项，不要用来做表格边框。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />表格、列表自带分隔，不要再套一层分割线。</li>
      </ul>
    </section>
  </div>
</template>
