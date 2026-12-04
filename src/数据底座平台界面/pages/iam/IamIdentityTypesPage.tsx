import { useState } from 'react'
import { Button, DataTable, Input, Modal, message } from '../../../components/ds'
import { Card, Empty, Field, PageHead, Status, TableBlock } from '../../components/ui'
import { ScopeBar, useIam } from './shared'

export default function IamIdentityTypesPage() {
  const { iam, saveIam, tenantId } = useIam()
  const [keyword, setKeyword] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({ code: '', name: '' })

  const visible = iam.identityTypes.filter(
    (type) => !keyword || type.id.toLowerCase().includes(keyword.toLowerCase()) || type.name.includes(keyword),
  )

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="身份类型管理" actions={<ScopeBar />} />

      <Card
        title="身份类型"
        extra={
          <div className="dp-inline-fields">
            <Input value={keyword} onChange={setKeyword} placeholder="编码 / 名称" ariaLabel="编码或名称" />
            <Button size="small" onClick={() => message.success(`已查询：${visible.length} 个身份类型`)}>
              查询
            </Button>
            <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
              新增身份类型
            </Button>
          </div>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              { key: 'id', title: '编码', width: 180, render: (type) => <span className="dp-mono">{type.id}</span> },
              { key: 'name', title: '名称' },
              {
                key: 'status',
                title: '状态',
                width: 110,
                ellipsis: false,
                render: (type) => (
                  <Status value={type.status === 'ACTIVE' ? '已启用' : '已停用'} />
                ),
              },
              {
                key: 'actions',
                title: '操作',
                width: 150,
                ellipsis: false,
                render: (type) => (
                  <span className="ds-table-actions">
                    <Button variant="text" size="small" onClick={() => message.info('编辑：调整名称与说明')}>
                      编辑
                    </Button>
                    <Button
                      variant="text"
                      size="small"
                      disabled={type.builtIn}
                      onClick={() => {
                        saveIam({
                          identityTypes: iam.identityTypes.map((t) =>
                            t.id === type.id ? { ...t, status: t.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' } : t,
                          ),
                        })
                        message.success('已更新身份类型状态')
                      }}
                    >
                      {type.status === 'ACTIVE' ? '停用' : '启用'}
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={visible}
            rowKey={(type) => type.id}
            minWidth={560}
            empty={<Empty text="没有匹配的身份类型" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新增身份类型"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.code.trim() || !draft.name.trim()) {
                  message.warning('请填写编码与名称')
                  return
                }
                if (iam.identityTypes.some((t) => t.id === draft.code.trim().toUpperCase())) {
                  message.warning('编码已存在')
                  return
                }
                saveIam({
                  identityTypes: [
                    ...iam.identityTypes,
                    {
                      id: draft.code.trim().toUpperCase(),
                      name: draft.name.trim(),
                      status: 'ACTIVE',
                      builtIn: false,
                    },
                  ],
                })
                setCreateOpen(false)
                setDraft({ code: '', name: '' })
                message.success('已新增身份类型')
              }}
            >
              保存
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="编码" required hint={`租户 ${tenantId}`}>
            <Input value={draft.code} onChange={(v) => setDraft({ ...draft, code: v })} />
          </Field>
          <Field label="名称" required>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
