<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据录入 · 级联选择：点一列钻一列，选到叶子才落值。
 * 面板贴在输入框下方（与下拉同视觉），点空白或 Esc 收起。
 */
export interface CascaderOption {
  label: string
  value: string
  children?: CascaderOption[]
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    options: CascaderOption[]
    placeholder?: string
    modelValue?: string[]
    defaultValue?: string[]
    ariaLabel?: string
  }>(),
  { placeholder: '请选择', ariaLabel: '级联选择' },
)

const emit = defineEmits<{ 'update:modelValue': [path: string[]]; change: [path: string[]] }>()

const open = ref(false)
const innerPath = ref<string[]>(props.defaultValue ?? [])
const hoverPath = ref<string[]>(props.defaultValue ?? [])
const rootRef = ref<HTMLDivElement | null>(null)

const path = computed(() => props.modelValue ?? innerPath.value)

function findPath(options: CascaderOption[], keys: string[]): CascaderOption[] {
  const out: CascaderOption[] = []
  let level: CascaderOption[] | undefined = options
  for (const key of keys) {
    const hit: CascaderOption | undefined = level?.find((item) => item.value === key)
    if (!hit) break
    out.push(hit)
    level = hit.children
  }
  return out
}

const columns = computed(() => {
  const result: CascaderOption[][] = [props.options]
  let level = props.options
  for (const key of hoverPath.value) {
    const hit = level.find((item) => item.value === key)
    if (!hit?.children?.length) break
    result.push(hit.children)
    level = hit.children
  }
  return result
})

const display = computed(() => findPath(props.options, path.value).map((item) => item.label).join(' / '))

function commit(next: string[]) {
  if (props.modelValue === undefined) innerPath.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function onDocPointerDown(event: MouseEvent) {
  if (rootRef.value?.contains(event.target as Node)) return
  open.value = false
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

watch(open, (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <div ref="rootRef" class="ds-cascader">
    <div class="inp" role="presentation" style="flex: 1 1 auto; min-width: 0" @click="open = !open">
      <input
        type="text"
        readonly
        :value="display"
        :placeholder="placeholder"
        :aria-label="ariaLabel"
        :aria-expanded="open"
        style="cursor: pointer"
      />
      <span class="inp-affix" aria-hidden="true"><Icon name="chevron-down" :size="14" /></span>
    </div>
    <div v-if="open" class="ds-cascader-panel">
      <div v-for="(column, depth) in columns" :key="depth" class="ds-cascader-col">
        <div
          v-for="option in column"
          :key="option.value"
          :class="[
            'ds-cascader-option',
            hoverPath[depth] === option.value ? 'is-active' : '',
            option.disabled ? 'is-disabled' : '',
          ]"
          role="button"
          tabindex="0"
          @mouseenter="!option.disabled && (hoverPath = [...hoverPath.slice(0, depth), option.value])"
          @click="
            !option.disabled &&
              !option.children?.length &&
              (commit([...hoverPath.slice(0, depth), option.value]), (open = false))
          "
        >
          <span>{{ option.label }}</span>
          <span v-if="option.children?.length" class="ds-cascader-arrow">
            <Icon name="chevron-right" :size="12" />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
