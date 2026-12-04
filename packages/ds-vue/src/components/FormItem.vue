<script setup lang="ts">
import { computed } from 'vue'
import { validateField } from './formRules'
import type { FormRule } from './formRules'

/** 数据录入 · 表单项；给了 rules 且传了 value 就自己算校验结果 */
const props = withDefaults(
  defineProps<{
    label: string
    layout?: 'vertical' | 'horizontal'
    required?: boolean
    hint?: string
    error?: string
    span?: boolean
    /** 校验规则；给了就按 value 自己算错误，不用外层再传 error */
    rules?: FormRule[]
    /** 受控值；rules 生效需要它 */
    value?: string
    /** 只在用户碰过之后才报错，避免一进页面满屏红字 */
    touched?: boolean
  }>(),
  { layout: 'vertical', required: false, span: false, touched: false },
)

const classes = computed(() =>
  ['frm-field', `is-${props.layout}`, props.span ? 'is-span-2' : ''].filter(Boolean).join(' '),
)

const ruleError = computed(() =>
  props.rules && props.rules.length && props.touched ? validateField(props.value ?? '', props.rules) : undefined,
)
const shownError = computed(() => props.error ?? ruleError.value)
const isRequired = computed(
  () => props.required || Boolean(props.rules?.some((rule) => rule.required)),
)
const helpStyle = computed(() =>
  props.layout === 'horizontal' ? { gridColumn: '2 / -1' as const } : undefined,
)
</script>

<template>
  <div :class="classes">
    <!-- 标签与必填星号必须紧贴：中间留换行/空格会和 .frm-req 的 4px 外边距叠加，
         看起来就是「标签尾部有个大空格」。间距只由 CSS 决定。 -->
    <span class="frm-label"><template v-if="isRequired">{{ label }}<i class="frm-req">*</i></template><template v-else>{{ label }}</template></span>
    <div class="frm-control"><slot /></div>
    <span v-if="shownError || hint" :class="['inp-help', shownError ? 'is-error' : '']" :style="helpStyle">
      {{ shownError ?? hint }}
    </span>
  </div>
</template>
