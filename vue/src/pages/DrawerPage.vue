<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Drawer from '@ds-vue/components/Drawer.vue'
import Button from '@ds-vue/components/Button.vue'
import Text from '@ds-vue/components/Text.vue'
import Tag from '@ds-vue/components/Tag.vue'

const open = ref<false | 'sm' | 'default' | 'lg' | 'custom'>(false)
</script>

<template>
  <div class="page">
    <PageHeader title="抽屉" description="从侧边滑出的浮层，边看背景边处理，适合长内容。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          抽屉与弹窗的分工：需要在列表里对照着看、或内容一屏放不下时用抽屉；
          单纯确认一件事用弹窗。抽屉从右侧滑出，宽度三档，底部操作区默认不占位。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三档宽度、自定义宽度、带底栏与信息行结构。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">宽度</span>
        <div class="btn-demo-row">
          <Button variant="tertiary" @click="open = 'sm'">窄（320）</Button>
          <Button variant="tertiary" @click="open = 'default'">默认（420）</Button>
          <Button variant="tertiary" @click="open = 'lg'">宽（560）</Button>
          <Button variant="tertiary" @click="open = 'custom'">自定义（680）</Button>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带底栏</span>
        <Button variant="primary" icon="eye" @click="open = 'default'">查看线路详情</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">详情抽屉的常见结构：标题与说明、信息行、分组小节、底部操作。</p>
      </div>
      <div class="demo-panel">
        <Text tone="secondary">点击右侧按钮查看完整结构：标题 → 关键信息 → 分组 → 底栏操作。</Text>
        <div style="margin-top: 12px">
          <Button variant="secondary" @click="open = 'lg'">打开详情抽屉</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />抽屉里不放抽屉：层级超过两层改用独立页面。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />宽度按内容定：纯信息用窄档，带表单用默认或宽档。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />底栏操作固定在底部，内容再长也不随滚动消失。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />关闭时若有未保存修改，先确认再关。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />遮罩点击是否关闭要一致：有未保存内容时禁止点遮罩关闭。</li>
      </ul>
    </section>

    <Drawer :open="open === 'sm'" width="sm" title="窄档抽屉" description="用于纯信息展示" @close="open = false">
      <p class="section-desc">窄档只够放一列信息，适合「这里是什么」这类快速查看。</p>
    </Drawer>
    <Drawer :open="open === 'default'" title="线路详情" description="JT-1001 · 杭州东 — 宁波南" @close="open = false" footer>
      <div class="drw-field"><span class="drw-label">状态</span><Tag tone="green" dot>运行中</Tag></div>
      <div class="drw-field"><span class="drw-label">所属企业</span><Text>杭州长途运输有限公司</Text></div>
      <div class="drw-field"><span class="drw-label">里程</span><Text>156 公里</Text></div>
      <div class="drw-field"><span class="drw-label">日均班次</span><Text>12 班</Text></div>
      <template #footer>
        <Button variant="tertiary" @click="open = false">关闭</Button>
        <Button variant="primary" @click="open = false">编辑线路</Button>
      </template>
    </Drawer>
    <Drawer :open="open === 'lg'" width="lg" title="运营日报" description="2026-11-30 · 城际板块" @close="open = false">
      <p class="section-desc">宽档可以并排两列信息，适合日报、对账单这类需要对照的内容。</p>
    </Drawer>
    <Drawer :open="open === 'custom'" :width="680" title="自定义宽度" description="按内容需要给具体像素" @close="open = false">
      <p class="section-desc">自定义宽度用于内容特别宽的表格或图表。</p>
    </Drawer>
  </div>
</template>
