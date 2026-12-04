<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Link from '@ds-vue/components/Link.vue'
import Icon from '@ds-vue/icons/Icon.vue'

const notes = [
  '链接只用于跳转，触发的即时动作（保存、删除）用按钮，不要用链接伪装。',
  '同一段文字里不要出现两条以上链接，用户不知道该点哪一个。',
  '链接文字要能独立看懂，禁止「点击这里」「更多」这类脱离上下文的写法。',
  '带图标的链接，图标与文字同色、同处一块悬停底色内，不做两段式。',
  '禁用链接保留文字但去掉悬停与指针反馈，不要用灰色假装还能点。',
  '外链需要在文字后给出提示（如「（新窗口）」），让人知道会离开当前页面。',
]
</script>

<template>
  <div class="page">
    <PageHeader title="链接" description="跳转到另一个页面或锚点，视觉采用文字按钮的悬停样式。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          链接与文字按钮的区别只在「结果」：链接把人带到别处，按钮在当前页面立即生效。
          悬停时用一块浅底把文字托起来，不再画下划线——下划线会挤压行高，长段落里尤其明显。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">默认、带图标、禁用与四种状态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">默认</span>
        <div class="btn-demo-row">
          <Link href="#/components/link">查看办理规则</Link>
          <Link href="#/components/link">导出对账单</Link>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带图标 · 图标与文字同色</span>
        <div class="btn-demo-row">
          <Link href="#/components/link"><Icon name="external-link" :size="14" />在新窗口打开</Link>
          <Link href="#/components/link"><Icon name="download" :size="14" />下载模板</Link>
          <Link href="#/components/link"><Icon name="arrow-right" :size="14" />进入配置</Link>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用</span>
        <div class="btn-demo-row">
          <Link disabled>无权限查看</Link>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">段落内</span>
        <p class="section-desc">
          车辆技术档案由所属企业维护，变更后需在
          <Link href="#/components/link">车辆档案</Link>
          里重新提交审核，审核通过才会同步到监管平台。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表格里带「查看详情」的链接、说明段落里的行内跳转。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <span class="btn-state-label">表格行内</span>
          <Link href="#/components/link">JT-1001</Link>
          <Link href="#/components/link">JT-1002</Link>
          <Link href="#/components/link">JT-1003</Link>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li v-for="note in notes" :key="note" class="note-item">
          <span class="note-dot" aria-hidden="true" />{{ note }}
        </li>
      </ul>
    </section>
  </div>
</template>
