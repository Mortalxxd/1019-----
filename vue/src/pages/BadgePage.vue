<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Badge from '@ds-vue/components/Badge.vue'
import Avatar from '@ds-vue/components/Avatar.vue'
import Button from '@ds-vue/components/Button.vue'
import Icon from '@ds-vue/icons/Icon.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="徽标" description="数字角标与红点，只表达「有多少」或「有新的」。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          徽标挂在图标、文字或头像右上角：数字表示待处理数量，超过上限显示「99+」；
          红点只表示有新内容，不表示具体数量。它是提示，不是按钮，点了要进到对应列表。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">数字、上限、红点、三种语义色与无主人形态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">数字与上限</span>
        <div class="btn-demo-row" style="align-items: center; gap: 32px">
          <Badge :count="5"><Icon name="bell" :size="20" /></Badge>
          <Badge :count="99"><Icon name="mail" :size="20" /></Badge>
          <Badge :count="120"><Icon name="inbox" :size="20" /></Badge>
          <Badge :count="120" :max="9"><Icon name="clipboard-list" :size="20" /></Badge>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">红点</span>
        <div class="btn-demo-row" style="align-items: center; gap: 32px">
          <Badge dot><Icon name="bell" :size="20" /></Badge>
          <Badge dot><Avatar name="林悦" size="small" /></Badge>
          <Badge dot><Button variant="tertiary" size="small">消息</Button></Badge>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">语义色</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <Badge :count="3" tone="danger">待处理</Badge>
          <Badge :count="8" tone="info">新消息</Badge>
          <Badge :count="12" tone="neutral">草稿</Badge>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">无主人 · 单独出现</span>
        <div class="btn-demo-row" style="align-items: center">
          <Badge :count="6" />
          <span class="section-desc">列表标题旁标总数时用。</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">顶部工具栏：消息图标带数字、待办图标带红点。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row" style="align-items: center; gap: 24px">
          <Badge :count="12"><Icon name="bell" :size="20" /></Badge>
          <Badge dot><Icon name="clipboard-list" :size="20" /></Badge>
          <Badge :count="3" tone="info"><Icon name="message" :size="20" /></Badge>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数字为 0 时默认不显示，避免一片「0」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />超过 99 显示「99+」，不要撑宽容器。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />红点只用一个，不要同一区域点满红点。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />徽标不能是唯一的提示方式，读屏要能读到「12 条未读」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />徽标数量要与列表里的真实条数一致，不能写死。</li>
      </ul>
    </section>
  </div>
</template>
