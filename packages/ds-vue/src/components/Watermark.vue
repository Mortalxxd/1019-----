<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 水印：倾斜平铺的文字层，覆盖在内容之上但不拦截点击 */
const props = withDefaults(
  defineProps<{
    /** 水印文字；多行用数组 */
    text: string | string[]
    fontSize?: number
    /** 水印之间的间距 */
    gap?: number
    rotate?: number
    /** 0–1 */
    opacity?: number
  }>(),
  { fontSize: 14, gap: 120, rotate: -22, opacity: 0.12 },
)

const escapeXml = (value: string) =>
  value.replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char] ?? char)

/**
 * 图形层用「遮罩 + currentColor」而不是直接画在背景图里：
 * 背景图里的 `currentColor` 取不到页面色，深色主题下会一直是黑字看不见。
 * 做成遮罩后由 `color`（`--color-text-4`）决定颜色，随亮暗主题变化。
 */
const mask = computed(() => {
  const lines = Array.isArray(props.text) ? props.text : [props.text]
  const lineHeight = Math.round(props.fontSize * 1.6)
  const width = props.gap * 2
  const height = props.gap + lineHeight * lines.length
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <g transform="rotate(${props.rotate} ${width / 2} ${height / 2})" fill="#000" font-size="${props.fontSize}" font-family="PingFang SC, Microsoft YaHei, sans-serif">
      ${lines
        .map(
          (line, index) =>
            `<text x="${width / 2}" y="${height / 2 + index * lineHeight}" text-anchor="middle">${escapeXml(line)}</text>`,
        )
        .join('')}
    </g>
  </svg>`
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`
})

const layerStyle = computed(() => ({
  backgroundColor: 'currentColor',
  maskImage: mask.value,
  WebkitMaskImage: mask.value,
  maskRepeat: 'repeat',
  WebkitMaskRepeat: 'repeat',
  maskSize: 'auto',
  WebkitMaskSize: 'auto',
  opacity: props.opacity,
}))
</script>

<template>
  <div class="ds-watermark-wrap">
    <slot />
    <span class="ds-watermark" aria-hidden="true" :style="layerStyle" />
  </div>
</template>
