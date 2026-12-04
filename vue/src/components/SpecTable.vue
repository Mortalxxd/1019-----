<script setup lang="ts">
import DataTable from '@ds-vue/components/DataTable.vue'

/**
 * 规范站文档表格：统一走中台表格，不翻页、不吸附首列，长文本按原样换行。
 * 单元格支持几种常见的「颜色 + 值」组合，避免每个页面各写一遍内联结构。
 */
export type SpecCell =
  | string
  | { kind: 'hex'; hex: string; text?: string }
  | { kind: 'step'; text: string; hex: string }
  | { kind: 'tokens'; tokens: string[] }
  | { kind: 'spacing'; width: string }
  | { kind: 'tag'; text: string; tone: 'green' | 'amber' }

const props = withDefaults(
  defineProps<{
    head: string[]
    /** 每行以列序号取单元格：`cells: ['…', { kind: 'hex', hex: '#1966FF' }]` */
    rows: Array<{ key: string; cells: SpecCell[] }>
    /** 每列数据单元格的附加类名（mono / td-strong / td-muted 等），与表头按序对应 */
    cellClass?: Array<string | undefined>
    minWidth?: number
  }>(),
  { minWidth: 720 },
)

const columns = props.head.map((title, index) => ({
  key: `c${index}`,
  title,
  ellipsis: false,
  className: props.cellClass?.[index],
}))

const tableRows = props.rows.map((row) => {
  const flat: Record<string, unknown> = { key: row.key }
  row.cells.forEach((cell, index) => {
    flat[`c${index}`] = cell
  })
  return flat
})

const isHex = (cell: SpecCell): cell is { kind: 'hex'; hex: string; text?: string } =>
  typeof cell === 'object' && cell.kind === 'hex'
const isStep = (cell: SpecCell): cell is { kind: 'step'; text: string; hex: string } =>
  typeof cell === 'object' && cell.kind === 'step'
const isTokens = (cell: SpecCell): cell is { kind: 'tokens'; tokens: string[] } =>
  typeof cell === 'object' && cell.kind === 'tokens'
const isSpacing = (cell: SpecCell): cell is { kind: 'spacing'; width: string } =>
  typeof cell === 'object' && cell.kind === 'spacing'
const isTag = (cell: SpecCell): cell is { kind: 'tag'; text: string; tone: 'green' | 'amber' } =>
  typeof cell === 'object' && cell.kind === 'tag'

const readable = (hex: string) => {
  const raw = hex.replace('#', '')
  const r = parseInt(raw.slice(0, 2), 16)
  const g = parseInt(raw.slice(2, 4), 16)
  const b = parseInt(raw.slice(4, 6), 16)
  /* 相对亮度快速判断：浅底配深字，深底配白字 */
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? 'var(--color-text-1)' : '#FFFFFF'
}
</script>

<template>
  <DataTable
    :columns="columns"
    :rows="tableRows"
    :row-key="(row) => String(row.key)"
    :page-size="Math.max(tableRows.length, 1)"
    :sticky-first="false"
    :pager="false"
    :min-width="minWidth"
    table-class-name="spec-doc-table"
  >
    <template v-for="(_, index) in head" :key="index" #[`cell-c${index}`]="{ value }">
      <template v-if="typeof value === 'string'">{{ value }}</template>
      <span v-else-if="isHex(value as SpecCell)" class="table-color">
        <span class="table-swatch" :style="{ background: (value as any).hex }" aria-hidden="true" />
        <span class="mono">{{ (value as any).text ?? (value as any).hex }}</span>
      </span>
      <span
        v-else-if="isStep(value as SpecCell)"
        class="step-chip"
        :style="{ background: (value as any).hex, color: readable((value as any).hex) }"
      >
        {{ (value as any).text }}
      </span>
      <span v-else-if="isTokens(value as SpecCell)" class="palette-token-list">
        <span v-for="token in (value as any).tokens" :key="token" class="mono palette-token">{{ token }}</span>
      </span>
      <span v-else-if="isSpacing(value as SpecCell)" class="spacing-preview" aria-hidden="true">
        <span class="spacing-block" />
        <span class="spacing-gap" :style="{ width: (value as any).width }" />
        <span class="spacing-block" />
      </span>
      <span v-else-if="isTag(value as SpecCell)" :class="['tag', `tag-${(value as any).tone}`]">
        {{ (value as any).text }}
      </span>
      <span v-else class="td-muted">—</span>
    </template>
  </DataTable>
</template>
