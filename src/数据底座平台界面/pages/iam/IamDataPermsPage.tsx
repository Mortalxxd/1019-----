import { useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Tag, message } from '../../../components/ds'
import { Card, Empty, Field, Note, PageHead, Status, TableBlock } from '../../components/ui'
import type { IamRole } from '../../data/types'
import { ScopeBar, useIam } from './shared'

interface DataGrant {
  id: string
  name: string
  subject: string
  resource: string
  scope: string
  status: string
}

export default function IamDataPermsPage() {
  const { state, iam, saveIam, roles, members, accountOf, tenantId } = useIam()
  const [grants, setGrants] = useState<DataGrant[]>([])
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({ name: '', subject: '', resource: '', scope: '本企业全部数据' })

  const roleOptions: IamRole[] = roles

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="业务数据权限" actions={<ScopeBar />} />

      <Card
        title="业务数据权限"
        extra={
          <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
            新增数据权限
          </Button>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              { key: 'name', title: '授权名称', width: 200 },
              { key: 'subject', title: '授权对象', width: 160 },
              { key: 'resource', title: '资源' },
              { key: 'scope', title: '数据范围', width: 180 },
              { key: 'status', title: '状态', width: 110, ellipsis: false, render: () => <Status value="生效" /> },
              {
                key: 'actions',
                title: '操作',
                width: 100,
                ellipsis: false,
                render: (grant) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      tone="danger"
                      onClick={() => setGrants((prev) => prev.filter((g) => g.id !== grant.id))}
                    >
                      删除
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={grants}
            rowKey={(grant) => grant.id}
            minWidth={940}
            empty={<Empty text="暂无业务数据权限 —— 功能权限只决定「能进页面」，看到哪些数据由这里决定" />}
          />
        </TableBlock>
      </Card>

      <Note>
        数据权限按<b>标准数据集 + 企业范围 + 字段白名单</b>声明；引用元数据不自动获得写入权限，出域字段须单独登记。
      </Note>

      <Modal
        open={createOpen}
        title="新增数据权限"
        size="lg"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.name.trim()) {
                  message.warning('请填写授权名称')
                  return
                }
                if (!draft.subject) {
                  message.warning('请选择授权对象')
                  return
                }
                if (!draft.resource) {
                  message.warning('请选择资源')
                  return
                }
                setGrants((prev) => [
                  ...prev,
                  {
                    id: `DG-${tenantId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                    name: draft.name.trim(),
                    subject: draft.subject,
                    resource: draft.resource,
                    scope: draft.scope,
                    status: 'ACTIVE',
                  },
                ])
                setCreateOpen(false)
                setDraft({ name: '', subject: '', resource: '', scope: '本企业全部数据' })
                message.success('已新增数据权限')
              }}
            >
              保存数据权限
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="授权名称" required full>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="授权对象" required>
            <Select
              value={draft.subject}
              onChange={(v) => setDraft({ ...draft, subject: v })}
              options={[
                ...roleOptions.map((r) => ({ label: `角色 · ${r.name}`, value: `角色 · ${r.name}` })),
                ...members.map((m) => ({ label: `成员 · ${accountOf(m)?.name ?? m.id}`, value: `成员 · ${accountOf(m)?.name ?? m.id}` })),
              ]}
            />
          </Field>
          <Field label="资源" required>
            <Select
              value={draft.resource}
              onChange={(v) => setDraft({ ...draft, resource: v })}
              options={state.catalog.groups.map((g) => ({ label: g.n, value: g.n }))}
            />
          </Field>
          <Field label="数据范围" full>
            <Select
              value={draft.scope}
              onChange={(v) => setDraft({ ...draft, scope: v })}
              options={[
                '本企业全部数据',
                '本企业仅本单位数据',
                '单企业（E1）',
                '双企业（E1、E2）',
                '全区县汇总（不含明细）',
              ].map((s) => ({ label: s, value: s }))}
            />
          </Field>
        </div>
        <Note>当前账号可授予的数据范围受其管理单位与管辖范围限制，不能越权授予。</Note>
      </Modal>
    </div>
  )
}
