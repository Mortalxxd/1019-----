import { reactive } from 'vue'
import type { NavKey, WsKey } from './nav'

/**
 * 一级目录（宿主顶栏可切换的模块）。
 * 本交付件已实现：统一管理中心 `center`、应用管理 `workspace`；
 * 其余一级目录属宿主框架，点击给明确提示，不做假页面。
 */
export type HostSection = 'center' | 'workspace'

/** 当前路由态。业务端由 vue-router 管，这里用一个最小的等价物。 */
export const route = reactive({
  section: 'center' as HostSection,
  key: 'work' as NavKey,
  ws: 'catalog' as WsKey,
  productId: '',
  tenantId: '',
})

export function go(key: NavKey, params: { productId?: string; tenantId?: string } = {}) {
  route.section = 'center'
  route.key = key
  route.productId = params.productId ?? ''
  route.tenantId = params.tenantId ?? ''
  writeHash()
  window.scrollTo({ top: 0 })
}

export function goWorkspace(key: WsKey = 'catalog') {
  route.section = 'workspace'
  route.ws = key
  writeHash()
  window.scrollTo({ top: 0 })
}

/** 路由态写进 hash：`#/workspace/catalog`、`#/center/products`。
    刷新、贴地址、按模块验收都要能直接落到同一处，只靠内存态做不到。 */
function writeHash() {
  const hash = route.section === 'workspace' ? `#/workspace/${route.ws}` : `#/center/${route.key}`
  if (window.location.hash === hash) return
  /* file:// 下个别浏览器会拒绝改 history，改不动不影响跳转（只是地址栏不同步） */
  try {
    window.history.replaceState(null, '', hash)
  } catch {
    /* 忽略 */
  }
}

/** 首屏按 hash 还原，认不出的段直接忽略、留在默认页 */
export function applyHash() {
  const [section, key] = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (section === 'workspace') {
    route.section = 'workspace'
    if (key) route.ws = key as WsKey
    return
  }
  if (section === 'center') {
    route.section = 'center'
    if (key) route.key = key as NavKey
  }
}
