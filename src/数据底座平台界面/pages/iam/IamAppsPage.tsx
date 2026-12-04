import { useState } from 'react'
import { Button, CheckboxGroup, DataTable, Input, Modal, Select, Tag, message } from '../../../components/ds'
import { Card, Empty, Field, PageHead, Status, TableBlock } from '../../components/ui'
import { OPERATION_LABELS, ScopeBar, useIam } from './shared'

export default function IamAppsPage() {
  const { iam, saveIam, roles, tenantId } = useIam()
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({ name: '', roleId: roles[0]?.id ?? '', operations: ['CREATE'] as string[] })

  const grants = iam.appGrants162

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="应用权限管理" actions={<ScopeBar />} />

      <Card
        title="应用权限管理"
        extra={
          <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
            新增应用授权
          </Button>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              { key: 'name', title: '名称', width: 200, render: (grant) => String(grant.name) },
              {
                key: 'subjects',
                title: '授权对象',
                width: 140,
                ellipsis: false,
                render: (grant) =>
                  (grant.subjects as Array<{ type: string; id: string }>)
                    .map((subject) => roles.find((r) => r.id === subject.id)?.name ?? subject.id)
                    .join('、'),
              },
              {
                key: 'apps',
                title: '应用',
                width: 180,
                ellipsis: false,
                render: (grant) => (grant.allApps ? '本单位全部应用' : (grant.appIds as string[]).join('、')),
              },
              {
                key: 'operations',
                title: '操作权限',
                ellipsis: false,
                render: (grant) =>
                  (grant.operations as string[]).map((op) => OPERATION_LABELS[op] ?? op).join('、'),
              },
              {
                key: 'status',
                title: '状态',
                width: 100,
                ellipsis: false,
                render: (grant) => <Status value={grant.status === 'ACTIVE' ? '已启用' : '已撤销'} />,
              },
              {
                key: 'actions',
                title: '操作',
                width: 120,
                ellipsis: false,
                render: (grant) => (
                  <span className="ds-table-actions">
                    <Button variant="text" size="small" onClick={() => message.info('编辑：调整授权对象与操作权限')}>
                      编辑
                    </Button>
                    <Button
                      variant="text"
                      size="small"
                      tone="danger"
                      onClick={() => {
                        saveIam({
                          appGrants162: iam.appGrants162.map((g) =>
                            g.id === grant.id ? { ...g, status: 'REVOKED' } : g,
                          ),
                        })
                        message.success('已撤销应用授权')
                      }}
                    >
                      撤销
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={grants}
            rowKey={(grant) => String(grant.id)}
            minWidth={1000}
            empty={<Empty text="暂无应用授权" />}
          />
        </TableBlock>
      </Card>

      <Card
        title="内部应用登记"
        extra={
          <Button size="small" onClick={() => message.info('新增应用：登记应用标识、入口与回调地址')}>
            新增应用
          </Button>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'name',
                title: '应用',
                ellipsis: false,
                render: (service) => (
                  <span className="ds-cell-stack">
                    <strong>{service.name}</strong>
                    <small className="dp-mono">{service.id}</small>
                  </span>
                ),
              },
              {
                key: 'entry',
                title: '入口',
                width: 220,
                render: (service) => <span className="dp-mono">{`/apps/${service.id}`}</span>,
              },
              { key: 'status', title: '状态', width: 110, ellipsis: false, render: () => <Status value="已启用" /> },
              {
                key: 'actions',
                title: '操作',
                width: 120,
                ellipsis: false,
                render: (service) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => message.info('凭据版本 v' + service.credentialVersion)}
                    >
                      凭据
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={iam.services}
            rowKey={(service) => service.id}
            minWidth={720}
            empty={<Empty text="暂无内部应用" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新增应用授权"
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
                if (!draft.operations.length) {
                  message.warning('至少选择一项操作权限')
                  return
                }
                saveIam({
                  appGrants162: [
                    ...iam.appGrants162,
                    {
                      id: `APPGRANT-${Date.now().toString(36).slice(-5)}`,
                      tenantId,
                      name: draft.name.trim(),
                      subjects: [{ type: 'ROLE', id: draft.roleId }],
                      operations: draft.operations,
                      allApps: true,
                      appIds: [],
                      status: 'ACTIVE',
                    },
                  ],
                })
                setCreateOpen(false)
                setDraft({ name: '', roleId: roles[0]?.id ?? '', operations: ['CREATE'] })
                message.success('已新增应用授权')
              }}
            >
              保存授权
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="授权名称" required full>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="授权对象" required full>
            <Select
              value={draft.roleId}
              onChange={(v) => setDraft({ ...draft, roleId: v })}
              options={roles.map((r) => ({ label: `角色 · ${r.name}`, value: r.id }))}
            />
          </Field>
        </div>
        <Field label="操作权限" required>
          <CheckboxGroup
            options={Object.entries(OPERATION_LABELS).map(([value, label]) => ({ label, value }))}
            value={draft.operations}
            onChange={(v) => setDraft({ ...draft, operations: v })}
            direction="horizontal"
          />
        </Field>
      </Modal>
    </div>
  )
}
