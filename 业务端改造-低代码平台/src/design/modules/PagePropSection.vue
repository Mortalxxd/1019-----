<script setup lang="ts">
/** 属性面板里的一个可折叠分节：标题行 + 展开区，供分组跳转定位使用。 */
import { Icon } from '@jiaotongbang/ds-vue'

defineProps<{ title: string; open: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <section class="ct-prop-section">
    <button type="button" class="ct-prop-section-head" :aria-expanded="open" @click="emit('toggle')">
      <span>{{ title }}</span>
      <Icon v-if="open" name="chevron-up" :size="14" />
      <Icon v-else name="chevronDown" :size="14" />
    </button>
    <div v-show="open" class="ct-prop-section-body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.ct-prop-section {
  display: flex;
  flex-direction: column;
}

.ct-prop-section + .ct-prop-section {
  border-top: 1px solid var(--color-border-1);
}

.ct-prop-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-2) 0;
  border: 0;
  background: transparent;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
  text-align: left;
  cursor: pointer;
}

.ct-prop-section-head:hover {
  color: var(--color-primary-text);
}

.ct-prop-section-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
}
</style>
