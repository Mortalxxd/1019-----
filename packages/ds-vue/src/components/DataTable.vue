<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useSlots, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Empty from './Empty.vue'
import DataPager from './DataPager.vue'
import { watchScrollEdges } from '../utils/scrollEdges'

/**
 * 数据展示 · 数据表格。
 *
 * 与 React 版差异只在「单元格怎么给」：React 用 `column.render(row)` 返回节点，
 * Vue 用同名作用域插槽 `#cell-<key>="{ row, index, value }"`；没给插槽就按字段值渲染文本。
 */
export interface DataColumn {
  key: string
  title: string
  width?: number | string
  align?: 'left' | 'right' | 'center'
  /** 列语义，决定默认水平对齐（显式 align 优先） */
  kind?: 'text' | 'number' | 'stat' | 'check'
  /** 文本列默认截断省略；复合内容列设 false */
  ellipsis?: boolean
  maxWidth?: number
  className?: string
  fixed?: 'left' | 'right'
  /** 单元格跨列 */
  colSpan?: number | ((row: Record<string, unknown>) => number)
}

const props = withDefaults(
  defineProps<{
    columns: DataColumn[]
    rows: Array<Record<string, unknown>>
    rowKey: (row: Record<string, unknown>) => string
    pageSize?: number
    /** 是否渲染底部翻页器；文档类静态表格可关掉 */
    pager?: boolean
    stickyFirst?: boolean
    /** 末列固定：true 全固定 / false 不固定 / auto（默认）只在末列是操作列时固定 */
    stickyLast?: boolean | 'auto'
    minWidth?: number
    caption?: string
    /** 无数据时仍渲染表头 */
    keepHeader?: boolean
    tableClassName?: string
    /** 表体加载遮罩 */
    loading?: boolean
    /** 展开行：给了就在每行首列前出现展开箭头 */
    expandable?: boolean
  }>(),
  { pageSize: 10, pager: true, stickyFirst: true, stickyLast: 'auto', keepHeader: false, loading: false, expandable: false },
)

const emit = defineEmits<{
  'update:page': [page: number]
  'row-click': [row: Record<string, unknown>]
}>()

const slots = useSlots()
const page = ref(1)
const wrapRef = ref<HTMLDivElement | null>(null)
const expandedKeys = ref<string[]>([])
let stopWatch: (() => void) | null = null

const total = computed(() => props.rows.length)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / props.pageSize)))
const current = computed(() => Math.min(page.value, pageCount.value))
const start = computed(() => (current.value - 1) * props.pageSize)
const visible = computed(() => props.rows.slice(start.value, start.value + props.pageSize))

watch(
  () => [total.value, props.pageSize],
  () => {
    page.value = 1
  },
)

watch(
  () => props.rows.length,
  async () => {
    stopWatch?.()
    await nextTick()
    if (wrapRef.value) stopWatch = watchScrollEdges(wrapRef.value)
  },
)

onBeforeUnmount(() => stopWatch?.())

function setWrap(el: HTMLDivElement | null) {
  stopWatch?.()
  wrapRef.value = el
  if (el) stopWatch = watchScrollEdges(el)
}

function renderPlain(value: unknown) {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

/** 操作列识别：显式声明优先，其次按字段名或表头文案判断 */
function isActionColumn(column: DataColumn) {
  if (column.fixed) return column.fixed === 'right'
  if (column.key === 'actions') return true
  return column.title.trim() === '操作'
}

const resolveAlign = (column: DataColumn) => {
  if (column.align) return column.align
  if (column.kind === 'number') return 'right'
  if (column.kind === 'stat' || column.kind === 'check') return 'center'
  return 'left'
}

const cellAlign = (column: DataColumn) => {
  const align = resolveAlign(column)
  return align === 'right' ? 'is-right' : align === 'center' ? 'is-center' : ''
}

/** 固定列判定：显式 fixed 优先，其次首列默认贴左、末列按 stickyLast 口径贴右 */
function fixedSide(column: DataColumn, index: number) {
  if (column.fixed) return column.fixed
  if (props.stickyFirst && index === 0) return 'left'
  if (index === props.columns.length - 1) {
    if (props.stickyLast === true) return 'right'
    if (props.stickyLast === 'auto' && isActionColumn(column)) return 'right'
  }
  return null
}

function fixedClass(column: DataColumn, index: number) {
  const side = fixedSide(column, index)
  return side === 'left' ? 'is-fixed-left' : side === 'right' ? 'is-fixed-right' : ''
}

const thClass = (column: DataColumn, index: number) =>
  [cellAlign(column), fixedClass(column, index)].filter(Boolean).join(' ')

const cellClass = (column: DataColumn, index: number) =>
  [cellAlign(column), fixedClass(column, index), column.className ?? ''].filter(Boolean).join(' ')

const hasCellSlot = (column: DataColumn) => Boolean(slots[`cell-${column.key}`])

const isText = (column: DataColumn) => !hasCellSlot(column)

function spanOf(column: DataColumn, row: Record<string, unknown>) {
  const span = typeof column.colSpan === 'function' ? column.colSpan(row) : column.colSpan
  return span && span > 1 ? span : 1
}

/** 计算每行要渲染的列（带 colSpan 的列会吃掉后面若干列） */
function rowCells(row: Record<string, unknown>) {
  const cells: Array<{ column: DataColumn; index: number; span: number }> = []
  let skip = 0
  props.columns.forEach((column, index) => {
    if (skip > 0) {
      skip -= 1
      return
    }
    const span = spanOf(column, row)
    if (span > 1) skip = span - 1
    cells.push({ column, index, span })
  })
  return cells
}

const isExpanded = (key: string) => expandedKeys.value.includes(key)

function toggleExpand(key: string) {
  expandedKeys.value = isExpanded(key)
    ? expandedKeys.value.filter((item) => item !== key)
    : [...expandedKeys.value, key]
}

function goPage(next: number) {
  page.value = next
  emit('update:page', next)
}
</script>

<template>
  <!-- 单根：组件对外必须能被外部传 class / style（多根时 Vue 放弃 attrs 继承，
       于是「给表格加下间距」这种最普通的写法会静默失效） -->
  <div class="ds-table-root">
  <div v-if="total === 0 && keepHeader" class="ds-table-wrap">
    <table :class="['ds-table', tableClassName]" :style="minWidth ? { minWidth: `${minWidth}px` } : undefined">
      <thead>
        <tr>
          <th
            v-for="(column, index) in columns"
            :key="column.key"
            :class="thClass(column, index)"
            :style="column.width ? { width: typeof column.width === 'number' ? `${column.width}px` : column.width } : undefined"
          >
            {{ column.title }}
          </th>
        </tr>
      </thead>
      <tbody v-if="$slots.empty">
        <tr class="is-empty">
          <td :colspan="columns.length"><slot name="empty" /></td>
        </tr>
      </tbody>
    </table>
  </div>

  <template v-else-if="total === 0">
    <slot name="empty"><Empty size="sm" title="暂无数据" /></slot>
  </template>

  <template v-else>
    <div :ref="(el) => setWrap(el as HTMLDivElement | null)" :class="['ds-table-wrap', loading ? 'ds-table-loading-wrap' : '']">
      <table
        :class="['ds-table', 'is-mini', tableClassName]"
        :style="minWidth ? { minWidth: `${minWidth}px` } : undefined"
      >
        <caption v-if="caption">{{ caption }}</caption>
        <thead>
          <tr>
            <th
              v-for="(column, index) in columns"
              :key="column.key"
              :class="thClass(column, index)"
              :style="column.width ? { width: typeof column.width === 'number' ? `${column.width}px` : column.width } : undefined"
            >
              {{ column.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(row, rowIndex) in visible" :key="rowKey(row)">
            <tr :class="expandable ? 'is-expandable' : undefined" @click="emit('row-click', row)">
              <td
                v-for="{ column, index, span } in rowCells(row)"
                :key="column.key"
                :colspan="span > 1 ? span : undefined"
                :class="cellClass(column, index)"
                :style="column.width && span === 1 ? { width: typeof column.width === 'number' ? `${column.width}px` : column.width } : undefined"
              >
                <button
                  v-if="index === 0 && expandable"
                  type="button"
                  class="ds-table-expand-trigger"
                  :aria-expanded="isExpanded(rowKey(row))"
                  :aria-label="isExpanded(rowKey(row)) ? '收起详情' : '展开详情'"
                  @click.stop="toggleExpand(rowKey(row))"
                >
                  <Icon name="chevronRight" :size="12" />
                </button>
                <span v-if="isActionColumn(column) && index === columns.length - 1" class="ds-cell-actions">
                  <slot :name="`cell-${column.key}`" :row="row" :index="start + rowIndex" :value="row[column.key]">
                    {{ renderPlain(row[column.key]) }}
                  </slot>
                </span>
                <span
                  v-else-if="isText(column) && column.ellipsis !== false"
                  class="ds-cell-ellipsis"
                  :style="column.maxWidth ? { maxWidth: `${column.maxWidth}px` } : undefined"
                >
                  {{ renderPlain(row[column.key]) }}
                </span>
                <slot v-else :name="`cell-${column.key}`" :row="row" :index="start + rowIndex" :value="row[column.key]">
                  {{ renderPlain(row[column.key]) }}
                </slot>
              </td>
            </tr>
            <tr v-if="expandable && isExpanded(rowKey(row))" class="ds-table-expanded">
              <td :colspan="columns.length">
                <button
                  type="button"
                  class="ds-table-expand-toggle"
                  aria-expanded="true"
                  @click="toggleExpand(rowKey(row))"
                >
                  收起
                </button>
                <slot name="expand" :row="row" :index="start + rowIndex" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
      <slot name="footer" />
      <div v-if="loading" class="ds-table-loading" role="status">
        <span class="ds-table-spinner" aria-hidden="true" />
        加载中
      </div>
    </div>
    <DataPager v-if="pager && total > 0" :total="total" :page="current" :page-size="pageSize" @change="goPage" />
  </template>
  </div>
</template>
