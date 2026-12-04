<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Affix from '@ds-vue/components/Affix.vue'
import BackTop from '@ds-vue/components/BackTop.vue'

const rows = Array.from({ length: 18 }, (_, index) => `站点 ${index + 1}：长征路 · 08:${String(10 + index).padStart(2, '0')}`)
</script>

<template>
  <div class="page">
    <PageHeader title="固钉与回到顶部" description="长内容里的两个定位帮手：一块常驻、一个回程。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          固钉把一小块内容（筛选条、操作按钮、分组标题）钉在滚动容器顶部，滚下去也还在；
          回到顶部则在长列表滚远之后浮出，一键回到开头。两者都只在「内容确实很长」时才值得加。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">框内滚动：上方筛选条钉住，下方列表滚动。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">固钉</span>
        <div class="demo-viewport" style="max-height: 220px; overflow-y: auto">
          <Affix :top="0">
            <div style="padding: 12px 16px; background: var(--color-bg-elevated); border-bottom: 1px solid var(--color-border-1)">
              <span class="section-desc" style="margin: 0">途经站点 · 共 {{ rows.length }} 站</span>
            </div>
          </Affix>
          <div style="padding: 8px 16px">
            <p v-for="row in rows" :key="row" class="section-desc" style="margin: 8px 0">{{ row }}</p>
          </div>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">回到顶部</span>
        <p class="section-desc" style="margin: 0">
          把下面这个框滚到一半以上，页面右下角会浮出回到顶部按钮，点它框内回到开头。
        </p>
        <div
          id="affix-demo-scroll"
          class="demo-viewport"
          style="max-height: 200px; overflow-y: auto; padding: 12px 16px"
        >
          <p v-for="row in rows" :key="row" class="section-desc" style="margin: 8px 0">{{ row }}</p>
        </div>
        <BackTop target="#affix-demo-scroll" :threshold="120" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">车辆档案长表单：底部操作条固定，随时能提交。</p>
      </div>
      <div class="demo-panel">
        <div class="demo-viewport" style="max-height: 200px; overflow-y: auto">
          <div style="padding: 16px">
            <p v-for="row in rows.slice(0, 10)" :key="row" class="section-desc" style="margin: 8px 0">{{ row }}</p>
          </div>
          <Affix :top="0">
            <div style="display: flex; gap: 8px; justify-content: flex-end; padding: 12px 16px; background: var(--color-bg-elevated); border-top: 1px solid var(--color-border-1)">
              <span class="section-desc" style="margin: 0">操作条钉在这里</span>
            </div>
          </Affix>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />固钉必须落在自己的滚动容器里，钉在页面外层会让整页滚动一起抖。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />钉住的区域要薄：一行筛选或一排按钮，别把半屏内容都钉住。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />钉住内容要和不透明的底色一起用，否则下方内容会透过来。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />回到顶部的出现阈值按内容高度定，长列表才有必要，短页面反而碍事。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />右下角已经有悬浮客服或帮助入口时，不要再叠第二个悬浮按钮。</li>
      </ul>
    </section>
  </div>
</template>
