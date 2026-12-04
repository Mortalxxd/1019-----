<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from './Button.vue'

/**
 * 数据录入 · 穿梭框（数据量适中时替代多选下拉）。
 * 左右两栏各自列出「未选 / 已选」，中间两个按钮按勾选批量搬。
 */
export interface TransferItem {
  key: string
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    dataSource: TransferItem[]
    modelValue?: string[]
    defaultTargets?: string[]
    sourceTitle?: string
    targetTitle?: string
    emptyText?: string
  }>(),
  { defaultTargets: () => [], sourceTitle: '待选', targetTitle: '已选', emptyText: '暂无数据' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string[]]; change: [value: string[]] }>()

const inner = ref<string[]>(props.defaultTargets)
const targets = computed(() => props.modelValue ?? inner.value)
const checked = ref<string[]>([])

const sourceItems = computed(() => props.dataSource.filter((item) => !targets.value.includes(item.key)))
const targetItems = computed(() => props.dataSource.filter((item) => targets.value.includes(item.key)))

function commit(next: string[]) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
  checked.value = []
}

function moveToTarget() {
  commit([...targets.value, ...checked.value.filter((key) => !targets.value.includes(key))])
}

function moveToSource() {
  commit(targets.value.filter((key) => !checked.value.includes(key)))
}

function toggleCheck(key: string) {
  checked.value = checked.value.includes(key)
    ? checked.value.filter((item) => item !== key)
    : [...checked.value, key]
}
</script>

<template>
  <div class="ds-transfer">
    <div class="ds-transfer-col">
      <div class="ds-transfer-head">
        <span>{{ sourceTitle }}</span>
        <span>{{ sourceItems.length }} 项</span>
      </div>
      <div class="ds-transfer-list">
        <div v-if="!sourceItems.length" class="ds-transfer-empty">{{ emptyText }}</div>
        <template v-else>
          <label
            v-for="item in sourceItems"
            :key="item.key"
            :class="['ds-transfer-item', checked.includes(item.key) ? 'is-checked' : '']"
          >
            <input
              type="checkbox"
              class="ds-checkbox"
              :checked="checked.includes(item.key)"
              :disabled="item.disabled"
              @change="toggleCheck(item.key)"
            />
            <span>{{ item.label }}</span>
          </label>
        </template>
      </div>
    </div>

    <div class="ds-transfer-ops">
      <Button variant="tertiary" size="small" :disabled="!checked.length" @click="moveToTarget">添加</Button>
      <Button variant="tertiary" size="small" :disabled="!checked.length" @click="moveToSource">移除</Button>
    </div>

    <div class="ds-transfer-col">
      <div class="ds-transfer-head">
        <span>{{ targetTitle }}</span>
        <span>{{ targetItems.length }} 项</span>
      </div>
      <div class="ds-transfer-list">
        <div v-if="!targetItems.length" class="ds-transfer-empty">{{ emptyText }}</div>
        <template v-else>
          <label
            v-for="item in targetItems"
            :key="item.key"
            :class="['ds-transfer-item', checked.includes(item.key) ? 'is-checked' : '']"
          >
            <input
              type="checkbox"
              class="ds-checkbox"
              :checked="checked.includes(item.key)"
              :disabled="item.disabled"
              @change="toggleCheck(item.key)"
            />
            <span>{{ item.label }}</span>
          </label>
        </template>
      </div>
    </div>
  </div>
</template>
