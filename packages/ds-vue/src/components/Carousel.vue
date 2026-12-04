<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 轮播：左右切换 + 圆点指示，悬停暂停自动播放 */
export interface CarouselSlide {
  key: string
  /** 图片地址或任意文案；需要富内容时用 #slide 插槽 */
  title?: string
  description?: string
  alt?: string
}

const props = withDefaults(
  defineProps<{
    slides: CarouselSlide[]
    /** 自动播放间隔（毫秒），0 关闭 */
    autoPlay?: number
    showDots?: boolean
    showArrows?: boolean
    height?: number
    ariaLabel?: string
  }>(),
  { autoPlay: 0, showDots: true, showArrows: true, height: 220, ariaLabel: '轮播' },
)

const index = ref(0)
const paused = ref(false)
let timer: number | undefined

const count = computed(() => props.slides.length)
const current = computed(() => (count.value ? ((index.value % count.value) + count.value) % count.value : 0))

function stop() {
  if (timer !== undefined) {
    window.clearInterval(timer)
    timer = undefined
  }
}

function start() {
  stop()
  if (!props.autoPlay || count.value < 2 || paused.value) return
  timer = window.setInterval(() => (index.value += 1), props.autoPlay)
}

watch(() => [props.autoPlay, paused.value, count.value], start, { immediate: true })
onBeforeUnmount(stop)

const go = (delta: number) => (index.value += delta)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') go(-1)
  if (event.key === 'ArrowRight') go(1)
}
</script>

<template>
  <div
    v-if="count"
    class="ds-carousel"
    :style="{ height: `${height}px` }"
    role="region"
    :aria-label="ariaLabel"
    aria-roledescription="carousel"
    tabindex="0"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @keydown="onKeydown"
  >
    <div class="ds-carousel-track" :style="{ transform: `translateX(-${current * 100}%)` }">
      <div v-for="(slide, position) in slides" :key="slide.key" class="ds-carousel-slide" role="group" :aria-label="slide.alt">
        <slot name="slide" :slide="slide" :index="position">
          <div style="height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 20px 56px">
            <h3 class="section-subtitle" style="margin: 0">{{ slide.title }}</h3>
            <p class="section-desc" style="margin: 0">{{ slide.description }}</p>
          </div>
        </slot>
      </div>
    </div>
    <template v-if="showArrows && count > 1">
      <button type="button" class="ds-carousel-arrow is-prev" aria-label="上一张" @click="go(-1)">
        <Icon name="chevron-left" :size="16" />
      </button>
      <button type="button" class="ds-carousel-arrow is-next" aria-label="下一张" @click="go(1)">
        <Icon name="chevron-right" :size="16" />
      </button>
    </template>
    <div v-if="showDots && count > 1" class="ds-carousel-dots">
      <button
        v-for="(slide, position) in slides"
        :key="slide.key"
        type="button"
        :class="['ds-carousel-dot', position === current ? 'is-active' : '']"
        :aria-label="`第 ${position + 1} 张`"
        :aria-current="position === current ? 'true' : undefined"
        @click="index = position"
      />
    </div>
  </div>
</template>
