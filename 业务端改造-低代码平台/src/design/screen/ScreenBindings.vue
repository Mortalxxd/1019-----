<script setup lang="ts">
/**
 * 数据绑定列表（对应 React `screen/ScreenBindings.tsx`）。
 *
 * 原型这里接的是示例服务；本项目用本地种子，因此列表只做三件事：
 * 看到有哪些绑定、被几个组件引用、编辑或删除。
 */
import { Button } from '@jiaotongbang/ds-vue'
import { SCREEN_ASSETS } from '../data/screen/screenAssets'
import type { ScreenBinding, ScreenDoc } from '../data/screen/screenData'

const props = defineProps<{ doc: ScreenDoc }>()

const emit = defineEmits<{
  open: [binding: ScreenBinding | null]
  remove: [binding: ScreenBinding]
}>()

function usage(id: string) {
  return props.doc.pages.flatMap((page) => page.components).filter((component) => component.bindingId === id).length
}

function assetOf(sourceId: string) {
  return SCREEN_ASSETS.find((item) => item.id === sourceId)
}

function kindLabel(kind: string) {
  return kind === 'metric' ? '指标数据' : kind === 'api' ? 'API' : '标准数据'
}
</script>

<template>
  <div class="sc-panel-body">
    <Button variant="tertiary" long icon="plus" @click="emit('open', null)">新建数据绑定</Button>
    <p v-if="!doc.bindings.length" class="sc-info">还没有绑定，图表与指标卡会显示「待绑定数据」。</p>
    <div
      v-for="binding in doc.bindings"
      :key="binding.id"
      class="sc-binding-item"
      role="button"
      tabindex="0"
      @click="emit('open', binding)"
      @keydown.enter="emit('open', binding)"
    >
      <b>{{ binding.name }}</b>
      <small>
        {{ assetOf(binding.sourceId) ? kindLabel(assetOf(binding.sourceId)!.kind) : binding.kind }}
        · {{ usage(binding.id) }} 个组件
      </small>
      <small>
        {{
          assetOf(binding.sourceId)
            ? `${assetOf(binding.sourceId)!.grain} · 水位 ${assetOf(binding.sourceId)!.period}`
            : '来源已失效'
        }}
      </small>
      <button type="button" class="sc-link-danger" @click.stop="emit('remove', binding)">删除</button>
    </div>
  </div>
</template>

<style scoped>
.sc-panel-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
}

.sc-info {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-binding-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-sm);
  cursor: pointer;
  word-break: break-word;
}

.sc-binding-item b {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.sc-binding-item small {
  display: block;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.sc-link-danger {
  align-self: flex-start;
  border: 0;
  background: transparent;
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
  cursor: pointer;
}
</style>
