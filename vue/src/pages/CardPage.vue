<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Card from '@ds-vue/components/Card.vue'
import Button from '@ds-vue/components/Button.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Text from '@ds-vue/components/Text.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="卡片" description="把相关内容圈在一起，标题栏说明它是什么。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          卡片是「一块区域」的边界，不是装饰。标题写这块内容是什么，右上角放这一块的操作，
          正文按内容自己排；同页卡片的标题字号、内边距、圆角必须一致。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础、带说明与操作、带分割线、无边框、贴边内容与底部操作区。</p>
      </div>
      <div class="demo-grid-2">
        <Card title="基础卡片">
          <Text tone="secondary">只有标题与正文，最常用的形态。</Text>
        </Card>
        <Card title="线路概况" subtitle="最近 30 天" >
          <template #extra><Tag tone="green" dot>运行中</Tag></template>
          <Text tone="secondary">带说明与右上角操作，适合概况类内容。</Text>
        </Card>
        <Card title="带分割线" divided>
          <Text tone="secondary">标题与正文之间用一条线隔开，内容和标题不是同一件事时用。</Text>
        </Card>
        <Card title="无边框" borderless>
          <Text tone="secondary">贴在已有底色上时去掉描边，只留背景与圆角。</Text>
        </Card>
      </div>
      <div style="margin-top: 24px">
        <Card title="贴边内容" subtitle="内容自己是表格 / 列表时去掉正文内边距" flush>
          <div class="demo-panel">这里模拟一张自带留白的表格或列表。</div>
        </Card>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">底部操作区用来收口：左侧说明、右侧按钮。</p>
      </div>
      <Card title="提交审核" subtitle="提交后进入审核流程，期间不可修改">
        <Text tone="secondary">请确认线路名称、起讫站与班次信息无误。</Text>
        <template #footer>
          <div style="display: flex; justify-content: flex-end; gap: 8px; width: 100%">
            <Button variant="tertiary">取消</Button>
            <Button variant="primary">提交审核</Button>
          </div>
        </template>
      </Card>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一屏里卡片不要超过 4 张，再多就用分组标题代替卡片。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />卡片不嵌套卡片，需要分组时用分割线或小节标题。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题写名词（「线路概况」），不要写「点击查看」这类动作语。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页卡片的间距一致，不要靠 margin 手调出参差。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />卡片内不放整页级按钮，操作要落在这块内容本身。</li>
      </ul>
    </section>
  </div>
</template>
