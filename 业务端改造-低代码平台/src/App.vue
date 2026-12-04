<script setup lang="ts">
/**
 * 外壳 = 宿主外框（低代码平台顶栏）+ 统一管理中心外壳（侧栏 / 面包屑 / 待办浮层）。
 * 对应业务端 `layout/ToolHeader.vue` + `views/center/CenterShell.vue`，
 * 尺寸与状态口径照中台规范（顶栏 64 / 侧栏 268 / 一级目录三态 / 主题分段开关）。
 *
 * 宿主顶栏里除「统一管理中心」外的入口本交付件没有实现，点击给明确提示，
 * 不假装可用、也不静默无响应。
 */
import { computed, ref } from 'vue'
import { Badge, Icon, Menu, Popover, message } from '@jiaotongbang/ds-vue'
import type { MenuItem } from '@jiaotongbang/ds-vue'
import { HOST_MORE, HOST_SECTION_BY_TAB, HOST_TABS, NAV_GROUPS, ROUTE_META, WS_NAV_GROUP, WS_ROUTE_META } from './nav'
import type { NavKey, WsKey } from './nav'
import { applyHash, go, goWorkspace, route } from './store'
import { centerDb, inboxPending } from './data/mock'

import WorkAppsPage from './pages/WorkAppsPage.vue'
import ProductListPage from './pages/ProductListPage.vue'
import ProductEditorPage from './pages/ProductEditorPage.vue'
import TenantManagePage from './pages/TenantManagePage.vue'
import ProjectDeliveryPage from './pages/ProjectDeliveryPage.vue'
import SystemAccountPage from './pages/SystemAccountPage.vue'
import UnifiedInboxPage from './pages/UnifiedInboxPage.vue'
import ToolPlaceholderPage from './pages/ToolPlaceholderPage.vue'
import AppCatalogPage from './pages/AppCatalogPage.vue'

const PAGE_MAP = {
  work: WorkAppsPage,
  products: ProductListPage,
  'product-edit': ProductEditorPage,
  tenants: TenantManagePage,
  projects: ProjectDeliveryPage,
  inbox: UnifiedInboxPage,
  data: ToolPlaceholderPage,
  builder: ToolPlaceholderPage,
  account: SystemAccountPage,
} as const

const page = computed(() => PAGE_MAP[route.key])
const meta = computed(() => ROUTE_META[route.key])

/* 一级目录：本交付件已实现「统一管理中心」与「应用管理」两段，其余属宿主框架 */
const isCenter = computed(() => route.section === 'center')
/* 一级目录高亮：应用管理 / 应用设计是同一段（workspace）下的两条路由，高亮要分开 */
const activeHostKey = computed(() => {
  if (isCenter.value) return 'center'
  return route.ws === 'design' ? 'workspace-design' : 'workspace'
})
const wsMeta = computed(() => WS_ROUTE_META[route.ws])

const wsNavItems = computed<MenuItem[]>(() => [
  {
    key: WS_NAV_GROUP.id,
    label: WS_NAV_GROUP.title,
    icon: WS_NAV_GROUP.icon,
    children: WS_NAV_GROUP.items.map((it) => ({ key: it.key, label: it.label })),
  },
])
const wsOpenKeys = ref<string[]>([WS_NAV_GROUP.id])

function onWsNavSelect(key: string) {
  goWorkspace(key as WsKey)
}

/* 侧栏：业务端 CENTER_NAV_GROUPS 的 3 组（可折叠）。
   图标只给一级分组——规范里 Menu 的三种变体二级都不带图标，层级靠缩进与树引导线表达。 */
const navItems = computed<MenuItem[]>(() =>
  NAV_GROUPS.map((g) => ({
    key: g.id,
    label: g.title,
    icon: g.icon,
    children: g.items.map((it) => ({ key: it.key, label: it.label })),
  })),
)

const openKeys = ref<string[]>(NAV_GROUPS.map((g) => g.id))
const activeKey = computed(() => (route.key === 'product-edit' ? 'products' : route.key))

function onNavSelect(key: string) {
  const found = NAV_GROUPS.flatMap((g) => g.items).find((it) => it.key === key)
  if (found) go(found.key as NavKey)
}

/* 待办浮层：业务端取「产品审批前 3 条 + 租户申请前 2 条」，此处照抄条数与来源 */
const todoOpen = ref(false)
const todoCount = computed(() => inboxPending.length)
const quickTodos = computed(() =>
  [
    ...centerDb.approvals.slice(0, 3).map((a) => ({ id: a.id, title: `${a.productName} · ${a.version}`, sub: '产品发布审批' })),
    ...centerDb.tenantApplies.slice(0, 2).map((a) => ({ id: a.id, title: a.name, sub: `租户开通 · ${a.state}` })),
  ].slice(0, 4),
)

function goInbox() {
  todoOpen.value = false
  go('inbox')
}

/* 宿主顶栏：本交付件已实现「统一管理中心」与「应用管理」，其余点击给提示 */
const moreOpen = ref(false)

/* 首屏按地址栏 hash 还原（`#/workspace/catalog`），方便贴深链验收 */
applyHash()

function onHostTab(key: string) {
  const section = HOST_SECTION_BY_TAB[key]
  if (section === 'center') {
    go('work')
    return
  }
  if (section === 'workspace') {
    goWorkspace('catalog')
    return
  }
  /* 「应用设计」是 workspace 段的另一条路由（`#/workspace/design`），不是独立一级目录 */
  if (key === 'workspace-design') {
    goWorkspace('design')
    return
  }
  const label = HOST_TABS.find((t) => t.key === key)?.label ?? key
  message.info(`「${label}」属于低代码平台框架，本交付件只还原了统一管理中心、应用管理与应用设计`)
}

function hostStub(label: string) {
  message.info(`「${label}」为宿主框架能力，本交付件未实现`)
}

/* 主题：分段开关，直接切整站 data-theme，不改布局 */
const theme = ref<'light' | 'dark'>('light')
function setTheme(next: 'light' | 'dark') {
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
}

/* 用户菜单：点用户区弹下拉，选项都是宿主能力，给提示不假装可用 */
const userOpen = ref(false)
const USER_ITEMS = ['个人中心', '切换租户', '账号设置', '退出登录']
function onUserAction(label: string) {
  userOpen.value = false
  hostStub(label)
}
</script>

<template>
  <div class="ct-app">
    <!-- 宿主外框：低代码平台顶栏（品牌 + 一级目录 + 通知/主题/布局/用户） -->
    <header class="ct-hostbar">
      <span class="ct-hostbar-brand">
        <span class="ct-hostbar-logo" aria-hidden="true"><Icon name="layout-grid" :size="20" /></span>
        <span class="ct-hostbar-name">低代码平台</span>
      </span>

      <nav class="ct-hostbar-nav" aria-label="低代码平台一级目录">
        <button
          v-for="tab in HOST_TABS"
          :key="tab.key"
          type="button"
          class="ct-hostbar-tab"
          :class="{ 'is-active': tab.key === activeHostKey }"
          @click="onHostTab(tab.key)"
        >
          {{ tab.label }}
        </button>
        <Popover v-model="moreOpen" title="更多入口" placement="bottom" align="start">
          <button type="button" class="ct-hostbar-tab" @click="moreOpen = !moreOpen">更多</button>
          <template #content>
            <div class="ct-usermenu">
              <button
                v-for="m in HOST_MORE"
                :key="m.key"
                type="button"
                class="ct-usermenu-item"
                @click="hostStub(m.label)"
              >
                {{ m.label }}
              </button>
            </div>
          </template>
        </Popover>
      </nav>

      <span class="ct-hostbar-side">
        <button type="button" class="ct-hostbar-action" @click="hostStub('通知')">通知</button>
        <button type="button" class="ct-hostbar-action" @click="hostStub('布局')">布局</button>

        <span class="ct-theme-switch" role="group" aria-label="主题切换">
          <button
            type="button"
            class="ct-theme-item"
            :class="{ 'is-active': theme === 'light' }"
            @click="setTheme('light')"
          >
            <Icon name="sun" :size="14" />
            亮色
          </button>
          <button
            type="button"
            class="ct-theme-item"
            :class="{ 'is-active': theme === 'dark' }"
            @click="setTheme('dark')"
          >
            <Icon name="moon" :size="14" />
            暗色
          </button>
        </span>

        <Popover v-model="userOpen" title="账号" placement="bottom" align="start">
          <button type="button" class="ct-hostbar-user" @click="userOpen = !userOpen">
            <Icon name="user" :size="16" />
            租户二管理员
          </button>
          <template #content>
            <div class="ct-usermenu">
              <button
                v-for="item in USER_ITEMS"
                :key="item"
                type="button"
                class="ct-usermenu-item"
                @click="onUserAction(item)"
              >
                {{ item }}
              </button>
            </div>
          </template>
        </Popover>
      </span>
    </header>

    <div class="ct-body">
      <!-- 统一管理中心外壳 -->
      <aside v-if="isCenter" class="ct-aside" aria-label="统一管理中心导航">
        <button type="button" class="ct-brand" @click="go('work')">
          <span class="ct-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="ct-brand-text">
            统一管理中心
            <small>一底座运营入口</small>
          </span>
        </button>

        <div class="ct-nav">
          <Menu
            v-model:openKeys="openKeys"
            :items="navItems"
            :active-key="activeKey"
            variant="tree"
            aria-label="统一管理中心导航"
            @select="onNavSelect"
          />
        </div>
      </aside>

      <!-- 应用管理外壳（原型 /workspace 的左侧工作空间导航） -->
      <aside v-else class="ct-aside" aria-label="应用管理导航">
        <button type="button" class="ct-ws-switch" @click="message.info('切换工作空间属宿主能力，本交付件未实现')">
          <span class="ct-ws-switch-mark" aria-hidden="true">产</span>
          <span class="ct-brand-text">
            产研工作空间
            <small>企业应用交付</small>
          </span>
          <Icon name="chevronDown" :size="14" />
        </button>

        <div class="ct-nav">
          <Menu
            v-model:openKeys="wsOpenKeys"
            :items="wsNavItems"
            :active-key="route.ws"
            variant="tree"
            aria-label="应用管理导航"
            @select="onWsNavSelect"
          />
        </div>

        <div class="ct-ws-aside-foot">
          <span>所有应用 · 统一管理</span>
          <button type="button" class="ct-hostbar-action" @click="message.info('使用帮助属宿主能力，本交付件未实现')">
            <Icon name="help" :size="14" />
            使用帮助
          </button>
        </div>
      </aside>

      <div class="ct-main">
        <div class="ct-main-head">
          <nav class="ct-crumb" aria-label="面包屑">
            <template v-if="isCenter && meta.group">
              <span>{{ meta.group }}</span>
              <span>/</span>
            </template>
            <template v-else-if="!isCenter">
              <span>{{ wsMeta.group }}</span>
              <span>/</span>
            </template>
            <b>{{ isCenter ? meta.label : wsMeta.label }}</b>
          </nav>

          <Popover v-if="isCenter" v-model="todoOpen" title="统一待办" placement="bottom" align="start">
            <button type="button" class="ct-crumb" @click="todoOpen = !todoOpen">
              <Badge :count="todoCount" tone="danger">待办</Badge>
            </button>
            <template #content>
              <div class="ct-todo">
                <h3>统一待办</h3>
                <button v-for="item in quickTodos" :key="item.id" type="button" class="ct-todo-item" @click="goInbox">
                  <strong>{{ item.title }}</strong>
                  <small>{{ item.sub }}</small>
                </button>
                <button v-if="!quickTodos.length" type="button" class="ct-todo-item" @click="goInbox">
                  <small>暂无待处理事项</small>
                </button>
                <button type="button" class="ct-hostbar-action" @click="goInbox">查看全部待办</button>
              </div>
            </template>
          </Popover>
        </div>

        <div class="ct-main-body">
          <AppCatalogPage v-if="!isCenter" />
          <component :is="page" v-else />
        </div>
      </div>
    </div>
  </div>
</template>
