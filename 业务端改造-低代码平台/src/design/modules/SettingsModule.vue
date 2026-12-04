<script setup lang="ts">
/**
 * 应用设置模块（对应外壳 `tab === 'settings'`，原型 `资源/portal-settings.js` 的 SettingsPanel）。
 *
 * 左侧竖向分区（基本信息 / 国际化 / 组件 / 组织与人员 / 角色 / 数据字典 / 权限），
 * 右侧是分区内容。组织与人员、权限两个大分区拆成独立 SFC。
 * 这里的分区切换是「整页左侧导航」，不是弹窗页签，所以按分区渲染即可；
 * 所有可编辑数据都挂在 `settings` 上，切分区不会丢草稿。
 */
import { computed, ref } from 'vue'
import {
  Button,
  Checkbox,
  DataTable,
  Empty,
  Icon,
  Input,
  Modal,
  Select,
  Switch,
  Tabs,
  Tag,
  Textarea,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import {
  SETTINGS_TABS,
  cloneSettings,
  settingsSeed,
  type AppComponent,
  type AppDictionary,
  type AppRole,
  type AppSettings,
  type DictionaryItem,
} from '../data/portalSettingsData'
import { STUDIO_PAGES } from '../data/pageDesignData'
import SettingsOrg from './SettingsOrg.vue'
import SettingsPermission from './SettingsPermission.vue'

type Section = (typeof SETTINGS_TABS)[number]['id']

const emit = defineEmits<{ dirty: []; saved: [] }>()

const settings = ref<AppSettings>(settingsSeed())
const section = ref<Section>('basic')
const selectedDictionary = ref('dict-1')

const roleOpen = ref(false)
const roleTarget = ref<AppRole | null>(null)
const dictOpen = ref(false)
const dictTarget = ref<AppDictionary | null>(null)
const usageOpen = ref(false)
const usageRole = ref<AppRole | null>(null)
const usageRefs = ref<string[]>([])
const componentTarget = ref<AppComponent | null>(null)
const error = ref('')

const roleForm = ref({ name: '', description: '', kind: '业务角色' })
const dictForm = ref({ name: '', code: '', items: [] as DictionaryItem[] })
const logoInput = ref<HTMLInputElement | null>(null)

const tabs = SETTINGS_TABS.map((item) => ({ key: item.id, label: item.name }))

/** Select 的 update:modelValue 是 `string | string[]`（多选时是数组），这里统一取单值 */
const asText = (value: string | string[]) => (Array.isArray(value) ? (value[0] ?? '') : value)

const currentDictionary = computed(
  () => settings.value.dictionaries.find((item) => item.id === selectedDictionary.value) ?? settings.value.dictionaries[0],
)

function pickSection(key: string) {
  const hit = SETTINGS_TABS.find((item) => item.id === key)
  if (hit) section.value = hit.id
}

function patch(next: Partial<AppSettings>, silent = false) {
  settings.value = { ...settings.value, ...next }
  if (!silent) emit('dirty')
}

function saveNotice(text: string) {
  emit('saved')
  message.success(text)
}

/* ---------------------------------------------------------------- 基本信息 */

function patchBasic(next: Partial<AppSettings['basic']>) {
  patch({ basic: { ...settings.value.basic, ...next } })
}

function uploadLogo(file: File | null) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    patchBasic({ logo: String(reader.result) })
    message.success('应用 Logo 已更新，保存后生效。')
  }
  reader.readAsDataURL(file)
}

const logoSrc = computed(() => settings.value.basic.logo)

const switchLines = [
  { key: 'breadcrumbs' as const, label: '面包屑导航', hint: '显示当前业务页面所在层级' },
  { key: 'logging' as const, label: '应用日志', hint: '记录应用运行与操作事件' },
  { key: 'analytics' as const, label: '访问分析', hint: '启用应用访问埋点' },
]

function patchSwitch(key: 'breadcrumbs' | 'logging' | 'analytics', next: boolean) {
  const basic = { ...settings.value.basic }
  basic[key] = next
  patch({ basic })
}

const openTargetOptions = [
  { label: '新窗口', value: 'new' },
  { label: '当前窗口', value: 'current' },
]

/* ---------------------------------------------------------------- 国际化 */

const localeRows = computed(() =>
  settings.value.locales.map((item, index) => ({ ...item, rowKey: `locale-${index}` })),
)

const localeColumns: DataColumn[] = [
  { key: 'key', title: '文案标识', width: 240 },
  { key: 'zh', title: '简体中文' },
  { key: 'en', title: 'English' },
  { key: 'op', title: '', width: 80 },
]

function patchLocale(index: number, field: 'key' | 'zh' | 'en', value: string) {
  patch({
    locales: settings.value.locales.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
  })
}

function addLocale() {
  patch({ locales: [...settings.value.locales, { key: '', zh: '', en: '' }] })
}

function removeLocale(index: number) {
  patch({ locales: settings.value.locales.filter((_, i) => i !== index) })
}

/* ---------------------------------------------------------------- 组件 */

function toggleComponent(component: AppComponent) {
  patch({
    components: settings.value.components.map((item) =>
      item.id === component.id ? { ...item, enabled: !item.enabled } : item,
    ),
  })
}

/* ---------------------------------------------------------------- 角色 */

function openRole(role: AppRole | null) {
  error.value = ''
  roleTarget.value = role
  roleForm.value = {
    name: role?.name ?? '',
    description: role?.description ?? '',
    kind: role?.kind ?? '业务角色',
  }
  roleOpen.value = true
}

function saveRole() {
  error.value = ''
  if (!roleForm.value.name.trim()) {
    error.value = '请填写角色名称。'
    return
  }
  const target = roleTarget.value
  const next = target
    ? settings.value.roles.map((role) =>
        role.id === target.id
          ? { ...role, name: roleForm.value.name, description: roleForm.value.description, kind: roleForm.value.kind }
          : role,
      )
    : [
        ...settings.value.roles,
        {
          id: `role-${Date.now().toString(36)}`,
          name: roleForm.value.name,
          description: roleForm.value.description,
          kind: roleForm.value.kind,
        },
      ]
  roleOpen.value = false
  patch({ roles: next })
  message.success('角色已保存到应用草稿。')
}

/** 原型「使用情况 / 删除」都先看用情况：这里只统计当前草稿引用，不真的移除角色 */
function openRoleUsage(role: AppRole) {
  usageRole.value = role
  usageRefs.value = role.id === 'role-hrbp' ? ['入职流程 / HRBP 核验节点'] : []
  usageOpen.value = true
}

const roleColumns: DataColumn[] = [
  { key: 'name', title: '角色名称' },
  { key: 'kind', title: '类型', width: 120 },
  { key: 'description', title: '角色说明', ellipsis: false },
  { key: 'actions', title: '操作', width: 250, ellipsis: false },
]

const roleKindOptions = [
  { label: '业务角色', value: '业务角色' },
  { label: '管理角色', value: '管理角色' },
]

/* ---------------------------------------------------------------- 数据字典 */

function openDictionary(dictionary: AppDictionary | null) {
  error.value = ''
  dictTarget.value = dictionary
  dictForm.value = {
    name: dictionary?.name ?? '',
    code: dictionary?.code ?? `dict_${Date.now().toString(36)}`,
    items: dictionary ? dictionary.items.map((item) => ({ ...item })) : [],
  }
  dictOpen.value = true
}

function saveDictionary() {
  error.value = ''
  if (!dictForm.value.name.trim()) {
    error.value = '请填写字典名称。'
    return
  }
  const target = dictTarget.value
  const next = target
    ? settings.value.dictionaries.map((item) =>
        item.id === target.id ? { ...item, name: dictForm.value.name, items: dictForm.value.items } : item,
      )
    : [
        ...settings.value.dictionaries,
        {
          id: `dict-${Date.now().toString(36)}`,
          name: dictForm.value.name,
          code: dictForm.value.code,
          items: dictForm.value.items,
        },
      ]
  dictOpen.value = false
  patch({ dictionaries: next })
  message.success('数据字典已保存到应用草稿。')
}

const dictItemRows = computed(() =>
  dictForm.value.items.map((item, index) => ({ ...item, rowKey: `dict-item-${index}` })),
)

const dictItemColumns: DataColumn[] = [
  { key: 'label', title: '显示名称' },
  { key: 'value', title: '字典值', width: 140 },
  { key: 'enabled', title: '启用', width: 80, kind: 'check', ellipsis: false },
  { key: 'op', title: '', width: 80 },
]

function patchDictItem(index: number, patchValue: Partial<DictionaryItem>) {
  dictForm.value = {
    ...dictForm.value,
    items: dictForm.value.items.map((item, i) => (i === index ? { ...item, ...patchValue } : item)),
  }
}

function addDictItem() {
  dictForm.value = {
    ...dictForm.value,
    items: [
      ...dictForm.value.items,
      {
        id: `item-${Date.now().toString(36)}`,
        label: '',
        value: `value_${dictForm.value.items.length + 1}`,
        enabled: true,
      },
    ],
  }
}

function removeDictItem(index: number) {
  dictForm.value = { ...dictForm.value, items: dictForm.value.items.filter((_, i) => i !== index) }
}

const dictionaryItemColumns: DataColumn[] = [
  { key: 'label', title: '显示名称' },
  { key: 'value', title: '字典值' },
  { key: 'enabled', title: '状态', width: 100 },
]

/* ---------------------------------------------------------------- 组织与权限 */

const permissionPages = STUDIO_PAGES.filter((page) => page.type !== 'system').map((page) => ({
  id: page.id,
  name: page.name,
  type: page.type,
}))

const permissionRoles = computed(() => settings.value.roles.map((role) => ({ id: role.id, name: role.name })))

function resetDraft() {
  settings.value = cloneSettings(settingsSeed())
  emit('dirty')
  message.info('已恢复为默认草稿。')
}
</script>

<template>
  <section class="ct-settings">
    <aside class="ct-settings-nav" aria-label="设置分区">
      <Tabs vertical aria-label="设置分区" :items="tabs" :model-value="section" @update:model-value="pickSection" />
    </aside>

    <main class="ct-settings-main">
      <!-- ---------------------------------------------------- 基本信息 -->
      <template v-if="section === 'basic'">
        <header class="ct-portal-head">
          <div>
            <h2>基本信息</h2>
            <p>设置应用身份与默认打开方式</p>
          </div>
          <Button variant="primary" @click="saveNotice('基本信息已保存到应用草稿。')">保存</Button>
        </header>
        <div class="ct-portal-card">
          <label class="ct-field">
            <span class="ct-field-label" :class="{ 'is-required': true }">应用名称</span>
            <Input
              :max-length="60"
              :model-value="settings.basic.name"
              @update:model-value="(next: string) => patchBasic({ name: next })"
            />
          </label>
          <div class="ct-field">
            <span class="ct-field-label">应用 Logo</span>
            <div class="ct-logo-row">
              <span class="ct-logo">
                <img v-if="logoSrc" :src="logoSrc" alt="应用 Logo" />
                <template v-else>应</template>
              </span>
              <Button variant="tertiary" size="small" @click="logoInput?.click()">上传图片</Button>
              <input
                ref="logoInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="上传应用 Logo"
                hidden
                @change="(event: Event) => uploadLogo((event.target as HTMLInputElement).files?.[0] ?? null)"
              />
              <Button v-if="logoSrc" variant="text" size="small" tone="danger" @click="patchBasic({ logo: '' })">
                移除
              </Button>
            </div>
          </div>
          <label class="ct-field">
            <span class="ct-field-label">应用描述</span>
            <Textarea
              :rows="3"
              :max-length="300"
              aria-label="应用描述"
              :model-value="settings.basic.description"
              @update:model-value="(next: string) => patchBasic({ description: next })"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">应用打开在</span>
            <Select
              aria-label="应用打开在"
              :options="openTargetOptions"
              :model-value="settings.basic.target"
              @update:model-value="(next: string | string[]) => patchBasic({ target: asText(next) === 'current' ? 'current' : 'new' })"
            />
          </label>

          <div v-for="row in switchLines" :key="row.key" class="ct-switch-line">
            <div>
              {{ row.label }}
              <small>{{ row.hint }}</small>
            </div>
            <Switch
              :label="row.label"
              size="sm"
              :model-value="settings.basic[row.key]"
              @update:model-value="(next: boolean) => patchSwitch(row.key, next)"
            />
          </div>
        </div>
      </template>

      <!-- ------------------------------------------------------ 国际化 -->
      <template v-else-if="section === 'international'">
        <header class="ct-portal-head">
          <div>
            <h2>国际化</h2>
            <p>同一个文案标识供页面与组件引用</p>
          </div>
          <div class="ct-card-actions">
            <Button variant="tertiary" @click="addLocale">添加文案</Button>
            <Button variant="primary" @click="saveNotice('文案已保存到应用草稿。')">保存文案</Button>
          </div>
        </header>
        <DataTable
          :columns="localeColumns"
          :rows="localeRows as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.rowKey)"
          :page-size="20"
          :sticky-first="false"
        >
          <template #cell-key="{ row, index }">
            <Input
              :aria-label="`文案标识${index + 1}`"
              :model-value="String(row.key ?? '')"
              @update:model-value="(next: string) => patchLocale(index, 'key', next)"
            />
          </template>
          <template #cell-zh="{ row, index }">
            <Input
              :aria-label="`简体中文${index + 1}`"
              :model-value="String(row.zh ?? '')"
              @update:model-value="(next: string) => patchLocale(index, 'zh', next)"
            />
          </template>
          <template #cell-en="{ row, index }">
            <Input
              :aria-label="`English${index + 1}`"
              :model-value="String(row.en ?? '')"
              @update:model-value="(next: string) => patchLocale(index, 'en', next)"
            />
          </template>
          <template #cell-op="{ index }">
            <Button variant="text" size="small" tone="danger" @click="removeLocale(index)">移除</Button>
          </template>
          <template #empty>
            <Empty title="暂无文案" description="添加文案后可被页面与组件按标识引用。" />
          </template>
        </DataTable>
      </template>

      <!-- -------------------------------------------------------- 组件 -->
      <template v-else-if="section === 'components'">
        <header class="ct-portal-head">
          <div>
            <h2>组件</h2>
            <p>应用可引用的业务组件与固定版本</p>
          </div>
          <Tag>{{ settings.components.length }} 个组件</Tag>
        </header>
        <div class="ct-component-grid">
          <article v-for="component in settings.components" :key="component.id" class="ct-component-card">
            <div class="ct-component-icon" aria-hidden="true">
              <Icon name="box" :size="16" />
            </div>
            <h4>{{ component.name }}</h4>
            <div class="ct-component-tags">
              <Tag tone="blue">v{{ component.version }}</Tag>
              <Tag :tone="component.enabled ? 'green' : 'blue'">{{ component.enabled ? '已启用' : '已停用' }}</Tag>
            </div>
            <p>{{ component.description }}</p>
            <div class="ct-card-actions">
              <Button variant="text" size="small" @click="componentTarget = component">查看详情</Button>
              <Button variant="text" size="small" @click="toggleComponent(component)">
                {{ component.enabled ? '停用' : '启用' }}
              </Button>
            </div>
          </article>
        </div>
      </template>

      <!-- -------------------------------------------------- 组织与人员 -->
      <SettingsOrg v-else-if="section === 'organization'" @dirty="emit('dirty')" />

      <!-- -------------------------------------------------------- 角色 -->
      <template v-else-if="section === 'roles'">
        <header class="ct-portal-head">
          <div>
            <h2>角色</h2>
            <p>定义应用角色，企业安装时再绑定实际人员</p>
          </div>
          <Button variant="primary" @click="openRole(null)">
            <Icon name="plus" :size="14" />新建角色
          </Button>
        </header>
        <DataTable
          :columns="roleColumns"
          :rows="settings.roles as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.id)"
          :page-size="20"
          :sticky-first="false"
          :sticky-last="true"
        >
          <template #cell-name="{ row }">
            <strong>{{ row.name }}</strong>
          </template>
          <template #cell-kind="{ row }">
            <Tag>{{ (row as unknown as AppRole).kind }}</Tag>
          </template>
          <template #cell-actions="{ row }">
            <Button variant="text" size="small" @click="openRole(row as unknown as AppRole)">编辑</Button>
            <Button variant="text" size="small" @click="openRoleUsage(row as unknown as AppRole)">权限</Button>
            <Button variant="text" size="small" @click="openRoleUsage(row as unknown as AppRole)">使用情况</Button>
            <Button variant="text" size="small" tone="danger" @click="openRoleUsage(row as unknown as AppRole)">
              删除
            </Button>
          </template>
        </DataTable>
      </template>

      <!-- ---------------------------------------------------- 数据字典 -->
      <template v-else-if="section === 'dictionaries'">
        <header class="ct-portal-head">
          <div>
            <h2>数据字典</h2>
            <p>页面字段与流程条件使用同一组受控值</p>
          </div>
          <Button variant="primary" @click="openDictionary(null)">
            <Icon name="plus" :size="14" />新建字典
          </Button>
        </header>
        <div class="ct-dictionary">
          <div class="ct-dictionary-list">
            <Button
              v-for="dictionary in settings.dictionaries"
              :key="dictionary.id"
              variant="text"
              :class="['ct-dictionary-item', { 'is-active': selectedDictionary === dictionary.id }]"
              @click="selectedDictionary = dictionary.id"
            >
              {{ dictionary.name }}
              <small>{{ dictionary.items.length }}</small>
            </Button>
          </div>
          <div class="ct-dictionary-detail">
            <template v-if="currentDictionary">
              <header class="ct-portal-head">
                <div>
                  <strong>{{ currentDictionary.name }}</strong>
                  <p class="mono">{{ currentDictionary.code }}</p>
                </div>
                <Button variant="tertiary" @click="openDictionary(currentDictionary)">编辑字典</Button>
              </header>
              <DataTable
                :columns="dictionaryItemColumns"
                :rows="currentDictionary.items as unknown as Record<string, unknown>[]"
                :row-key="(row) => String(row.id)"
                :page-size="20"
                :sticky-first="false"
              >
                <template #cell-enabled="{ row }">
                  <Tag :tone="(row as unknown as DictionaryItem).enabled ? 'green' : 'blue'">
                    {{ (row as unknown as DictionaryItem).enabled ? '启用' : '停用' }}
                  </Tag>
                </template>
              </DataTable>
            </template>
            <Empty v-else title="还没有数据字典" description="新建字典后可被页面字段与流程条件引用。" />
          </div>
        </div>
      </template>

      <!-- -------------------------------------------------------- 权限 -->
      <SettingsPermission
        v-else-if="section === 'permissions'"
        :pages="permissionPages"
        :roles="permissionRoles"
        @dirty="emit('dirty')"
      />

      <p class="ct-hint ct-settings-foot">
        <Icon name="info" :size="14" /> 设置项保存后写入应用草稿；发布时随固定版本冻结。
        <Button variant="text" size="small" @click="resetDraft">恢复默认草稿</Button>
      </p>
    </main>

    <!-- ------------------------------------------------------ 角色弹窗 -->
    <Modal
      :open="roleOpen"
      size="lg"
      :title="roleTarget ? `编辑角色 · ${roleTarget.name}` : '新建角色'"
      :mask-closable="false"
      @close="roleOpen = false"
    >
      <div class="ct-settings-dialog">
        <p v-if="error" class="ct-error">{{ error }}</p>
        <label class="ct-field">
          <span class="ct-field-label" :class="{ 'is-required': true }">角色名称</span>
          <Input
            :max-length="30"
            :model-value="roleForm.name"
            @update:model-value="(next: string) => (roleForm = { ...roleForm, name: next })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">角色说明</span>
          <Textarea
            :rows="2"
            :max-length="200"
            aria-label="角色说明"
            :model-value="roleForm.description"
            @update:model-value="(next: string) => (roleForm = { ...roleForm, description: next })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">角色类型</span>
          <Select
            aria-label="角色类型"
            :options="roleKindOptions"
            :model-value="roleForm.kind"
            @update:model-value="(next: string | string[]) => { roleForm = { ...roleForm, kind: asText(next) } }"
          />
        </label>
        <p class="ct-hint">这里定义角色职责，不复制任何企业的真实成员。</p>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="roleOpen = false">取消</Button>
        <Button variant="primary" @click="saveRole">保存角色</Button>
      </template>
    </Modal>

    <!-- ------------------------------------------------------ 字典弹窗 -->
    <Modal
      :open="dictOpen"
      size="xl"
      :title="dictTarget ? `编辑字典 · ${dictTarget.name}` : '新建字典'"
      :mask-closable="false"
      @close="dictOpen = false"
    >
      <div class="ct-settings-dialog">
        <p v-if="error" class="ct-error">{{ error }}</p>
        <label class="ct-field">
          <span class="ct-field-label" :class="{ 'is-required': true }">字典名称</span>
          <Input
            :model-value="dictForm.name"
            @update:model-value="(next: string) => (dictForm = { ...dictForm, name: next })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">系统标识</span>
          <Input read-only :model-value="dictForm.code" />
        </label>
        <h4 class="ct-sub-title">字典项</h4>
        <DataTable
          :columns="dictItemColumns"
          :rows="dictItemRows as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.rowKey)"
          :page-size="20"
          :pager="false"
          :sticky-first="false"
        >
          <template #cell-label="{ row, index }">
            <Input
              :aria-label="`字典项名称${index + 1}`"
              :model-value="String(row.label ?? '')"
              @update:model-value="(next: string) => patchDictItem(index, { label: next })"
            />
          </template>
          <template #cell-value>
            <span class="ct-muted">自动生成</span>
          </template>
          <template #cell-enabled="{ row, index }">
            <Checkbox
              :aria-label="`字典项启用${index + 1}`"
              :model-value="(row as unknown as DictionaryItem).enabled"
              @update:model-value="(next: boolean) => patchDictItem(index, { enabled: next })"
            />
          </template>
          <template #cell-op="{ index }">
            <Button variant="text" size="small" tone="danger" @click="removeDictItem(index)">移除</Button>
          </template>
          <template #empty>
            <Empty title="还没有字典项" description="添加字典项后才能被字段与条件使用。" />
          </template>
        </DataTable>
        <Button variant="tertiary" size="small" @click="addDictItem">
          <Icon name="plus" :size="13" />添加字典项
        </Button>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="dictOpen = false">取消</Button>
        <Button variant="primary" @click="saveDictionary">保存字典</Button>
      </template>
    </Modal>

    <!-- ---------------------------------------------------- 使用情况弹窗 -->
    <Modal
      :open="usageOpen"
      size="md"
      :title="usageRole ? `使用情况 · ${usageRole.name}` : '使用情况'"
      @close="usageOpen = false"
    >
      <div class="ct-settings-dialog">
        <p class="ct-hint">仅统计当前草稿引用。历史发布版本保留各自快照；应用角色不扩大企业与业务数据授权。</p>
        <ul v-if="usageRefs.length" class="ct-ref-list">
          <li v-for="item in usageRefs" :key="item">{{ item }}</li>
        </ul>
        <Empty v-else title="当前草稿未发现引用" description="可删除此角色。" />
      </div>
      <template #footer>
        <Button variant="primary" @click="usageOpen = false">关闭</Button>
      </template>
    </Modal>

    <!-- ---------------------------------------------------- 组件详情弹窗 -->
    <Modal
      :open="Boolean(componentTarget)"
      size="md"
      :title="componentTarget ? `组件详情 · ${componentTarget.name}` : '组件详情'"
      @close="componentTarget = null"
    >
      <div v-if="componentTarget" class="ct-settings-dialog">
        <dl class="ct-kv">
          <dt>组件名称</dt>
          <dd>{{ componentTarget.name }}</dd>
          <dt>版本</dt>
          <dd>{{ componentTarget.version }}</dd>
          <dt>类型</dt>
          <dd>{{ componentTarget.type }}</dd>
          <dt>输入</dt>
          <dd>{{ componentTarget.inputs }}</dd>
          <dt>使用说明</dt>
          <dd>{{ componentTarget.description }}</dd>
        </dl>
        <p class="ct-hint">业务页面通过登记的组件引用固定版本，页面配置不会直接覆盖组件源码。</p>
      </div>
      <template #footer>
        <Button variant="primary" @click="componentTarget = null">知道了</Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.ct-settings {
  display: flex;
  flex: 1;
  min-height: 0;
  background: var(--color-bg-white);
}

.ct-settings-nav {
  flex: 0 0 180px;
  width: 180px;
  padding: var(--space-3);
  overflow: auto;
  border-right: 1px solid var(--color-border-1);
}

.ct-settings-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-5) var(--space-6);
  overflow: auto;
}

.ct-portal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-portal-head h2 {
  margin: 0 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-portal-head p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-portal-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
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

.ct-field-label.is-required::after {
  margin-left: var(--space-1);
  color: var(--color-danger-solid);
  content: '*';
}

.ct-logo-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-fill-2);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ct-switch-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-2) 0;
  border-top: 1px solid var(--color-border-1);
  color: var(--color-text-1);
  font-size: var(--font-size-body);
}

.ct-switch-line small {
  display: block;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.ct-component-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-3);
}

.ct-component-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-component-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--color-fill-2);
  color: var(--color-text-2);
}

.ct-component-card h4 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-component-card p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-component-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

.ct-dictionary {
  display: flex;
  gap: var(--space-4);
  min-height: 0;
}

.ct-dictionary-list {
  display: flex;
  flex: 0 0 200px;
  flex-direction: column;
  gap: var(--space-1);
  width: 200px;
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
}

.ct-dictionary-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  text-align: left;
}

.ct-dictionary-item.is-active {
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-solid);
}

.ct-dictionary-item small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-dictionary-detail {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-settings-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-top: auto;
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

.ct-settings-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-sub-title {
  margin: var(--space-2) 0 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-ref-list {
  margin: 0;
  padding-left: var(--space-4);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-kv {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: var(--space-2) var(--space-3);
  margin: 0;
}

.ct-kv dt {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-kv dd {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
}
</style>

