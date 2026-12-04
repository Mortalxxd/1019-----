<script setup lang="ts">
/** 页面头：标题 + 一句说明，与 React 版 PageHeader 同结构 */
defineProps<{ title: string; description: string }>()
</script>

<template>
  <header class="page-header">
    <h1 class="page-title">{{ title }}</h1>
    <p class="page-desc">{{ description }}</p>
    <div v-if="$slots.extra" class="page-header-extra"><slot name="extra" /></div>
  </header>
</template>
