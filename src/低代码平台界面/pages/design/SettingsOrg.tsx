import { useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { Button, DataTable, Select } from '../../../components/ds'
import type { DataColumn } from '../../../components/ds'
import { MANAGE_TENANTS as TENANTS } from '../../appManageData'
import {
  ORG_DIRECTORIES,
  departmentDepth,
  departmentManagers,
  type OrgDirectory,
} from '../../orgPermissionData'

interface DepartmentRow {
  id: string
  name: string
  depth: number
  managers: string
}

/**
 * 应用设置 · 组织与人员。对应原型 `资源/organization-directory.js` 的 `OrganizationDirectorySettings`：
 * 只选择「设计预览企业」并读取该企业的部门与负责人，用于设计器的人员 / 部门选择与流程测试；
 * 不授予该企业或部门的任何业务操作权。
 */
export default function SettingsOrg({ onChange }: { onChange?: () => void }) {
  const [tenant, setTenant] = useState('')
  const [directory, setDirectory] = useState<OrgDirectory | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = () => {
    if (!tenant) {
      setDirectory(null)
      setError('请选择企业')
      return
    }
    const next = ORG_DIRECTORIES[tenant]
    if (!next) {
      setDirectory(null)
      setError('请选择有权访问的企业')
      return
    }
    setDirectory(next)
    setError('')
  }

  const use = () => {
    refresh()
    if (!tenant || !ORG_DIRECTORIES[tenant]) return
    setNotice('已选择设计预览企业；保存草稿后生效。运行时自动读取实际使用企业的目录。')
    onChange?.()
  }

  const rows: DepartmentRow[] = directory
    ? directory.departments.map((department) => ({
        id: department.id,
        name: department.name,
        depth: departmentDepth(directory, department),
        managers: departmentManagers(directory, department),
      }))
    : []

  const columns: DataColumn<DepartmentRow>[] = [
    {
      key: 'name',
      title: '组织层级',
      render: (row) => (
        <span style={{ paddingLeft: row.depth * 20 }}>
          {row.depth > 0 ? '↳ ' : ''}
          {row.name}
        </span>
      ),
    },
    { key: 'managers', title: '本级负责人', width: 220 },
  ]

  return (
    <>
      <header className="st-portal-head">
        <div>
          <h2>组织与人员</h2>
          <p>复用数据底座的企业目录，各应用不重复维护部门和负责人</p>
        </div>
      </header>

      <p className="st-dialog-note">
        运行时按实际使用企业读取组织与人员。这里选择企业，仅用于设计器的人员选择、部门选择和流程测试；
        不授予该企业或部门的任何业务操作权。
      </p>

      <div className="st-portal-card st-settings-card">
        <label className="st-field">
          <span className="st-field-label">设计预览企业</span>
          <Select
            value={tenant}
            onChange={(nextValue) => {
              setTenant(nextValue)
              setNotice('')
              setDirectory(ORG_DIRECTORIES[nextValue] ?? null)
              setError('')
            }}
            options={[{ label: '请选择企业', value: '' }, ...TENANTS.map((item) => ({ label: item.name, value: item.id }))]}
            ariaLabel="设计预览企业"
          />
        </label>
        <div className="st-head-actions">
          <Button type="button" variant="secondary" onClick={refresh}>
            刷新目录
          </Button>
          <Button type="button" variant="primary" onClick={use}>
            用于设计预览
          </Button>
        </div>
        {error && (
          <p className="st-create-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="st-hint">
            <Icon name="info" size={14} /> {notice}
          </p>
        )}
      </div>

      {directory && (
        <>
          <p className="st-dialog-note">
            已读取 {directory.departments.length} 个部门、{directory.people.length} 位成员。本地演示目录；
            真实组织服务尚未联调。
          </p>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row.id}
            pageSize={20}
            stickyFirst={false}
            minWidth={560}
          />
          <p className="st-dialog-note">
            审批层级按起算部门向上计算：第 1 级是该部门，第 2 级是上一级。层级超出或无负责人时，
            执行节点已配置的找人规则及无人处理策略，不默认自动通过。
          </p>
        </>
      )}
    </>
  )
}
