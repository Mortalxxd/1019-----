<script setup lang="ts">
/**
 * 流程节点类型图标。
 *
 * 图标名必须是字面量：图标库是封闭集合，`:name="expr"` 拼错只会渲染成问号，
 * 所以按节点类型在这里落成固定的 `<Icon name="…" />`，节点卡片与插入面板共用。
 */
import { Icon } from '@jiaotongbang/ds-vue'

withDefaults(defineProps<{ type: string; size?: number }>(), { size: 14 })
</script>

<template>
  <Icon v-if="type === 'start'" name="play" :size="size" />
  <Icon v-else-if="type === 'approval'" name="users" :size="size" />
  <Icon v-else-if="type === 'execute'" name="edit" :size="size" />
  <Icon v-else-if="type === 'copy'" name="copy" :size="size" />
  <Icon v-else-if="type === 'message'" name="mail" :size="size" />
  <Icon v-else-if="type === 'condition'" name="branch" :size="size" />
  <Icon v-else-if="type === 'parallel'" name="flow" :size="size" />
  <Icon v-else-if="type === 'service'" name="api" :size="size" />
  <Icon v-else name="flag" :size="size" />
</template>
