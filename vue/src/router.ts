import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { NAV_FLAT } from './data/nav'
import { READY_PAGES } from './pages/registry'
import UnavailablePage from './pages/UnavailablePage.vue'
import RouteListPage from './examples/RouteListPage.vue'

/**
 * 路由：目录里的每一项都有一条路由（信息架构与 React 站一致），
 * 已接入的指向真实页面，其余落到「未接入」页。
 */
const pageRoutes: RouteRecordRaw[] = NAV_FLAT.filter((item) => item.path !== '/').map((item) => ({
  path: item.path,
  name: item.path,
  component: READY_PAGES[item.path] ?? UnavailablePage,
  meta: { title: `${item.label} ${item.en}`, group: item.group, section: item.section },
}))

/** 业务示例页：不进左侧目录（目录由规范站结构生成），用深链直接访问 */
const exampleRoutes: RouteRecordRaw[] = [
  {
    path: '/examples/route-list',
    name: 'example-route-list',
    component: RouteListPage,
    meta: { title: '线路管理 示例' },
  },
]

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: READY_PAGES['/'] },
  ...pageRoutes,
  ...exampleRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  const title = (to.meta.title as string | undefined) ?? '交通帮中台规范 · Vue 版'
  document.title = `${title} · 交通帮中台规范 Vue 版`
  // 滚动容器是内容区本身，顶部导航与左侧目录不参与滚动
  document.querySelector('.main')?.scrollTo({ top: 0 })
})

export default router