<script setup lang="ts">
/**
 * 应用设置 · 组织与人员（原型 `资源/organization-directory.js` 的 OrganizationDirectorySettings）。
 *
 * 只选择「设计预览企业」并读取该企业的部门与负责人，用于设计器的人员 / 部门选择与流程测试；
 * 不授予该企业或部门的任何业务操作权。
 */
import { computed, ref } from 'vue'
import { Button, DataTable, Icon, Select } from '@jiaotongbang/ds-vue'
import type { CSSProperties } from 'vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { MANAGE_TENANTS as TENANTS } from '../data/appManageData'
import {
  ORG_DIRECTORIES,
  departmentDepth,
  departmentManagers,
  type OrgDirectory,
} from '../data/orgPermissionData'

interface DepartmentRow {
  id: string
  name: string
  depth: number
  managers: string
}

const emit = defineEmits<{ dirty: [] }>()

const tenant = ref('')
const directory = ref<OrgDirectory | null>(null)
const error = ref('')
const notice = ref('')

const tenantOptions = [{ label: '请选择企业', value: '' }, ...TENANTS.map((item) => ({ label: item.name, value: item.id }))]

function refresh() {
  if (!tenant.value) {
    directory.value = null
    error.value = '请选择企业'
    return
  }
  const next = ORG_DIRECTORIES[tenant.value]
  if (!next) {
    directory.value = null
    error.value = '请选择有权访问的企业'
    return
  }
  directory.value = next
  error.value = ''
}

function usePreview() {
  refresh()
  if (!tenant.value || !ORG_DIRECTORIES[tenant.value]) return
  notice.value = '已选择设计预览企业；保存草稿后生效。运行时自动读取实际使用企业的目录。'
  emit('dirty')
}

function pickTenant(value: string | string[]) {
  const next = Array.isArray(value) ? (value[0] ?? '') : value
  tenant.value = next
  notice.value = ''
  directory.value = ORG_DIRECTORIES[next] ?? null
  error.value = ''
}

const rows = computed<DepartmentRow[]>(() =>
  directory.value
    ? directory.value.departments.map((department) => ({
        id: department.id,
        name: department.name,
        depth: departmentDepth(directory.value as OrgDirectory, department),
        managers: departmentManagers(directory.value as OrgDirectory, department),
      }))
    : [],
)

const columns: DataColumn[] = [
  { key: 'name', title: '组织层级', ellipsis: false },
  { key: 'managers', title: '本级负责人', width: 220 },
]

/** 层级缩进：把 depth 下发给 CSS 变量，避免行内写死 px */
const depthStyle = (row: Record<string, unknown>): CSSProperties =>
  ({ '--ct-depth': String((row as unknown as DepartmentRow).depth) }) as unknown as CSSProperties
</script>

<template>
  <div class="ct-settings-stack">
    <header class="ct-portal-head">
      <div>
        <h2>组织与人员</h2>
        <p>复用数据底座的企业目录，各应用不重复维护部门和负责人</p>
      </div>
    </header>

    <p class="ct-dialog-note">
      运行时按实际使用企业读取组织与人员。这里选择企业，仅用于设计器的人员选择、部门选择和流程测试；
      不授予该企业或部门的任何业务操作权。
    </p>

    <div class="ct-portal-card">
      <label class="ct-field">
        <span class="ct-field-label">设计预览企业</span>
        <Select
          :model-value="tenant"
          :options="tenantOptions"
          aria-label="设计预览企业"
          @update:model-value="pickTenant"
        />
      </label>
      <div class="ct-head-actions">
        <Button variant="secondary" @click="refresh">刷新目录</Button>
        <Button variant="primary" @click="usePreview">用于设计预览</Button>
      </div>
      <p v-if="error" class="ct-create-error" role="alert">{{ error }}</p>
      <p v-if="notice" class="ct-hint">
        <Icon name="info" :size="14" /> {{ notice }}
      </p>
    </div>

    <template v-if="directory">
      <p class="ct-dialog-note">
        已读取 {{ directory.departments.length }} 个部门、{{ directory.people.length }} 位成员。本地演示目录；
        真实组织服务尚未联调。
      </p>
      <DataTable
        :columns="columns"
        :rows="rows as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :page-size="20"
        :sticky-first="false"
        :min-width="560"
      >
        <template #cell-name="{ row }">
          <span class="ct-org-row" :style="depthStyle(row)">
            {{ (row as unknown as DepartmentRow).depth > 0 ? '↳ ' : '' }}{{ row.name }}
          </span>
        </template>
      </DataTable>
      <p class="ct-dialog-note">
        审批层级按起算部门向上计算：第 1 级是该部门，第 2 级是上一级。层级超出或无负责人时，
        执行节点已配置的找人规则及无人处理策略，不默认自动通过。
      </p>
    </template>
  </div>
</template>

<style scoped>
.ct-settings-stack {
  display: flex;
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
  max-width: 360px;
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

.ct-create-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-hint {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-org-row {
  --ct-depth: 0;
  display: inline-block;
  padding-left: calc(var(--ct-depth) * var(--space-5));
  color: var(--color-text-1);
  font-size: var(--font-size-body);
}
</style>
