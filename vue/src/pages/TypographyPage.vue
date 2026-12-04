<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Text from '@ds-vue/components/Text.vue'
import Title from '@ds-vue/components/Title.vue'
import Paragraph from '@ds-vue/components/Paragraph.vue'

const notes = [
  '字号只有五档（说明 14 / 正文 14 / 标题 16·18·20），不要出现 13、15、17 这类中间值。',
  '正文与说明都用 14：区别靠颜色与位置，不靠再压小字号。',
  '语义色只表达含义（次要、危险、成功、警告），不用颜色做装饰。',
  '标题层级要与页面结构一致，不要为了「看起来大一点」跳级。',
  '长文本超过两行时，用截断 + 气泡提示补全文，不要靠缩字号硬塞。',
]
</script>

<template>
  <div class="page">
    <PageHeader title="文字排版" description="字号、颜色、字重收成一套档位，页面里不再手拼样式。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          全站最小字号 14，正文与说明同字号；层级靠字号档位、语义色与留白拉开，
          不靠半像素的字号差。页面里出现的每个字都应落在下面某一档。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">标题三档、正文与说明、语义色、字重与行内原文。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">标题</span>
        <Title :level="1">一级标题 · 页面主标题</Title>
        <Title :level="2">二级标题 · 区块标题</Title>
        <Title :level="3">三级标题 · 小节标题</Title>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">正文与说明</span>
        <Text>正文：用于承载主要信息，颜色取正文色。</Text>
        <Text tone="secondary">说明：补充解释，颜色降一档，不与正文抢注意力。</Text>
        <Text tone="tertiary">辅助：时间戳、单位这类附注信息。</Text>
        <Paragraph>段落：行高放宽到 1.7，用于成段的说明文字；一段超过三行就该考虑分点。</Paragraph>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">语义色</span>
        <div class="btn-demo-row">
          <Text tone="success">审核通过</Text>
          <Text tone="warning">待补充材料</Text>
          <Text tone="danger">已驳回</Text>
          <Text tone="disabled">已归档</Text>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">字重与行内原文</span>
        <div class="btn-demo-row">
          <Text weight="medium">中等字重</Text>
          <Text weight="semibold">半粗字重</Text>
          <Text weight="bold">粗体</Text>
          <Text code>JT-1001</Text>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">截断</span>
        <div style="max-width: 320px">
          <Text truncate>这是一段很长很长的线路说明文字，用来演示单行截断后超出部分自动省略。</Text>
        </div>
        <div style="max-width: 320px">
          <Text :lines="2">
            这是一段较长说明，用于演示两行截断：超出两行的部分会被省略，鼠标悬停时通过气泡提示补全文。
          </Text>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">描述列表里「标签次要色 + 值正文色」，是最高频的组合。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row"><Text tone="secondary">线路编号</Text><Text>JT-1001</Text></div>
        <div class="btn-demo-row"><Text tone="secondary">所属企业</Text><Text>杭州长途运输有限公司</Text></div>
        <div class="btn-demo-row"><Text tone="secondary">状态</Text><Text tone="success">运行中</Text></div>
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
