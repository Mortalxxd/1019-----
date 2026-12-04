import { useState } from 'react'
import { Button, DataTable, Input, Modal, Select, message } from '../../../components/ds'
import { Card, Empty, Field, PageHead, TableBlock } from '../../components/ui'
import { ScopeBar, useIam } from './shared'

export default function IamPostsPage() {
  const { iam, saveIam, orgs, positions, members, tenantId } = useIam()
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<{ id: string; name: string; orgId: string; duty: string } | null>(null)
  const [draft, setDraft] = useState({ name: '', orgId: '', duty: '' })

  const holdingOf = (id: string) => members.filter((m) => m.positions.includes(id)).length

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="岗位管理" actions={<ScopeBar />} />

      <Card
        title="岗位管理"
        extra={
          <div className="dp-inline-fields">
            <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
              新增岗位
            </Button>
            <Button size="small" onClick={() => message.info('导入岗位：按模板批量创建岗位与部门归属')}>
              导入岗位
            </Button>
          </div>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              { key: 'name', title: '岗位', width: 200 },
              {
                key: 'orgId',
                title: '部门',
                width: 180,
                render: (position) => orgs.find((o) => o.id === position.orgId)?.name ?? '—',
              },
              {
                key: 'duty',
                title: '职责',
                ellipsis: false,
                render: (position) => <span className="dp-muted">{position.duty || '—'}</span>,
              },
              {
                key: 'holding',
                title: '任职人数',
                width: 160,
                align: 'right',
                render: (position) => `当前 ${holdingOf(position.id)} / 历史 0`,
              },
              {
                key: 'actions',
                title: '操作',
                width: 140,
                ellipsis: false,
                render: (position) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      onClick={() =>
                        setEditTarget({
                          id: position.id,
                          name: position.name,
                          orgId: position.orgId,
                          duty: position.duty ?? '',
                        })
                      }
                    >
                      编辑
                    </Button>
                    <Button
                      variant="text"
                      size="small"
                      tone="danger"
                      disabled={holdingOf(position.id) > 0}
                      onClick={() => {
                        saveIam({ positions: iam.positions.filter((p) => p.id !== position.id) })
                        message.success('已删除岗位')
                      }}
                    >
                      删除
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={positions}
            rowKey={(position) => position.id}
            minWidth={900}
            empty={<Empty text="当前单位暂无岗位" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新增岗位"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.name.trim()) {
                  message.warning('请填写岗位名称')
                  return
                }
                if (!draft.orgId) {
                  message.warning('请选择所属部门')
                  return
                }
                saveIam({
                  positions: [
                    ...iam.positions,
                    {
                      id: `P-${tenantId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                      tenantId,
                      orgId: draft.orgId,
                      name: draft.name.trim(),
                      status: 'ACTIVE',
                      duty: draft.duty,
                    },
                  ],
                })
                setCreateOpen(false)
                setDraft({ name: '', orgId: '', duty: '' })
                message.success('已新增岗位')
              }}
            >
              保存岗位
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="岗位名称" required>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="所属部门" required>
            <Select
              value={draft.orgId}
              onChange={(v) => setDraft({ ...draft, orgId: v })}
              options={orgs.map((o) => ({ label: o.name, value: o.id }))}
            />
          </Field>
          <Field label="职责" full>
            <Input value={draft.duty} onChange={(v) => setDraft({ ...draft, duty: v })} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        title={`编辑岗位 · ${editTarget?.name ?? ''}`}
        onClose={() => setEditTarget(null)}
        footer={
          <>
            <Button onClick={() => setEditTarget(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editTarget) return
                saveIam({
                  positions: iam.positions.map((p) =>
                    p.id === editTarget.id
                      ? { ...p, name: editTarget.name, orgId: editTarget.orgId, duty: editTarget.duty }
                      : p,
                  ),
                })
                setEditTarget(null)
                message.success('已保存岗位')
              }}
            >
              保存
            </Button>
          </>
        }
      >
        {editTarget ? (
          <div className="dp-form-grid">
            <Field label="岗位名称" required>
              <Input value={editTarget.name} onChange={(v) => setEditTarget({ ...editTarget, name: v })} />
            </Field>
            <Field label="所属部门" required>
              <Select
                value={editTarget.orgId}
                onChange={(v) => setEditTarget({ ...editTarget, orgId: v })}
                options={orgs.map((o) => ({ label: o.name, value: o.id }))}
              />
            </Field>
            <Field label="职责" full>
              <Input value={editTarget.duty} onChange={(v) => setEditTarget({ ...editTarget, duty: v })} />
            </Field>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
