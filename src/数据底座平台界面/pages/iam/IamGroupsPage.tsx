import { useState } from 'react'
import { Button, CheckboxGroup, DataTable, Input, Modal, message } from '../../../components/ds'
import { Card, Empty, Field, PageHead, Status, TableBlock } from '../../components/ui'
import type { IamGroup } from '../../data/types'
import { ScopeBar, iamStatusLabel, useIam } from './shared'

export default function IamGroupsPage() {
  const { iam, saveIam, groups, members, tenantId, accountOf } = useIam()
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({ name: '', desc: '', memberIds: [] as string[] })

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="用户组管理" actions={<ScopeBar />} />

      <Card
        title="用户组"
        extra={
          <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
            新增用户组
          </Button>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              { key: 'name', title: '名称', width: 200 },
              {
                key: 'desc',
                title: '说明',
                ellipsis: false,
                render: (group) => <span className="dp-muted">{group.desc || '—'}</span>,
              },
              {
                key: 'memberIds',
                title: '生效成员',
                width: 240,
                ellipsis: false,
                render: (group) =>
                  group.memberIds
                    .map((id) => members.find((m) => m.id === id))
                    .filter(Boolean)
                    .map((m) => accountOf(m!)?.name)
                    .filter(Boolean)
                    .join('、') || '—',
              },
              {
                key: 'status',
                title: '状态',
                width: 110,
                ellipsis: false,
                render: (group) => <Status value={iamStatusLabel(group.status)} />,
              },
              {
                key: 'actions',
                title: '操作',
                width: 100,
                ellipsis: false,
                render: (group) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      tone="danger"
                      onClick={() => {
                        saveIam({ groups: iam.groups.filter((g) => g.id !== group.id) })
                        message.success('已删除用户组')
                      }}
                    >
                      删除
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={groups}
            rowKey={(group) => group.id}
            minWidth={900}
            empty={<Empty text="当前单位还没有用户组 —— 用户组用于批量授权，不替代岗位" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新增用户组"
        size="lg"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.name.trim()) {
                  message.warning('请填写用户组名称')
                  return
                }
                const group: IamGroup = {
                  id: `G-${tenantId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                  tenantId,
                  name: draft.name.trim(),
                  memberIds: draft.memberIds,
                  status: 'ACTIVE',
                  desc: draft.desc,
                }
                saveIam({ groups: [...iam.groups, group] })
                setCreateOpen(false)
                setDraft({ name: '', desc: '', memberIds: [] })
                message.success('已新增用户组')
              }}
            >
              保存用户组
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="用户组名称" required full>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="说明" full>
            <Input value={draft.desc} onChange={(v) => setDraft({ ...draft, desc: v })} />
          </Field>
        </div>
        <Field label="成员">
          <CheckboxGroup
            options={members.map((member) => ({
              label: accountOf(member)?.name ?? member.id,
              value: member.id,
            }))}
            value={draft.memberIds}
            onChange={(v) => setDraft({ ...draft, memberIds: v })}
            direction="horizontal"
          />
        </Field>
      </Modal>
    </div>
  )
}
