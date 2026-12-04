<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Space from '@ds-vue/components/Space.vue'
import Button from '@ds-vue/components/Button.vue'
import Input from '@ds-vue/components/Input.vue'
import Tag from '@ds-vue/components/Tag.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="间距" description="元素之间隔多少，只从三档里选，不再逐个写数值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          间距分三档：紧凑 8、常规 12、宽松 20。同一组元素用同一档；
          靠「组内 8、组间 20」的差值表达分组，比加分割线更干净。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三档间距、纵向、换行、撑满与底部对齐。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">三档 · 横向</span>
        <Space size="sm"><Button variant="tertiary">紧凑 8</Button><Button variant="tertiary">按钮</Button></Space>
        <Space size="md"><Button variant="tertiary">常规 12</Button><Button variant="tertiary">按钮</Button></Space>
        <Space size="lg"><Button variant="tertiary">宽松 20</Button><Button variant="tertiary">按钮</Button></Space>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">纵向 · 表单行</span>
        <Space direction="vertical" size="md" block>
          <Input placeholder="线路名称" />
          <Input placeholder="线路编号" />
        </Space>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">换行 · 标签墙</span>
        <Space wrap size="sm">
          <Tag v-for="name in ['杭州', '宁波', '温州', '绍兴', '嘉兴', '金华', '台州', '舟山']" :key="name">{{ name }}</Tag>
        </Space>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">底部对齐 · 高低混排</span>
        <Space align="end" size="md">
          <Button variant="primary">主操作</Button>
          <span class="section-desc">说明文字与按钮底边对齐。</span>
        </Space>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">工具栏：左侧操作一组 8、右侧操作与前一组隔 20。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 20px">
          <Space size="sm">
            <Button variant="primary" icon="plus">新建</Button>
            <Button variant="tertiary" icon="download">导出</Button>
          </Space>
          <Space size="sm">
            <Button variant="text" icon="refresh" aria-label="刷新" />
            <Button variant="text" icon="settings" aria-label="设置" />
          </Space>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只用三档，不要出现 10、14、18 这类中间值。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />组内间距必须小于组间间距，否则分组读不出来。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要用 margin 手调单个元素的间距，统一交给间距容器。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />纵向间距容器在表单里要撑满宽度，否则输入框宽度参差。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />页面级留白（区块之间）用 24，不与这三档混用。</li>
      </ul>
    </section>
  </div>
</template>
