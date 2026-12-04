<script setup lang="ts">
/**
 * 左栏②：页面大纲（对应 React `screen/ScreenLayers.tsx`）。
 *
 * 只有组件名称，一处一个可点项，点击即选中该组件。
 * 锁定 / 隐藏 / 上下移动这类操作原型里没有，这里也不提供；顺序按 z 从高到低，与画布叠放一致。
 */
import { computed } from 'vue'
import { SCREEN_REGISTRY, type ScreenPage } from '../data/screen/screenData'

const props = defineProps<{
  page: ScreenPage
  selection: string[]
}>()

const emit = defineEmits<{ select: [ids: string[]] }>()

/** 显示名取组件库登记名称，不把类型标识暴露到界面 */
function typeLabel(type: string) {
  return SCREEN_REGISTRY.find((item) => item.type === type)?.name ?? '组件'
}

const layers = computed(() => [...props.page.components].sort((a, b) => b.z - a.z))
</script>

<template>
  <div v-if="!layers.length" class="sc-outline-list">
    <p class="sc-info">当前页还没有组件，先从「组件库」里添加。</p>
  </div>

  <nav v-else class="sc-outline-list" aria-label="页面组件大纲">
    <button
      v-for="component in layers"
      :key="component.id"
      type="button"
      :class="{ 'is-active': selection.includes(component.id) }"
      :aria-label="`${component.title}（${typeLabel(component.type)}）`"
      @click="emit('select', [component.id])"
    >
      {{ component.title }}
    </button>
  </nav>
</template>

<style scoped>
.sc-outline-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  overflow: auto;
}

.sc-outline-list button {
  display: block;
  width: 100%;
  padding: var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.sc-outline-list button:hover {
  background: var(--color-fill-1);
}

.sc-outline-list button.is-active {
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
}

.sc-info {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
