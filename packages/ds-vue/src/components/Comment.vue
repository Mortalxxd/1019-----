<script setup lang="ts">
/** 数据展示 · 评论：头像 + 作者 + 时间 + 正文 + 操作，可嵌套一层回复 */
const props = withDefaults(
  defineProps<{
    author: string
    avatar?: string
    /** 头像文字的备用字（不给 avatar 时用姓名首字） */
    avatarText?: string
    time?: string
  }>(),
  {},
)

const initial = () => (props.avatarText ?? props.author).slice(0, 1)
</script>

<template>
  <div class="ds-comment">
    <div class="ds-comment-side">
      <img v-if="avatar" class="ds-comment-avatar" :src="avatar" alt="" />
      <span v-else class="ds-comment-avatar is-text">{{ initial() }}</span>
    </div>
    <div class="ds-comment-main">
      <div class="ds-comment-head">
        <span class="ds-comment-author">{{ author }}</span>
        <span v-if="time" class="ds-comment-time">{{ time }}</span>
      </div>
      <div class="ds-comment-content"><slot /></div>
      <div v-if="$slots.actions" class="ds-comment-actions"><slot name="actions" /></div>
      <div v-if="$slots.children" class="ds-comment-children"><slot name="children" /></div>
    </div>
  </div>
</template>
