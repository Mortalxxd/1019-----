<script setup lang="ts">
/**
 * 05-应用配置 · 门户管理。对应原型 `资源/workspace-panels.js` 的 `window.PortalPanel`：
 * 基本设置 + 菜单编排 + 按身份的门户预览；保存后写回应用草稿。
 */
import { computed, ref } from 'vue'
import { Button, Checkbox, Empty, Icon, IconPicker, Input, Select, Tag, message } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import { STUDIO_PAGES } from '../data/pageDesignData'
import type { StudioPage } from '../data/pageDesignData'
import {
  PORTAL_DIRECTORY_ICON,
  PORTAL_ICONS,
  PORTAL_LAYOUTS,
  PORTAL_PAGE_ICON,
  SETTINGS_ROLES,
  clonePortal,
  portalSeed,
} from '../data/portalSettingsData'
import type { Portal, PortalLayout, PortalMenuItem } from '../data/portalSettingsData'

defineProps<{ app: ProtoApp }>()

const emit = defineEmits<{ dirty: []; saved: [] }>()

const pages = STUDIO_PAGES

const previewUsers = [
  { id: 'u-hrbp', name: '周敏', roles: ['role-hrbp'] },
  { id: 'u-manager', name: '陈立', roles: ['role-manager'] },
  { id: 'u-admin', name: '林悦', roles: ['app-admin'] },
]

const previewTenants = [
  { id: 'tenant-a', name: '示范运输集团' },
  { id: 'tenant-b', name: 'G 县客货运' },
]

const draft = ref<Portal>(portalSeed({ onboarding: pages[0]?.id ?? '', departure: pages[1]?.id ?? '' }))
const baseline = clonePortal(draft.value)
const selected = ref('')
const previewOpen = ref(false)
const previewUser = ref('u-hrbp')
const previewTenant = ref('tenant-a')
const previewDevice = ref<'pc' | 'mobile'>('pc')
const previewPageId = ref(draft.value.homePageId)
const error = ref('')

const layoutOptions = PORTAL_LAYOUTS.map((row) => ({ label: row.label, value: row.key }))
const homeOptions = computed(() => [
  { label: '请选择首页', value: '' },
  ...pages.map((page) => ({ label: page.name, value: page.id })),
])

const item = computed(() => draft.value.menu.find((entry) => entry.id === selected.value))
const directories = computed(() => draft.value.menu.filter((entry) => entry.kind === 'directory'))

const operatorReach = computed(() => {
  const user = previewUsers.find((entry) => entry.id === 'u-admin') ?? previewUsers[0]
  // 应用管理员始终可进入应用，门户角色范围只约束业务人员
  const isAdmin = user.roles.includes('app-admin')
  const hit = isAdmin || draft.value.roles.length === 0 || draft.value.roles.some((role) => user.roles.includes(role))
  return { name: user.name, hit, roleCount: user.roles.length }
})

const previewPages = computed(() => {
  const roles = previewUsers.find((user) => user.id === previewUser.value)?.roles ?? []
  return menuInScope(draft.value, pages, roles)
})
const previewPage = computed(() => pages.find((page) => page.id === previewPageId.value))

function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}

function patch(next: Partial<Portal>) {
  draft.value = { ...draft.value, ...next }
  emit('dirty')
}

function patchMenu(id: string, next: Partial<PortalMenuItem>) {
  patch({ menu: draft.value.menu.map((row) => (row.id === id ? { ...row, ...next } : row)) })
}

function toggleRole(id: string, checked: boolean) {
  patch({
    roles: checked ? [...draft.value.roles, id] : draft.value.roles.filter((role) => role !== id),
  })
}

function toggleItemRole(id: string, roleId: string, checked: boolean) {
  const entry = draft.value.menu.find((row) => row.id === id)
  if (!entry) return
  patchMenu(id, {
    roles: checked ? [...entry.roles, roleId] : entry.roles.filter((role) => role !== roleId),
  })
}

function add(page: StudioPage | null) {
  const next: PortalMenuItem = page
    ? {
        id: `menu-${Date.now().toString(36)}`,
        label: page.name,
        kind: 'page',
        pageId: page.id,
        parentId: '',
        icon: PORTAL_PAGE_ICON,
        roles: [],
      }
    : {
        id: `dir-${Date.now().toString(36)}`,
        label: '新建目录',
        kind: 'directory',
        pageId: '',
        parentId: '',
        icon: PORTAL_DIRECTORY_ICON,
        roles: [],
      }
  patch({ menu: [...draft.value.menu, next] })
  selected.value = next.id
}

function move(entry: PortalMenuItem, delta: number) {
  const index = draft.value.menu.findIndex((row) => row.id === entry.id)
  const target = index + delta
  if (target < 0 || target >= draft.value.menu.length) return
  const list = [...draft.value.menu]
  const [moved] = list.splice(index, 1)
  list.splice(target, 0, moved)
  patch({ menu: list })
}

function drop(entry: PortalMenuItem) {
  if (!selected.value || selected.value === entry.id) return
  const source = draft.value.menu.find((row) => row.id === selected.value)
  if (!source) return
  patchMenu(selected.value, { parentId: entry.kind === 'directory' ? entry.id : '' })
}

function pickMenu(id: string) {
  selected.value = id
}

function onMenuKeydown(event: KeyboardEvent, id: string) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    selected.value = id
  }
}

function restore() {
  draft.value = clonePortal(baseline)
  emit('dirty')
}

function save() {
  error.value = ''
  if (!draft.value.name.trim()) {
    error.value = '请填写门户名称。'
    return
  }
  if (!draft.value.homePageId) {
    error.value = '请选择应用首页。'
    return
  }
  if (draft.value.roles.length && !operatorReach.value.hit) {
    message.warning('当前账号不在所选可访问角色内，保存后自己将无法进入应用。')
  }
  emit('saved')
  message.success(`门户「${draft.value.name}」已保存到应用草稿。`)
}

function pageKindLabel(page: StudioPage) {
  return page.type === 'form' ? '表单页面' : page.type === 'workflow' ? '流程页面' : '大屏页面'
}

/** 预览导航：只保留当前身份可见、且页面存在的菜单项 */
function menuInScope(portal: Portal, all: StudioPage[], userRoles: string[]): PortalMenuItem[] {
  return portal.menu
    .filter((entry) => {
      if (entry.kind !== 'page' || !all.some((page) => page.id === entry.pageId)) return false
      const scope = entry.roles.length ? entry.roles : portal.roles
      return scope.length === 0 || scope.some((role) => userRoles.includes(role))
    })
    .sort((left, right) => Number(Boolean(left.parentId)) - Number(Boolean(right.parentId)))
}
</script>

<template>
  <section class="ct-portal">
    <header class="ct-portal-head">
      <div>
        <h2>门户管理</h2>
        <p>设置用户进入应用后的首页、菜单与角色范围</p>
      </div>
      <div class="ct-portal-actions">
        <Button variant="tertiary" @click="previewOpen = !previewOpen">
          {{ previewOpen ? '收起预览' : '预览门户' }}
        </Button>
        <Button variant="primary" @click="save">保存门户</Button>
      </div>
    </header>

    <p v-if="error" class="ct-error">{{ error }}</p>

    <div class="ct-portal-grid">
      <div class="ct-portal-card">
        <h3>基本设置</h3>
        <label class="ct-field">
          <span class="ct-field-label">门户名称</span>
          <Input :model-value="draft.name" @update:model-value="(next: string) => patch({ name: next })" />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">布局</span>
          <Select
            aria-label="布局"
            :options="layoutOptions"
            :model-value="draft.layout"
            @update:model-value="(next) => patch({ layout: text(next) as PortalLayout })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">应用首页</span>
          <Select
            aria-label="应用首页"
            :options="homeOptions"
            :model-value="draft.homePageId"
            @update:model-value="(next) => {
              patch({ homePageId: text(next) })
              previewPageId = text(next)
            }"
          />
        </label>
        <label class="ct-check-line">
          <Checkbox
            label="显示菜单图标"
            :model-value="draft.showIcons"
            @update:model-value="(next: boolean) => patch({ showIcons: next })"
          />
        </label>
        <div class="ct-field">
          <span class="ct-field-label">可访问角色</span>
          <div class="ct-check-row">
            <Checkbox
              v-for="role in SETTINGS_ROLES"
              :key="role.id"
              :label="role.name"
              :model-value="draft.roles.includes(role.id)"
              @update:model-value="(next: boolean) => toggleRole(role.id, next)"
            />
          </div>
        </div>
        <p v-if="draft.roles.length > 0 && !operatorReach.hit" class="ct-error">
          当前账号「{{ operatorReach.name }}」不在所选可访问角色内（该账号在本应用的角色数：{{ operatorReach.roleCount }}），保存后自己将无法进入应用。可先用右侧预览切换账号确认。
        </p>
        <p v-if="draft.roles.length > 0 && operatorReach.hit" class="ct-hint">
          当前账号「{{ operatorReach.name }}」可访问本次门户。
        </p>
        <label class="ct-check-line">
          <Checkbox
            label="开启学员入口（受邀人员免登录填写）"
            :model-value="draft.learnerAccess.enabled"
            @update:model-value="(next: boolean) => patch({ learnerAccess: { ...draft.learnerAccess, enabled: next } })"
          />
        </label>

        <h3>应用页面</h3>
        <div class="ct-portal-pages">
          <Button v-for="page in pages" :key="page.id" variant="tertiary" size="small" @click="add(page)">
            <Icon name="plus" :size="13" /> {{ page.name }}
          </Button>
          <Button variant="tertiary" size="small" @click="add(null)">添加目录</Button>
        </div>
      </div>

      <div class="ct-portal-card">
        <h3>
          菜单编排 <small class="ct-muted">拖拽排序或将页面移入目录</small>
        </h3>
        <p v-if="draft.layout === 'direct'" class="ct-hint">用户直接打开首页；管理员仍从「管理端」查看获权记录与流程。</p>
        <div class="ct-portal-menu">
          <div
            v-for="entry in draft.menu"
            :key="entry.id"
            role="button"
            tabindex="0"
            draggable="true"
            class="ct-portal-menu-item"
            :class="{ 'is-selected': selected === entry.id, 'is-child': Boolean(entry.parentId) }"
            @click="pickMenu(entry.id)"
            @keydown="onMenuKeydown($event, entry.id)"
            @dragstart="selected = entry.id"
            @dragover.prevent
            @drop.prevent="drop(entry)"
          >
            <span class="ct-portal-grip" aria-hidden="true">⠿</span>
            <Icon v-if="draft.showIcons" :name="entry.icon" />
            <strong>{{ entry.label }}</strong>
            <span class="ct-muted">{{ entry.kind === 'directory' ? '目录' : '页面' }}</span>
            <span class="ct-portal-menu-actions">
              <Button variant="text" size="small" aria-label="上移" @click.stop="move(entry, -1)">
                <Icon name="arrow-up" :size="14" />
              </Button>
              <Button variant="text" size="small" aria-label="下移" @click.stop="move(entry, 1)">
                <Icon name="arrow-down" :size="14" />
              </Button>
              <Button
                variant="text"
                size="small"
                tone="danger"
                aria-label="移除菜单"
                @click.stop="patch({ menu: draft.menu.filter((row) => row.id !== entry.id) })"
              >
                <Icon name="x" :size="14" :stroke-width="2.4" />
              </Button>
            </span>
          </div>
        </div>

        <div v-if="item" class="ct-portal-item-editor">
          <label class="ct-field">
            <span class="ct-field-label">菜单名称</span>
            <Input :model-value="item.label" @update:model-value="(next: string) => patchMenu(item!.id, { label: next })" />
          </label>
          <label v-if="item.kind === 'page'" class="ct-field">
            <span class="ct-field-label">所属目录</span>
            <Select
              aria-label="所属目录"
              :options="[
                { label: '一级菜单', value: '' },
                ...directories.filter((row) => !row.parentId && row.id !== item!.id).map((row) => ({ label: row.label, value: row.id })),
              ]"
              :model-value="item.parentId"
              @update:model-value="(next) => patchMenu(item!.id, { parentId: text(next) })"
            />
          </label>
          <label v-if="draft.showIcons" class="ct-field">
            <span class="ct-field-label">图标</span>
            <IconPicker
              aria-label="图标"
              :options="PORTAL_ICONS"
              :model-value="item.icon"
              @update:model-value="(next: string) => patchMenu(item!.id, { icon: next })"
            />
          </label>
          <div class="ct-field">
            <span class="ct-field-label">
              菜单可见角色 <small class="ct-muted">未单独选择时继承门户范围</small>
            </span>
            <div class="ct-check-row">
              <Checkbox
                v-for="role in SETTINGS_ROLES"
                :key="role.id"
                :label="role.name"
                :model-value="item.roles.includes(role.id)"
                @update:model-value="(next: boolean) => toggleItemRole(item!.id, role.id, next)"
              />
            </div>
          </div>
          <Button v-if="baseline.menu.length > 0" variant="text" size="small" @click="restore">恢复为上次保存</Button>
        </div>
        <p v-else class="ct-hint">选择左侧任一菜单项后可编辑名称、所属目录、图标与可见角色。</p>
        <p class="ct-hint">菜单可见不等于数据授权；页面访问仍检查提交或查看状态。</p>
      </div>
    </div>

    <div v-if="previewOpen" class="ct-portal-card">
      <div class="ct-portal-head">
        <div>
          <h3>门户预览</h3>
          <p class="ct-hint">按当前草稿检查首页与菜单；预览不会提交业务数据。</p>
        </div>
        <div class="ct-portal-actions">
          <label class="ct-field">
            <span class="ct-field-label">企业</span>
            <Select
              aria-label="预览企业"
              :options="previewTenants.map((row) => ({ label: row.name, value: row.id }))"
              :model-value="previewTenant"
              @update:model-value="(next) => (previewTenant = text(next))"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">预览身份与角色</span>
            <Select
              aria-label="预览身份与角色"
              :options="previewUsers.map((row) => ({
                label: `${row.name} · ${row.roles
                  .map((id) => SETTINGS_ROLES.find((role) => role.id === id)?.name ?? id)
                  .join(' / ')}`,
                value: row.id,
              }))"
              :model-value="previewUser"
              @update:model-value="(next) => (previewUser = text(next))"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">设备</span>
            <Select
              aria-label="预览设备"
              :options="[
                { label: '电脑', value: 'pc' },
                { label: '手机', value: 'mobile' },
              ]"
              :model-value="previewDevice"
              @update:model-value="(next) => (previewDevice = text(next) as 'pc' | 'mobile')"
            />
          </label>
        </div>
      </div>

      <div class="ct-portal-frame" :class="`is-${previewDevice}`">
        <div class="ct-portal-brand">{{ draft.name || '未命名门户' }}</div>
        <nav
          v-if="draft.layout !== 'direct'"
          class="ct-portal-nav"
          :class="`is-${draft.layout}`"
          aria-label="门户预览导航"
        >
          <template v-if="previewPages.length">
            <Button
              v-for="entry in previewPages"
              :key="entry.id"
              variant="text"
              class="ct-portal-nav-item"
              :class="{ 'is-active': entry.pageId === previewPageId }"
              @click="previewPageId = entry.pageId"
            >
              <Icon v-if="draft.showIcons" :name="entry.icon" />
              {{ entry.label }}
            </Button>
          </template>
          <p v-else class="ct-hint">当前身份在此门户下没有可见菜单。</p>
        </nav>
        <div class="ct-portal-frame-body">
          <article v-if="previewPage" class="ct-portal-preview-page">
            <Tag tone="blue">{{ pageKindLabel(previewPage) }}</Tag>
            <h2>{{ previewPage.name }}</h2>
            <p class="ct-hint">页面内容在「页面管理」中预览和测试。</p>
          </article>
          <div v-else class="ct-portal-empty">
            <Empty
              title="门户预览不可用"
              :description="
                draft.layout === 'direct'
                  ? '直接进入首页需要先选择应用首页。'
                  : '当前身份在此门户下没有可见页面，请检查可访问角色与菜单可见角色。'
              "
            />
          </div>
        </div>
      </div>
      <p class="ct-hint">
        预览企业：{{ previewTenants.find((row) => row.id === previewTenant)?.name ?? '—' }}；菜单与权限按所选身份计算。
      </p>
    </div>

    <p class="ct-hint">
      <Icon name="info" :size="14" /> 门户保存后进入应用草稿，发布后在对应企业的正式版本生效。
    </p>
  </section>
</template>

<style scoped>
.ct-portal {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-height: 0;
  padding: var(--space-4) var(--space-6);
  overflow: auto;
  background: var(--color-bg-white);
}

.ct-portal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-portal-head h2 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
}

.ct-portal-head p {
  margin: var(--space-1) 0 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-portal-actions {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-portal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: var(--space-4);
}

.ct-portal-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
}

.ct-portal-card h3 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-check-line {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-check-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-muted {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-portal-pages {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-portal-menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-portal-menu-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  background: var(--color-bg-white);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  cursor: grab;
}

.ct-portal-menu-item.is-child {
  margin-left: var(--space-6);
}

.ct-portal-menu-item:hover {
  background: var(--color-fill-1);
}

.ct-portal-menu-item.is-selected {
  border-color: var(--color-primary-border);
  background: var(--color-primary-bg-subtle);
}

.ct-portal-menu-item:focus-visible {
  outline: 2px solid var(--color-primary-border-hover);
  outline-offset: 1px;
}

.ct-portal-grip {
  color: var(--color-text-4);
}

.ct-portal-menu-actions {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-left: auto;
}

.ct-portal-item-editor {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-1);
}

.ct-portal-item-editor > button {
  align-self: flex-start;
}

.ct-portal-frame {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-height: 240px;
  padding: var(--space-3);
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
}

.ct-portal-frame.is-mobile {
  max-width: 360px;
}

.ct-portal-brand {
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-portal-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  padding: var(--space-1) 0;
  border-bottom: 1px solid var(--color-border-1);
}

.ct-portal-nav.is-side {
  flex-direction: column;
  align-items: flex-start;
  border-bottom: 0;
}

.ct-portal-nav-item {
  color: var(--color-text-2);
}

.ct-portal-nav-item.is-active {
  color: var(--color-primary-text);
  background: var(--color-primary-bg-subtle);
}

.ct-portal-frame-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: var(--space-3);
  background: var(--color-bg-white);
  border-radius: var(--radius-md);
}

.ct-portal-preview-page h2 {
  margin: var(--space-2) 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
}

.ct-portal-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
}
</style>
