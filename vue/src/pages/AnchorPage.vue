<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Anchor from '@ds-vue/components/Anchor.vue'

const items = [
  { key: 'a1', label: '什么时候用锚点', id: 'anchor-1' },
  { key: 'a2', label: '跟随滚动高亮', id: 'anchor-2' },
  { key: 'a3', label: '与目录的区别', id: 'anchor-3' },
]

const insideItems = [
  { key: 'b1', label: '滚动容器内的高亮', id: 'anchor-inner-1' },
  { key: 'b2', label: '只滚自己的容器', id: 'anchor-inner-2' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="锚点" description="长页面里的目录：点一条跳过去，滚到哪高亮哪。" />

    <section class="card" id="anchor-1">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          锚点用于「一屏放不下、但章节不多」的长文：规范说明、帮助文档、详情页分节。
          它和左侧导航的区别是——导航换的是页面，锚点只在当前页内跳。
        </p>
      </div>
    </section>

    <section class="card" id="anchor-2">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">右侧目录跟随滚动高亮；框内滚动时只高亮框里的章节。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">跟随滚动高亮</span>
        <div style="display: flex; gap: 24px; align-items: flex-start">
          <div style="flex: 1 1 auto; min-width: 0">
            <p class="section-desc" style="margin: 0 0 12px">
              这一页本身就是目录的演示对象：往下滚，右侧高亮会跟着换到当前章节。
            </p>
            <p class="section-desc" style="margin: 0">
              目录项只在当前页内跳转，跳到哪一项就把焦点落到那一节的标题上。
            </p>
          </div>
          <Anchor :items="items" title="本页目录" style="flex: none; width: 180px" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">框内滚动</span>
        <div
          id="anchor-scroll-box"
          class="demo-viewport"
          style="max-height: 200px; overflow-y: auto; padding: 12px 16px; display: flex; gap: 24px; align-items: flex-start"
        >
          <div style="flex: 1 1 auto; min-width: 0">
            <h3 id="anchor-inner-1" class="section-subtitle" style="margin: 0 0 8px">滚动容器内的高亮</h3>
            <p class="section-desc" style="margin: 0 0 24px">
              锚点可以只管自己的滚动容器，不影响外层页面。
            </p>
            <h3 id="anchor-inner-2" class="section-subtitle" style="margin: 0 0 8px">只滚自己的容器</h3>
            <p class="section-desc" style="margin: 0">
              点目录只滚这个框，外层页面停在原地。
            </p>
            <p class="section-desc" style="margin: 16px 0 0">
              再多一点内容，确保这个框真的能滚起来。
            </p>
            <p class="section-desc" style="margin: 16px 0 0">
              内容长度不够时锚点没有意义，所以长文才用它。
            </p>
          </div>
          <Anchor :items="insideItems" container="#anchor-scroll-box" :offset-top="12" style="flex: none; width: 180px" />
        </div>
      </div>
    </section>

    <section class="card" id="anchor-3">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">帮助文档右侧常驻目录：章节多、每节都不长。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: flex-start">
          <div style="flex: 1 1 auto; min-width: 0; display: grid; gap: 10px">
            <span class="section-subtitle" style="margin: 0">如何申请加班车</span>
            <span class="section-desc" style="margin: 0">1. 进入「班次管理」，选择目标线路。</span>
            <span class="section-desc" style="margin: 0">2. 点「加班车申报」，填写日期与班次。</span>
            <span class="section-desc" style="margin: 0">3. 提交后由调度审批，通过即进入排班。</span>
          </div>
          <Anchor :items="items" title="本页目录" style="flex: none; width: 180px" />
        </div>
      </div>
    </section>

    <section class="card" id="anchor-4">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />章节少于三条时不要加锚点，目录比正文还长。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />高亮必须跟随滚动实时变化，光跳不高亮会让人不知道自己在哪。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />跳转要留出固定顶栏的高度，否则标题被顶栏盖掉。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />嵌套滚动容器里只用容器自己的滚动，别把整页一起带走。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />目录文字与正文章节标题必须一字不差，方便对照。</li>
      </ul>
    </section>
  </div>
</template>
