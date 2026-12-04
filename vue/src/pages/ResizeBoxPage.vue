<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import ResizeBox from '@ds-vue/components/ResizeBox.vue'

const width = ref(320)

const lines = [
  '1 路 · 火车站—大学城',
  '2 路 · 南站—工业园',
  '3 路 · 环城线',
  '5 路 · 高铁站—老城区',
  '7 路 · 大学城—保税区',
]
</script>

<template>
  <div class="page">
    <PageHeader title="可拖拽分栏" description="左右两块，中间一条把手，宽度自己拖。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          可拖拽分栏给「主区看内容、侧区看属性」的界面用：流程图 + 节点属性、列表 + 详情。
          宽度可调是因为两类内容的长短因人而异，固定比例总有一边不够用。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">拖动把手、键盘微调与宽度上下限。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">拖拽</span>
        <div class="demo-viewport" style="height: 220px">
          <ResizeBox v-model:model-width="width" :min-width="240" :max-width="420">
            <div>
              <span class="section-subtitle" style="margin: 0">线路列表</span>
              <p v-for="line in lines" :key="line" class="section-desc" style="margin: 10px 0 0">{{ line }}</p>
            </div>
            <template #extra>
              <div>
                <span class="section-subtitle" style="margin: 0">线路属性</span>
                <p class="section-desc" style="margin: 10px 0 0">右侧宽度：{{ width }}px</p>
                <p class="section-desc" style="margin: 8px 0 0">把手可用方向键微调 16px。</p>
              </div>
            </template>
          </ResizeBox>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">键盘</span>
        <p class="section-desc" style="margin: 0">
          把焦点移到把手上，左右方向键各调 16px —— 鼠标拖不准的时候靠它。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">属性面板：左边画布区，右边可调宽度的配置区。</p>
      </div>
      <div class="demo-panel" style="padding: 0">
        <div style="height: 260px; overflow: hidden">
          <ResizeBox :default-width="300" :min-width="240" :max-width="460">
            <div style="height: 100%; background: var(--color-fill-1)">
              <span class="section-subtitle" style="margin: 0">画布区</span>
              <p class="section-desc" style="margin: 8px 0 0">左边这块会随右侧宽度变化自动压缩。</p>
            </div>
            <template #extra>
              <div>
                <span class="section-subtitle" style="margin: 0">配置项</span>
                <p class="section-desc" style="margin: 8px 0 0">拖中间那条把手，两侧各自滚动。</p>
              </div>
            </template>
          </ResizeBox>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />必须设上下限：拖到 0 宽或超过容器都会把界面拖坏。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />拖动时锁住光标与选区，否则会顺手选中一片文字。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />松手必须复原光标；只靠 mousemove 复位，拖到窗口外松手就留住了。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />把手要能用键盘调宽，鼠标拖不准时这是唯一办法。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />窄屏上直接改成上下堆叠，别硬撑一条拖不动的把手。</li>
      </ul>
    </section>
  </div>
</template>
