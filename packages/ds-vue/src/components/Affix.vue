<script setup lang="ts">
/**
 * 布局 · 固钉：靠 `position: sticky` 钉住，不监听滚动改坐标
 * —— 后者在嵌套滚动容器里会抖，且每次滚动都要同步一次位置。
 * 因此它必须放在滚动容器内部使用。
 */
withDefaults(defineProps<{ top?: number; zIndex?: number }>(), { top: 0, zIndex: 20 })
</script>

<template>
  <div class="ds-affix" :style="{ top: `${top}px`, zIndex }"><slot /></div>
</template>
