import { useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Tree, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import type { IamOrg } from '../../data/types'
import { ScopeBar, buildOrgTree, iamStatusLabel, orgRows, useIam } from './shared'

export default function IamOrgPage() {
  const { state } = useData()
  const { iam, saveIam, orgs, members, tenantId, audit } = useIam()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState<IamOrg | null>(null)
  const [draft, setDraft] = useState({ name: '', parentId: '', kind: 'DEPARTMENT' })

  const rows = orgRows(orgs)
  const active = activeId ? orgs.find((o) => o.id === activeId) ?? null : null
  const childList = orgs.filter((o) => (o.parentId ?? null) === (active ? active.id : null))

  const leaderOf = (org: IamOrg) => {
    const member = members.find((m) => m.orgId === org.id)
    if (!member) return '—'
    return state.iam.accounts.find((a) => a.id === member.accountId)?.name ?? '—'
  }

  const parentLabel = (org: IamOrg) =>
    !org.parentId ? '无上级（顶级组织）' : orgs.find((o) => o.id === org.parentId)?.name ?? '原上级组织已不存在，请编辑选择'

  const toggleOrgStatus = (org: IamOrg) => {
    const next = org.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'
    saveIam({ orgs: iam.orgs.map((o) => (o.id === org.id ? { ...o, status: next } : o)) })
    audit(next === 'ACTIVE' ? '启用组织' : '停用组织', org.id)
    message.success(next === 'ACTIVE' ? '已启用组织' : '已停用组织')
  }

  const removeOrg = (org: IamOrg) => {
    saveIam({ orgs: iam.orgs.filter((o) => o.id !== org.id) })
    audit('删除组织', org.id)
    setActiveId(null)
    message.success('已删除组织')
  }

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="组织管理" actions={<ScopeBar />} />

      <div className="dp-iam-layout">
        <Card title="组织机构" flush>
          <div className="dp-iam-orgtree">
            <Button
              size="small"
              variant={activeId ? 'tertiary' : 'secondary'}
              onClick={() => setActiveId(null)}
            >
              全部组织
            </Button>
            <Tree
              data={buildOrgTree(orgs)}
              selected={activeId ?? undefined}
              defaultExpandAll
              onSelect={(key) => setActiveId(key)}
            />
          </div>
        </Card>

        <Card title={active ? active.name : '全部组织'} flush>
          <div className="dp-iam-actions">
            <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
              {active ? '新增子部门' : '新增部门'}
            </Button>
            {active && active.authority !== 'SOURCE' ? (
              <>
                <Button size="small" onClick={() => setEditOpen(active)}>
                  编辑
                </Button>
                <Button size="small" onClick={() => toggleOrgStatus(active)}>
                  {active.status === 'ACTIVE' ? '停用' : '启用'}
                </Button>
                {active.status !== 'ACTIVE' ? (
                  <Button size="small" tone="danger" onClick={() => removeOrg(active)}>
                    删除
                  </Button>
                ) : null}
              </>
            ) : null}
          </div>

          {active ? (
            <div className="dp-iam-orginfo">
              <KeyValue
                items={[
                  ['名称', active.name],
                  ['上级组织', parentLabel(active)],
                  ['负责人', leaderOf(active)],
                  ['状态', <Status value={iamStatusLabel(active.status)} />],
                ]}
              />
            </div>
          ) : null}

          <div className="dp-iam-subhead">{active ? '下级组织' : '顶级组织'}</div>

          <TableBlock>
            <DataTable
              columns={[
                { key: 'name', title: '名称', ellipsis: false, render: (org) => org.name },
                { key: 'leader', title: '负责人', width: 160, render: (org) => leaderOf(org) },
                {
                  key: 'status',
                  title: '状态',
                  width: 120,
                  ellipsis: false,
                  render: (org) => <Status value={iamStatusLabel(org.status)} />,
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 130,
                  ellipsis: false,
                  render: (org) => (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => setActiveId(org.id)}>
                        查看
                      </Button>
                      {org.authority !== 'SOURCE' ? (
                        <Button variant="text" size="small" onClick={() => setEditOpen(org)}>
                          编辑
                        </Button>
                      ) : null}
                    </span>
                  ),
                },
              ]}
              rows={childList}
              rowKey={(org) => org.id}
              minWidth={680}
              empty={<Empty text={active ? '暂无下级组织。' : '暂无顶级组织。'} />}
            />
          </TableBlock>
        </Card>
      </div>

      <Modal
        open={createOpen}
        title="新增部门"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.name.trim()) {
                  message.warning('请填写部门名称')
                  return
                }
                const org: IamOrg = {
                  id: `${tenantId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                  tenantId,
                  name: draft.name.trim(),
                  parentId: draft.parentId || active?.id || null,
                  kind: draft.kind,
                  status: 'ACTIVE',
                }
                saveIam({ orgs: [...iam.orgs, org] })
                audit('新增部门', org.id, { name: org.name })
                setCreateOpen(false)
                setDraft({ name: '', parentId: '', kind: 'DEPARTMENT' })
                message.success('已新增部门')
              }}
            >
              保存部门
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="部门名称" required>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="上级组织">
            <Select
              value={draft.parentId}
              onChange={(v) => setDraft({ ...draft, parentId: v })}
              options={orgs.map((o) => ({ label: o.name, value: o.id }))}
            />
          </Field>
          <Field label="类型">
            <Select
              value={draft.kind}
              onChange={(v) => setDraft({ ...draft, kind: v })}
              options={[
                { label: '部门', value: 'DEPARTMENT' },
                { label: '机构', value: 'INSTITUTION' },
              ]}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(editOpen)}
        title={`编辑组织 · ${editOpen?.name ?? ''}`}
        onClose={() => setEditOpen(null)}
        footer={
          <>
            <Button onClick={() => setEditOpen(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editOpen) return
                saveIam({ orgs: iam.orgs.map((o) => (o.id === editOpen.id ? editOpen : o)) })
                setEditOpen(null)
                message.success('已保存组织信息')
              }}
            >
              保存
            </Button>
          </>
        }
      >
        {editOpen ? (
          <div className="dp-form-grid">
            <Field label="名称" required>
              <Input value={editOpen.name} onChange={(v) => setEditOpen({ ...editOpen, name: v })} />
            </Field>
            <Field label="状态">
              <Select
                value={editOpen.status}
                onChange={(v) => setEditOpen({ ...editOpen, status: v })}
                options={[
                  { label: '正常', value: 'ACTIVE' },
                  { label: '已停用', value: 'DISABLED' },
                ]}
              />
            </Field>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
