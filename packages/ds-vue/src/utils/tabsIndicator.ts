const ITEM_CLASS = 'tabs-item'
const ACTIVE_CLASS = 'is-active'
const GROUP_SELECTOR = '.tabs'

let bound = false
let frame = 0
let timer = 0
let measureAll = false
const dirty = new Set<HTMLElement>()
const observed = new Set<HTMLElement>()
const verifyToken = new WeakMap<HTMLElement, number>()
let intersection: IntersectionObserver | null = null

function collectGroups(root: HTMLElement | Document, out: Set<HTMLElement>) {
  if (root instanceof HTMLElement && root.classList.contains('tabs')) out.add(root)
  root.querySelectorAll<HTMLElement>(GROUP_SELECTOR).forEach((group) => out.add(group))
}

/** 显隐切换（弹窗打开、页签行被 display:none 收起再展开）不会产生 class 变更，
    靠 IntersectionObserver 在重新可见时补一次量测 */
function observeGroup(group: HTMLElement) {
  if (observed.has(group)) return
  observed.add(group)
  intersection?.observe(group)
}

function unobserveGroups(root: HTMLElement) {
  const groups = root.classList.contains('tabs') ? [root] : []
  root.querySelectorAll<HTMLElement>(GROUP_SELECTOR).forEach((group) => groups.push(group))
  groups.forEach((group) => {
    if (!observed.delete(group)) return
    intersection?.unobserve(group)
  })
}

function findActive(group: HTMLElement) {
  const items = Array.from(group.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement && child.classList.contains(ITEM_CLASS),
  )
  return items.find(
    (item) => item.classList.contains(ACTIVE_CLASS) || item.getAttribute('aria-selected') === 'true',
  )
}

/** 把选中项的位置写进 CSS 变量，由 .tabs::before 平滑滑过去 */
function measure(group: HTMLElement) {
  if (group.classList.contains('is-page')) {
    group.classList.remove('has-indicator')
    return
  }

  const active = findActive(group)
  if (!active) {
    group.classList.remove('has-indicator')
    delete group.dataset.tabsRow
    return
  }

  const groupRect = group.getBoundingClientRect()
  const activeRect = active.getBoundingClientRect()
  if (!activeRect.width || !activeRect.height) {
    group.classList.remove('has-indicator')
    return
  }

  // 相对容器的 padding box（绝对定位的包含块），因此要扣掉容器自身边框；
  // 再加回滚动位移 —— 页签条可横向滚动时，伪元素跟着内容一起滚，位置必须是内容坐标
  const x = activeRect.left - groupRect.left + group.scrollLeft - group.clientLeft
  const y = activeRect.top - groupRect.top + group.scrollTop - group.clientTop
  const first = !group.classList.contains('has-indicator')
  const rowChanged = !first && group.dataset.tabsRow !== `${Math.round(y)}`

  // 首次落位与换行时不能横穿，直接落位只做淡入
  if (first || rowChanged) group.classList.add('is-indicator-jump')

  group.dataset.tabsRow = `${Math.round(y)}`
  group.style.setProperty('--tabs-indicator-x', `${x}px`)
  group.style.setProperty('--tabs-indicator-y', `${y}px`)
  group.style.setProperty('--tabs-indicator-w', `${activeRect.width}px`)
  group.style.setProperty('--tabs-indicator-h', `${activeRect.height}px`)
  group.classList.add('has-indicator')

  if (first || rowChanged) {
    void group.offsetWidth
    const clearJump = () => group.classList.remove('is-indicator-jump')
    requestAnimationFrame(clearJump)
    // rAF 在窗口被遮挡时会暂停，残留的 jump 类会把后续切换的过渡一起关掉，定时器兜底
    window.setTimeout(clearJump, 120)
  }

  verifyLater(group)
}

/** 弹窗里量测时布局可能还在稳定（滚动条、字体、flex 分配），补量两轮把宽度差拉回来 */
function verifyLater(group: HTMLElement) {
  const token = (verifyToken.get(group) ?? 0) + 1
  verifyToken.set(group, token)

  for (const delay of [150, 600]) {
    window.setTimeout(() => {
      if (verifyToken.get(group) !== token || !group.isConnected) return
      const active = findActive(group)
      if (!active) return
      const activeRect = active.getBoundingClientRect()
      const width = Number.parseFloat(group.style.getPropertyValue('--tabs-indicator-w') || '0')
      if (!activeRect.width || Math.abs(width - activeRect.width) <= 0.5) return
      group.classList.add('is-indicator-jump')
      measure(group)
      void group.offsetWidth
      group.classList.remove('is-indicator-jump')
    }, delay)
  }
}

function flush() {
  if (measureAll) {
    measureAll = false
    collectGroups(document, dirty)
  }
  dirty.forEach((group) => {
    observeGroup(group)
    measure(group)
  })
  dirty.clear()
}

function runScheduled() {
  if (timer) {
    window.clearTimeout(timer)
    timer = 0
  }
  if (frame) {
    cancelAnimationFrame(frame)
    frame = 0
  }
  flush()
}

/** rAF 在后台标签页会被暂停，配一个定时器兜底，保证切回来时指示条已经在位 */
function schedule() {
  if (frame || timer) return
  frame = requestAnimationFrame(() => {
    frame = 0
    runScheduled()
  })
  timer = window.setTimeout(() => {
    timer = 0
    runScheduled()
  }, 320)
}

function scheduleAll() {
  measureAll = true
  schedule()
}

function markGroupOf(node: Node | null) {
  if (!(node instanceof HTMLElement)) return false
  const group = node.closest<HTMLElement>(GROUP_SELECTOR)
  if (group) dirty.add(group)
  return Boolean(group)
}

export function initTabsIndicator() {
  if (bound) return
  bound = true

  intersection = new IntersectionObserver(
    (entries) => {
      let changed = false
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        dirty.add(entry.target as HTMLElement)
        changed = true
      }
      if (changed) schedule()
    },
    { threshold: 0 },
  )

  scheduleAll()

  new MutationObserver((records) => {
    let needAll = false

    for (const record of records) {
      if (record.type === 'attributes') {
        const target = record.target as HTMLElement
        if (target.classList.contains(ITEM_CLASS)) {
          markGroupOf(target)
          continue
        }
        // 祖先容器换 class / 换内联样式带出的显隐变化：把其中的页签组一并标脏
        target.querySelectorAll?.(GROUP_SELECTOR).forEach((group) => dirty.add(group as HTMLElement))
        continue
      }

      // 组内增删（徽标出现 / 文案变化）只需重量当前组；整组增删则全量重扫
      markGroupOf(record.target)

      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue
        if (node.classList.contains(GROUP_SELECTOR.slice(1)) || node.querySelector(GROUP_SELECTOR)) {
          needAll = true
          break
        }
      }
      for (const node of record.removedNodes) {
        if (node instanceof HTMLElement) unobserveGroups(node)
      }

      if (needAll) break
    }

    if (needAll) measureAll = true
    if (needAll || dirty.size) schedule()
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden', 'aria-selected'],
  })

  window.addEventListener('resize', scheduleAll, { passive: true })

  // 字体、首屏图片落位后会改变页签宽度，补测几轮
  document.fonts?.ready.then(scheduleAll).catch(() => undefined)
  for (const delay of [120, 400, 1200]) window.setTimeout(scheduleAll, delay)
}
