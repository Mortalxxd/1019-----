/**
 * 日期类控件（日期选择 / 日期范围 / 日期时间）共用的日历计算。
 * 只放纯函数与常量，不涉及渲染，避免三份月历各算一套。
 */

export const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

export interface MonthView {
  year: number
  month: number
}

export interface MonthCell {
  year: number
  month: number
  day: number
  iso: string
  inMonth: boolean
}

export function pad2(value: number) {
  return String(value).padStart(2, '0')
}

export function toISO(year: number, month: number, day: number) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`
}

export function todayISO() {
  const now = new Date()
  return toISO(now.getFullYear(), now.getMonth(), now.getDate())
}

export function parseISO(value: string | undefined) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) }
}

export function shiftMonth(view: MonthView, delta: number): MonthView {
  const next = new Date(view.year, view.month + delta, 1)
  return { year: next.getFullYear(), month: next.getMonth() }
}

/** 同月视图从今天起算的第 delta 天，用于「近 7 天」这类快捷项 */
export function addDays(iso: string, delta: number) {
  const parsed = parseISO(iso)
  if (!parsed) return iso
  const date = new Date(parsed.year, parsed.month, parsed.day + delta)
  return toISO(date.getFullYear(), date.getMonth(), date.getDate())
}

/** 周一开头、前后补齐相邻月份，固定 42 格，切换月份时面板高度不跳 */
export function buildMonthCells(view: MonthView): MonthCell[] {
  const first = new Date(view.year, view.month, 1)
  const offset = (first.getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(view.year, view.month, 1 - offset + index)
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
      iso: toISO(date.getFullYear(), date.getMonth(), date.getDate()),
      inMonth: date.getMonth() === view.month,
    }
  })
}

/** 面板左边界夹进视口，避免贴着右边被切掉 */
export function clampLeft(left: number, width: number, margin: number) {
  return Math.max(margin, Math.min(left, window.innerWidth - width - margin))
}

/** 快捷项的值可以是函数：给「今天 / 近 7 天」这种相对日期用，避免写死成打开页面那天 */
export function resolvePresetValue(value: string | (() => string)) {
  return typeof value === 'function' ? value() : value
}

/**
 * 把一列时间档位滚到目标项：目标停在可视区第三行，上方留两行上下文。
 * 用「目标项与列表的 rect 差值」做增量修正，而不是 `index × 行高` 硬算 ——
 * 时间列的 `gap` 与 `padding` 会让硬算逐项累积偏差。
 * 落在首尾两项时靠 `Math.max(0, …)` 与浏览器对 `scrollTop` 的夹取兜底。
 * 时间段与日期时间的「时 / 分」列共用一个口径，避免两处滚动位置不一致。
 */
export function scrollColumnTo(
  list: HTMLElement | null,
  items: string[],
  item: string | undefined,
  itemHeight: number,
) {
  if (!list) return
  const index = item === undefined ? -1 : items.indexOf(item)
  const target = index < 0 ? null : (list.children[index] as HTMLElement | undefined)
  if (!target) {
    list.scrollTop = 0
    return
  }
  const delta = target.getBoundingClientRect().top - list.getBoundingClientRect().top
  list.scrollTop = Math.max(0, list.scrollTop + delta - itemHeight * 2)
}
