<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Breadcrumb from '@ds-vue/components/Breadcrumb.vue'
import type { BreadcrumbItem } from '@ds-vue/components/Breadcrumb.vue'

const BASIC: BreadcrumbItem[] = [
  { label: '应用设计', href: '#/components/breadcrumb' },
  { label: '页面管理', href: '#/components/breadcrumb' },
  { label: '入职邀请与材料提交' },
]

const LONG: BreadcrumbItem[] = [
  { label: '工作空间', href: '#/components/breadcrumb' },
  { label: '应用管理', href: '#/components/breadcrumb' },
  { label: '运输企业人事管理', href: '#/components/breadcrumb' },
  { label: '流程管理', href: '#/components/breadcrumb' },
  { label: '离职申请' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="面包屑" description="告诉我现在在哪，以及怎么退回去。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          面包屑表达层级，不表达历史：从「应用设计 → 页面管理 → 具体页面」一层层退回去。
          最后一项是当前页，不可点击；层级超过四级时，中间层可以折叠成「…」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三级、五级、自定义分隔符。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">三级 · 最常见</span>
        <Breadcrumb :items="BASIC" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">五级 · 深层结构</span>
        <Breadcrumb :items="LONG" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">自定义分隔符</span>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <Breadcrumb :items="BASIC" separator=">" />
          <Breadcrumb :items="BASIC" separator="/" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">页面标题上方放面包屑，标题本身不再重复层级信息。</p>
      </div>
      <div class="demo-panel">
        <Breadcrumb :items="LONG" />
        <h3 class="section-subtitle" style="margin-top: 12px">离职申请</h3>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />最后一项是当前页，不可点击也不加链接样式。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />层级超过四级时折叠中间层，不要把一行塞满。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />面包屑不替代返回按钮：两者表达不同，一个回上层、一个回上一步。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />首页不必出现在面包屑里，除非层级特别浅。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每一级文案与左侧目录里的叫法保持一致。</li>
      </ul>
    </section>
  </div>
</template>
