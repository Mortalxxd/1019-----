<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 图片：等比填充，点开可预览大图（Esc / 点遮罩关闭） */
const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    width?: number | string
    height?: number | string
    /** 点开大图预览，默认开 */
    preview?: boolean
    /** 加载失败时的替代文字 */
    fallback?: string
  }>(),
  { alt: '', preview: true, fallback: '图片加载失败' },
)

const failed = ref(false)
const open = ref(false)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function openPreview() {
  if (!props.preview || failed.value) return
  open.value = true
  document.addEventListener('keydown', onKeydown)
}

function closePreview() {
  open.value = false
  document.removeEventListener('keydown', onKeydown)
}

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

const boxStyle = () => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
})
</script>

<template>
  <span :class="['ds-image', preview ? 'is-previewable' : '']" :style="boxStyle()">
    <span v-if="failed" class="ds-image-fallback">
      <Icon name="photo" :size="16" />
      {{ fallback }}
    </span>
    <img v-else :src="src" :alt="alt" @error="failed = true" @click="openPreview" />
  </span>

  <Teleport to="body">
    <div
      v-if="open && !failed"
      class="ds-image-mask"
      role="dialog"
      aria-modal="true"
      :aria-label="alt || '图片预览'"
      @click="closePreview"
    >
      <img :src="src" :alt="alt" class="ds-image-full" @click.stop />
      <button type="button" class="ds-image-close" aria-label="关闭预览" @click="closePreview">
        <Icon name="x" :size="16" />
      </button>
    </div>
  </Teleport>
</template>
