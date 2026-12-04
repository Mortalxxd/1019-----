<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

/**
 * 导航 · 锚点：跟随滚动高亮当前章节。
 * 用 IntersectionObserver 而不是 scroll + offsetTop 计算 —— 后者在嵌套滚动容器里
 * 每次滚动都要重算所有标题位置，页面一长就掉帧。
 */
export interface AnchorItem {
  key: string
  label: string
  /** 目标锚点 id（不含 #） */
  id: string
}

const props = withDefaults(
  defineProps<{
    items: AnchorItem[]
    /** 栏目标题，例如「本页目录」 */
    title?: string
    /** 章节进入视野的判定线（距容器顶部像素） */
    offsetTop?: number
    /** 滚动容器选择器；不给则用视口 */
    container?: string
    ariaLabel?: string
  }>(),
  { offsetTop: 80, ariaLabel: '本页目录' },
)

const activeId = ref(props.items[0]?.id ?? '')
let observer: IntersectionObserver | undefined

function resolveContainer() {
  return props.container ? (document.querySelector(props.container) as HTMLElement | null) : null
}

function observe() {
  observer?.disconnect()
  const root = resolveContainer()
  const targets = props.items
    .map((item) => document.getElementById(item.id))
    .filter((el): el is HTMLElement => Boolean(el))
  if (!targets.length) return
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) activeId.value = visible[0].target.id
    },
    { root, rootMargin: `-${props.offsetTop}px 0px -60% 0px`, threshold: 0 },
  )
  targets.forEach((el) => observer?.observe(el))
}

watch(() => [props.items, props.offsetTop, props.container], observe, { immediate: true, flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())

function jump(item: AnchorItem) {
  const target = document.getElementById(item.id)
  const root = resolveContainer()
  if (root && target) {
    // 只滚自己的容器：scrollIntoView 会连带把外层页面也滚走
    const top =
      target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - props.offsetTop
    root.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  } else {
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  activeId.value = item.id
}
</script>

<template>
  <nav class="ds-anchor" :aria-label="ariaLabel">
    <div v-if="title" class="ds-anchor-title">{{ title }}</div>
    <ul class="ds-anchor-list">
      <li v-for="item in items" :key="item.key">
        <a
          :href="`#${item.id}`"
          :class="['ds-anchor-link', item.id === activeId ? 'is-active' : '']"
          :aria-current="item.id === activeId ? 'location' : undefined"
          @click.prevent="jump(item)"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
</template>
