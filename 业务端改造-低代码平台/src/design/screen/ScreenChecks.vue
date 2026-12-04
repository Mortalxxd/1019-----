<script setup lang="ts">
/**
 * 发布前检查（对应 React `screen/ScreenChecks.tsx`）。
 *
 * 把 `validateScreen()` 的结论摊给用户看：阻断项不修好不能发布，警告项可以发但要复核。
 */
defineProps<{
  errors: string[]
  warnings: string[]
}>()
</script>

<template>
  <div class="sc-checks">
    <p class="sc-checks-summary">
      {{ errors.length ? `${errors.length} 项阻断` : '配置检查通过' }}
      {{ warnings.length ? ` · ${warnings.length} 项提醒` : '' }}
    </p>
    <section v-if="errors.length">
      <h4>阻断项</h4>
      <ul>
        <li v-for="item in errors" :key="item" class="is-error">{{ item }}</li>
      </ul>
    </section>
    <section v-if="warnings.length">
      <h4>提醒项</h4>
      <ul>
        <li v-for="item in warnings" :key="item">{{ item }}</li>
      </ul>
    </section>
    <p v-if="!errors.length && !warnings.length" class="sc-info">画布、组件、绑定与交互都已就绪。</p>
  </div>
</template>

<style scoped>
.sc-checks-summary {
  margin: 0 0 var(--space-3);
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.sc-checks h4 {
  margin: var(--space-2) 0 var(--space-1);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.sc-checks ul {
  margin: 0;
  padding-left: var(--space-4);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-checks li.is-error {
  color: var(--color-danger-text);
}

.sc-info {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
