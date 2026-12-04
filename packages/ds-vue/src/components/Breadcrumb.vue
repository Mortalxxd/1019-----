<script setup lang="ts">
/** 导航 · 面包屑；最后一项自动作为当前页 */
export interface BreadcrumbItem {
  label: string
  href?: string
  /** 给了就渲染成可点击的文字（不跳转，交给调用方处理） */
  clickable?: boolean
}

const props = withDefaults(defineProps<{ items: BreadcrumbItem[]; separator?: string }>(), { separator: '/' })

const emit = defineEmits<{ select: [index: number, item: BreadcrumbItem] }>()

const isLast = (index: number) => index === props.items.length - 1
</script>

<template>
  <nav class="ds-breadcrumb" aria-label="面包屑">
    <template v-for="(item, index) in items" :key="index">
      <span style="display: inline-flex; align-items: center; gap: 6px">
        <span v-if="index > 0" class="ds-breadcrumb-sep" aria-hidden="true">{{ separator }}</span>
        <span v-if="isLast(index)" class="ds-breadcrumb-item is-current" aria-current="page">{{ item.label }}</span>
        <a v-else-if="item.href" class="ds-breadcrumb-item" :href="item.href">{{ item.label }}</a>
        <span
          v-else
          class="ds-breadcrumb-item is-link"
          role="button"
          tabindex="0"
          @click="emit('select', index, item)"
        >
          {{ item.label }}
        </span>
      </span>
    </template>
  </nav>
</template>
