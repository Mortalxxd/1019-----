<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Empty from '@ds-vue/components/Empty.vue'
import Button from '@ds-vue/components/Button.vue'

const ILLUSTRATIONS = [
  { key: 'default', label: '默认', desc: '还没有任何数据。' },
  { key: 'search', label: '搜索无结果', desc: '关键词没命中，建议换个词或清空筛选。' },
  { key: 'filter', label: '筛选无结果', desc: '条件太严，引导放宽筛选。' },
  { key: 'data', label: '数据为空', desc: '数据源本身没有内容。' },
] as const
</script>

<template>
  <div class="page">
    <PageHeader title="空状态" description="没有内容时也要说清楚：是没数据，还是条件没命中。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          空状态由插图、标题、说明与一个出口动作组成。出口动作必须能真正解决问题：
          没数据给「新建」，没搜到给「清空筛选」，没权限给「联系管理员」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种内建插图、三档尺寸、带操作与自定义插图。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">插图档位</span>
        <div class="demo-grid-2">
          <div v-for="item in ILLUSTRATIONS" :key="item.key" class="demo-panel">
            <Empty :illustration="item.key" :title="item.label" :description="item.desc" />
          </div>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸</span>
        <div class="demo-grid-2">
          <div class="demo-panel"><Empty size="sm" title="紧凑档" description="用于表格单元格、下拉面板" /></div>
          <div class="demo-panel"><Empty size="lg" title="宽松档" description="用于整块内容区" /></div>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带操作</span>
        <div class="demo-panel">
          <Empty title="还没有线路" description="新建一条线路后即可排班">
            <template #extra>
              <Button variant="primary" icon="plus">新建线路</Button>
            </template>
          </Empty>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">同一个页面里，空状态的文案要跟着「为什么空」变化。</p>
      </div>
      <div class="demo-grid-2">
        <div class="demo-panel">
          <Empty illustration="search" title="没有匹配的线路" description="试试只保留城市，或换一个关键词">
            <template #extra><Button variant="tertiary" icon="refresh">清空筛选</Button></template>
          </Empty>
        </div>
        <div class="demo-panel">
          <Empty illustration="data" title="本期还没有数据" description="数据每天 06:00 同步，可稍后再看" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要用「暂无数据」四个字打发所有空状态：说清楚为什么空、下一步做什么。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />表格空态保留表头，让人知道这张表本来有哪些列。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />空状态不放多个按钮，最多一个主要出口加一个次要链接。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />插图要与主题同色系，不要引入第二种插画风格。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载完才能判断是否为空，不要把「加载中」误显示成空状态。</li>
      </ul>
    </section>
  </div>
</template>
