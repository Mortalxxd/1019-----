<script setup lang="ts">
/**
 * 通用 · 文字链接。
 * 悬停沿用文字按钮的浅底块（不用下划线）；图标与文字同色，一起落在同一块悬停底色里。
 * 具体视觉由 `.ds-link` 承担，与 `.ds-btn-text` 同一套口径。
 */
defineProps<{ href?: string; disabled?: boolean }>()
</script>

<template>
  <span v-if="disabled" class="ds-link is-disabled"><slot /></span>
  <a v-else-if="href" class="ds-link" :href="href"><slot /></a>
  <span v-else class="ds-link" role="link" tabindex="0"><slot /></span>
</template>
