<script setup lang="ts">
/**
 * 应用设置 · 权限（原型 `资源/workspace-panels.js` 的 window.GovernancePanel）。
 *
 * 8 个配置范围：页面权限 / 新页面默认权限 / 用户组 / 企业角色绑定 / 发布能力授权 /
 * 应用管理权限 / 应用管理员 / 权限边界。表格统一走 DataTable，勾选统一走 Checkbox / CheckboxGroup。
 * 范围切换是分区导航，不是弹窗页签；所有配置项都挂在组件状态上，切范围不丢勾选。
 */
import { computed, ref } from 'vue'
import {
  Button,
  Checkbox,
  CheckboxGroup,
  DataTable,
  Empty,
  Icon,
  Select,
  Tabs,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { MANAGE_TENANTS as TENANTS } from '../data/appManageData'
import {
  APP_MEMBERS,
  DATA_SCOPES,
  PAGE_ACTIONS,
  PERMISSION_MATRIX,
  RELEASE_CAPABILITIES,
  USER_GROUPS,
  seedPageAccess,
  type PageAccess,
  type PageActionId,
  type ReleaseCapabilityId,
  type UserGroup,
} from '../data/orgPermissionData'

type PageRow = { id: string; name: string }
type RoleRow = { id: string; name: string }
type MemberRow = (typeof APP_MEMBERS)[number]
type MatrixRow = (typeof PERMISSION_MATRIX)[number]

const SCOPES = [
  { id: 'pages', name: '页面权限' },
  { id: 'defaults', name: '新页面默认权限' },
  { id: 'groups', name: '用户组' },
  { id: 'bindings', name: '企业角色绑定' },
  { id: 'release', name: '发布能力授权' },
  { id: 'management', name: '应用管理权限' },
  { id: 'admins', name: '应用管理员' },
  { id: 'matrix', name: '权限边界' },
] as const

type ScopeId = (typeof SCOPES)[number]['id']

const props = defineProps<{ pages: PageRow[]; roles: RoleRow[] }>()
const emit = defineEmits<{ dirty: [] }>()

const scope = ref<ScopeId>('pages')
const pageId = ref(props.pages[0]?.id ?? '')
const access = ref<PageAccess>(seedPageAccess(props.pages.map((page) => page.id)))
const defaultSubmit = ref(false)
const defaultViewOwn = ref(false)
const groups = ref<UserGroup[]>(USER_GROUPS.map((group) => ({ ...group, members: [...group.members] })))
const tenant = ref<string>(TENANTS[0].id)
const roleGroups = ref<Record<string, string[]>>({
  'role-hrbp': ['group-hr'],
  'role-manager': ['group-leader'],
  'role-staff': [],
})
const roleMembers = ref<Record<string, string[]>>({ 'role-staff': ['u-han'] })
const grants = ref<Record<string, ReleaseCapabilityId[]>>({ 'u-lin': ['test', 'request'] })
const previewAllowed = ref(true)
const admins = ref<string[]>(['u-lin'])

const scopeTabs = SCOPES.map((item) => ({ key: item.id, label: item.name }))

const businessRoles = computed(() => props.roles.filter((role) => role.id !== 'app-admin'))
const currentPage = computed(() => props.pages.find((page) => page.id === pageId.value))

const tenantOptions = TENANTS.map((item) => ({ label: item.name, value: item.id }))
const dataScopeOptions = DATA_SCOPES.map((item) => ({ label: item, value: item }))
const memberOptions = APP_MEMBERS.map((item) => ({ label: item.name, value: item.id }))

function pickScope(key: string) {
  const hit = SCOPES.find((item) => item.id === key)
  if (hit) scope.value = hit.id
}

function save(text: string) {
  emit('dirty')
  message.success(text)
}

/* ------------------------------------------------------------ 页面权限 */

function toggleGrant(roleId: string, action: PageActionId) {
  const key = `${pageId.value}|${roleId}`
  const list = access.value.grants[key] ?? []
  const next: PageActionId[] = list.includes(action)
    ? list.filter((item) => item !== action)
    : [...list, action]
  access.value = { ...access.value, grants: { ...access.value.grants, [key]: next } }
  emit('dirty')
}

const hasGrant = (roleId: string, action: PageActionId) =>
  (access.value.grants[`${pageId.value}|${roleId}`] ?? []).includes(action)

function pickScopeValue(value: string | string[]) {
  if (!currentPage.value) return
  const next = Array.isArray(value) ? (value[0] ?? '') : value
  access.value = {
    ...access.value,
    scopes: { ...access.value.scopes, [currentPage.value.id]: next },
  }
  emit('dirty')
}

const pageColumns = computed<DataColumn[]>(() => [
  { key: 'name', title: '应用角色', width: 160 },
  ...PAGE_ACTIONS.map((action) => ({
    key: action.id,
    title: action.name,
    width: 120,
    kind: 'check' as const,
    ellipsis: false,
  })),
])

/* -------------------------------------------------------- 新页面默认权限 */

function resetDefaults() {
  defaultSubmit.value = false
  defaultViewOwn.value = false
}

/* ------------------------------------------------------------ 用户组 */

const groupColumns: DataColumn[] = [
  { key: 'name', title: '用户组' },
  { key: 'members', title: '成员', width: 100, kind: 'stat' },
  { key: 'enabled', title: '状态', width: 100 },
  { key: 'actions', title: '操作', width: 100, ellipsis: false },
]

const groupRows = computed(() =>
  groups.value.map((group) => ({ ...group, rowKey: group.id, memberCount: group.members.length })),
)

function addGroup() {
  const index = groups.value.length + 1
  groups.value = [
    ...groups.value,
    { id: `group-new-${index}`, name: `新建用户组 ${index}`, enabled: true, members: [] },
  ]
  emit('dirty')
}

function removeGroup(group: UserGroup) {
  groups.value = groups.value.filter((item) => item.id !== group.id)
  emit('dirty')
}

/* -------------------------------------------------------- 企业角色绑定 */

const bindingColumns: DataColumn[] = [
  { key: 'name', title: '应用角色', width: 140 },
  { key: 'groups', title: '引用用户组', ellipsis: false },
  { key: 'members', title: '直接授予成员', ellipsis: false },
]

const groupChoices = computed(() =>
  groups.value.map((group) => ({
    label: group.enabled ? group.name : `${group.name}（已停用）`,
    value: group.id,
    disabled: !group.enabled,
  })),
)

function setRoleGroup(roleId: string, next: string[]) {
  roleGroups.value = { ...roleGroups.value, [roleId]: next }
  emit('dirty')
}

function setRoleMembers(roleId: string, next: string[]) {
  roleMembers.value = { ...roleMembers.value, [roleId]: next }
  emit('dirty')
}

/* -------------------------------------------------------- 发布能力授权 */

const releaseColumns: DataColumn[] = [
  { key: 'name', title: '成员', width: 180, ellipsis: false },
  ...RELEASE_CAPABILITIES.map((capability) => ({
    key: capability.id,
    title: capability.name,
    width: 110,
    kind: 'check' as const,
    ellipsis: false,
  })),
]

function hasCapability(memberId: string, capability: ReleaseCapabilityId) {
  return (grants.value[memberId] ?? []).includes(capability)
}

function toggleCapability(memberId: string, capability: ReleaseCapabilityId) {
  const list = grants.value[memberId] ?? []
  grants.value = {
    ...grants.value,
    [memberId]: list.includes(capability)
      ? list.filter((item) => item !== capability)
      : [...list, capability],
  }
  emit('dirty')
}

/* ------------------------------------------------------------ 权限边界 */

const matrixColumns: DataColumn[] = [
  { key: 'action', title: '操作', width: 220, ellipsis: false },
  { key: 'system', title: '系统管理员', width: 220, ellipsis: false },
  { key: 'admin', title: '应用管理员', width: 200, ellipsis: false },
  { key: 'role', title: '应用内角色', ellipsis: false },
]

const isMerged = (row: Record<string, unknown>) => Boolean((row as unknown as MatrixRow).merged)
</script>

<template>
  <div class="ct-permission">
    <Tabs
      aria-label="权限配置范围"
      variant="segment"
      :items="scopeTabs"
      :model-value="scope"
      @update:model-value="pickScope"
    />

    <!-- -------------------------------------------------- 页面权限 -->
    <div v-if="scope === 'pages'" class="ct-dictionary">
      <div class="ct-dictionary-list">
        <Button
          v-for="page in pages"
          :key="page.id"
          variant="text"
          :class="['ct-dictionary-item', { 'is-active': page.id === pageId }]"
          @click="pageId = page.id"
        >
          {{ page.name }}
        </Button>
        <Empty v-if="pages.length === 0" title="还没有业务页面" description="先在页面管理中创建表单、流程或大屏页面。" />
      </div>
      <div class="ct-permission-detail">
        <template v-if="currentPage">
          <header class="ct-portal-head">
            <div>
              <h3>{{ currentPage.name }}</h3>
              <p>进入后能看哪些字段、能做哪些动作由这里决定</p>
            </div>
            <Button variant="primary" @click="save('页面权限已保存到应用草稿。')">保存页面权限</Button>
          </header>
          <label class="ct-field ct-field-narrow">
            <span class="ct-field-label">数据范围</span>
            <Select
              :model-value="access.scopes[currentPage.id] ?? DATA_SCOPES[0]"
              :options="dataScopeOptions"
              aria-label="数据范围"
              @update:model-value="pickScopeValue"
            />
          </label>
          <DataTable
            :columns="pageColumns"
            :rows="businessRoles as unknown as Record<string, unknown>[]"
            :row-key="(row) => String(row.id)"
            :page-size="20"
            :sticky-first="false"
          >
            <template #cell-view="{ row }">
              <Checkbox
                :aria-label="`${row.name} 查看本页`"
                :model-value="hasGrant(String(row.id), 'view')"
                @update:model-value="() => toggleGrant(String(row.id), 'view')"
              />
            </template>
            <template #cell-submit="{ row }">
              <Checkbox
                :aria-label="`${row.name} 提交`"
                :model-value="hasGrant(String(row.id), 'submit')"
                @update:model-value="() => toggleGrant(String(row.id), 'submit')"
              />
            </template>
            <template #cell-edit="{ row }">
              <Checkbox
                :aria-label="`${row.name} 编辑他人记录`"
                :model-value="hasGrant(String(row.id), 'edit')"
                @update:model-value="() => toggleGrant(String(row.id), 'edit')"
              />
            </template>
            <template #cell-remove="{ row }">
              <Checkbox
                :aria-label="`${row.name} 删除`"
                :model-value="hasGrant(String(row.id), 'remove')"
                @update:model-value="() => toggleGrant(String(row.id), 'remove')"
              />
            </template>
          </DataTable>
          <p class="ct-dialog-note">
            页面权限组与流程节点共同约束字段与动作；流程办理人还需节点启用对应操作，两者取交集。
          </p>
        </template>
        <Empty v-else title="先创建应用页面" description="没有业务页面时无需配置页面权限。" />
      </div>
    </div>

    <!-- ---------------------------------------------- 新页面默认权限 -->
    <template v-else-if="scope === 'defaults'">
      <header class="ct-portal-head">
        <div>
          <h3>新页面默认权限</h3>
          <p>明确选择后，后续新建的表单页面、流程页面将生成独立权限组</p>
        </div>
        <div class="ct-head-actions">
          <Button variant="tertiary" @click="resetDefaults">取消修改</Button>
          <Button variant="primary" @click="save('新页面默认权限已更新到草稿；已有页面保持原授权。')">
            保存模板到草稿
          </Button>
        </div>
      </header>
      <div class="ct-portal-card">
        <Checkbox
          label="全部企业成员可提交"
          :model-value="defaultSubmit"
          @update:model-value="(next: boolean) => { defaultSubmit = next; emit('dirty') }"
        />
        <p class="ct-dialog-note">仅授予提交，字段继承表单状态；不授予他人记录的查看和修改权。</p>
        <Checkbox
          label="成员查看本人提交数据"
          :model-value="defaultViewOwn"
          @update:model-value="(next: boolean) => { defaultViewOwn = next; emit('dirty') }"
        />
        <p class="ct-dialog-note">仅授予查看本人提交记录，不包含编辑、删除、导出或打印。</p>
        <p class="ct-dialog-note">
          适用于空白、标准表结构、Excel 和已有权限来源的共享模型新页；共享模型仍受来源页约束。
          首次使用无权限来源的模型须逐页授权。大屏、页面转换和带有明确权限组的复制页面不套用此模板。
          旧页面及已发布版本保持原授权。
        </p>
      </div>
    </template>

    <!-- ---------------------------------------------------- 用户组 -->
    <template v-else-if="scope === 'groups'">
      <header class="ct-portal-head">
        <div>
          <h3>用户组</h3>
          <p>用户组引用企业成员；应用角色再引用用户组，成员变动只改一处</p>
        </div>
        <Button variant="secondary" @click="addGroup">
          <Icon name="plus" :size="14" />
          新建用户组
        </Button>
      </header>
      <DataTable
        :columns="groupColumns"
        :rows="groupRows as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.rowKey)"
        :page-size="20"
        :sticky-first="false"
      >
        <template #cell-members="{ row }">
          {{ row.memberCount }} 人
        </template>
        <template #cell-enabled="{ row }">
          {{ (row as unknown as UserGroup).enabled ? '启用' : '已停用' }}
        </template>
        <template #cell-actions="{ row }">
          <Button variant="text" size="small" tone="danger" @click="removeGroup(row as unknown as UserGroup)">
            删除
          </Button>
        </template>
        <template #empty>
          <Empty title="还没有用户组" description="新建用户组后可在企业角色绑定中引用。" />
        </template>
      </DataTable>
      <p class="ct-dialog-note">停用的用户组不参与角色解析；删除用户组会同时解除全部引用。</p>
    </template>

    <!-- ------------------------------------------------ 企业角色绑定 -->
    <template v-else-if="scope === 'bindings'">
      <header class="ct-portal-head">
        <div>
          <h3>企业角色绑定</h3>
          <p>应用角色 = 引用的用户组解析结果 ∪ 直接授予成员，取并集</p>
        </div>
        <Button variant="primary" @click="save('用户组与直授配置已保存。')">保存用户组与直授配置</Button>
      </header>
      <label class="ct-field ct-field-narrow">
        <span class="ct-field-label">企业</span>
        <Select
          :model-value="tenant"
          :options="tenantOptions"
          aria-label="绑定企业"
          @update:model-value="(next: string | string[]) => (tenant = Array.isArray(next) ? (next[0] ?? '') : next)"
        />
      </label>
      <DataTable
        :columns="bindingColumns"
        :rows="businessRoles as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :page-size="20"
        :sticky-first="false"
        :min-width="760"
      >
        <template #cell-groups="{ row }">
          <CheckboxGroup
            direction="horizontal"
            :options="groupChoices"
            :model-value="roleGroups[String(row.id)] ?? []"
            @update:model-value="(next: string[]) => setRoleGroup(String(row.id), next)"
          />
        </template>
        <template #cell-members="{ row }">
          <CheckboxGroup
            direction="horizontal"
            :options="memberOptions"
            :model-value="roleMembers[String(row.id)] ?? []"
            @update:model-value="(next: string[]) => setRoleMembers(String(row.id), next)"
          />
        </template>
      </DataTable>
      <p class="ct-dialog-note">
        角色只决定「能否进入本应用」；进入后能看哪些页面与字段由页面权限决定。撤销角色后下次读取或提交立即复核；
        已进入流程的在办任务按任务接收人独立鉴权，仍可办结。
      </p>
    </template>

    <!-- ------------------------------------------------ 发布能力授权 -->
    <template v-else-if="scope === 'release'">
      <header class="ct-portal-head">
        <div>
          <h3>发布能力授权</h3>
          <p>设计权和发布权分别授予；创建者与旧管理员不会自动取得发布权</p>
        </div>
        <Button variant="primary" @click="save('发布授权已保存。')">保存发布授权</Button>
      </header>
      <label class="ct-field ct-field-narrow">
        <span class="ct-field-label">目标企业</span>
        <Select
          :model-value="tenant"
          :options="tenantOptions"
          aria-label="目标企业"
          @update:model-value="(next: string | string[]) => (tenant = Array.isArray(next) ? (next[0] ?? '') : next)"
        />
      </label>
      <DataTable
        :columns="releaseColumns"
        :rows="APP_MEMBERS as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :page-size="20"
        :sticky-first="false"
        :min-width="720"
      >
        <template #cell-name="{ row }">
          {{ (row as unknown as MemberRow).name }} · {{ (row as unknown as MemberRow).title }}
        </template>
        <template #cell-test="{ row }">
          <Checkbox
            :aria-label="`${row.name} 测试部署`"
            :model-value="hasCapability(String(row.id), 'test')"
            @update:model-value="() => toggleCapability(String(row.id), 'test')"
          />
        </template>
        <template #cell-request="{ row }">
          <Checkbox
            :aria-label="`${row.name} 提交发布申请`"
            :model-value="hasCapability(String(row.id), 'request')"
            @update:model-value="() => toggleCapability(String(row.id), 'request')"
          />
        </template>
        <template #cell-approve="{ row }">
          <Checkbox
            :aria-label="`${row.name} 批准发布`"
            :model-value="hasCapability(String(row.id), 'approve')"
            @update:model-value="() => toggleCapability(String(row.id), 'approve')"
          />
        </template>
        <template #cell-deploy="{ row }">
          <Checkbox
            :aria-label="`${row.name} 正式部署`"
            :model-value="hasCapability(String(row.id), 'deploy')"
            @update:model-value="() => toggleCapability(String(row.id), 'deploy')"
          />
        </template>
      </DataTable>
      <p class="ct-dialog-note">
        测试部署权包含登记同候选测试结论。申请人不能自批，批准人与执行人须为不同成员。
        发布授权不产生企业业务访问权；撤权不撤销历史部署或批准，后续操作重新核权。
      </p>
    </template>

    <!-- ---------------------------------------------- 应用管理权限 -->
    <template v-else-if="scope === 'management'">
      <header class="ct-portal-head">
        <div>
          <h3>应用管理权限</h3>
          <p>以下权限只作用于本应用管理员；系统管理员也需具备本应用的管理资格</p>
        </div>
        <Button variant="primary" @click="save('应用管理权限已保存并生效。')">保存应用管理权限</Button>
      </header>
      <div class="ct-portal-card">
        <Checkbox
          label="门户只读预览"
          :model-value="previewAllowed"
          @update:model-value="(next: boolean) => { previewAllowed = next; emit('dirty') }"
        />
        <p class="ct-dialog-note">
          允许本应用管理员在新标签页查看已保存设计或固定版本的门户、页面和示例记录。
          此权限不授予企业业务数据访问、流程办理或发布能力。
        </p>
        <p class="ct-dialog-note">
          保存立即生效，无需发布。取消后，已打开的预览在下一次读取或操作时拒绝访问；已发布版本同样使用当前授权。
        </p>
      </div>
    </template>

    <!-- ------------------------------------------------ 应用管理员 -->
    <template v-else-if="scope === 'admins'">
      <header class="ct-portal-head">
        <div>
          <h3>应用管理员</h3>
          <p>负责设计草稿和本应用授权；发布四项能力须分别授予，也不因此获得业务数据权限</p>
        </div>
        <Button variant="primary" @click="save('管理员指派已保存。')">保存管理员指派</Button>
      </header>
      <div class="ct-portal-card">
        <CheckboxGroup
          direction="horizontal"
          :options="memberOptions"
          :model-value="admins"
          @update:model-value="(next: string[]) => { admins = next; emit('dirty') }"
        />
        <p class="ct-dialog-note">
          管理员不能直接更改已发布配置；管理权与应用内角色分别授予，后续读取或提交重新核验。
        </p>
      </div>
    </template>

    <!-- -------------------------------------------------- 权限边界 -->
    <template v-else-if="scope === 'matrix'">
      <header class="ct-portal-head">
        <div>
          <h3>权限边界</h3>
          <p>固定规则，不随配置变化；管理身份不会自动带来业务数据与发布能力</p>
        </div>
      </header>
      <DataTable
        :columns="matrixColumns"
        :rows="PERMISSION_MATRIX as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.action)"
        :page-size="20"
        :sticky-first="false"
        :min-width="760"
      >
        <template #cell-system="{ row }">
          <span v-if="isMerged(row)" class="ct-perm-rule">
            {{ (row as unknown as MatrixRow).system }}（三类身份一致）
          </span>
          <template v-else>{{ row.system }}</template>
        </template>
        <template #cell-admin="{ row }">
          <span v-if="!isMerged(row)" class="ct-perm-rule">{{ row.admin }}</span>
        </template>
        <template #cell-role="{ row }">
          <span v-if="!isMerged(row)" class="ct-perm-rule">{{ row.role }}</span>
        </template>
      </DataTable>
    </template>
  </div>
</template>

<style scoped>
.ct-permission {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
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

.ct-permission-detail {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-portal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-portal-head h3 {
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
}

.ct-field-narrow {
  max-width: 320px;
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-head-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-dialog-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-perm-rule {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
}
</style>
