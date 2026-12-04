<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Carousel from '@ds-vue/components/Carousel.vue'
import bannerA from '@/assets/demo/venue-a.svg'
import bannerB from '@/assets/demo/venue-b.svg'

const banners = [bannerA, bannerB, bannerA, bannerB]
const slides = [
  { key: 'b1', alt: '冬季发车时刻调整' },
  { key: 'b2', alt: '春运加班车申报开放' },
  { key: 'b3', alt: '机务检修预约上线' },
  { key: 'b4', alt: '安全行车月' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="轮播" description="同一位置轮流展示几条内容，左右切换、圆点指示。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          轮播只用于「并列、同级、不看也不影响主流程」的内容：公告、活动海报、推荐位。
          关键信息不要塞进第二屏——大部分人只看到第一屏。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">手动切换、自动播放与只留圆点。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">手动切换</span>
        <Carousel :slides="slides" :height="150" aria-label="推荐位轮播">
          <template #slide="{ index }">
            <img :src="banners[index]" :alt="slides[index].alt" />
          </template>
        </Carousel>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">自动播放</span>
        <Carousel :slides="slides.slice(0, 3)" :auto-play="4000" :height="150" aria-label="自动轮播">
          <template #slide="{ index }">
            <img :src="banners[index]" :alt="slides[index].alt" />
          </template>
        </Carousel>
        <span class="section-desc">鼠标移入暂停，移出继续；键盘聚焦后可用左右方向键切换。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">只留圆点</span>
        <Carousel :slides="slides.slice(0, 2)" :show-arrows="false" :height="130" aria-label="仅圆点轮播">
          <template #slide="{ index }">
            <img :src="banners[index]" :alt="slides[index].alt" />
          </template>
        </Carousel>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">首页顶部推荐位：四条内容自动轮播，圆点可点。</p>
      </div>
      <div class="demo-panel">
        <Carousel :slides="slides" :auto-play="5000" :height="160" aria-label="首页推荐位">
          <template #slide="{ index }">
            <img :src="banners[index]" :alt="slides[index].alt" />
          </template>
        </Carousel>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />条目控制在 3–5 条；再多请给「查看全部」入口，而不是无限轮播。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />自动播放间隔不少于 4 秒，且鼠标移入必须暂停。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />轮播高度必须固定，否则切换时整页内容跟着上下跳。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每张图只放一个主题，把公告和广告拼在同一张图上没人看。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要「必须看到」的内容请直接摊开显示，不要依赖轮播。</li>
      </ul>
    </section>
  </div>
</template>
