import { useEffect, useRef, useState } from 'react'
import { Button, Input, Modal, Select, Textarea } from '../../components/ds'
import type { ProtoApp } from '../data'

/**
 * 创建应用弹窗：状态机照原型 `资源/application-create.js` 的 ApplicationCreateDialog 还原 ——
 * 应用类型 / 创建方式 / 模板 / 开发形态 / 名称说明 / AI 候选，以及「改任一项即作废候选」的 signature 规则。
 */

type AppType = 'business' | 'screen'
type CreateMethod = 'blank' | 'template' | 'excel' | 'ai'
type Development = 'lowcode' | 'hybrid' | 'code'

interface ProposalPage {
  name: string
  type: 'form' | 'workflow' | 'screen'
  fields: string[]
}

interface Proposal {
  provider: 'ai' | 'template'
  prompt: string
  pages: ProposalPage[]
}

const PAGE_TYPE_LABEL: Record<ProposalPage['type'], string> = {
  form: '表单页面',
  workflow: '流程页面',
  screen: '大屏页面',
}

const TYPE_CARDS: { id: AppType; name: string; description: string }[] = [
  { id: 'business', name: '业务应用', description: '数据录入、审批办理与业务展示' },
  { id: 'screen', name: '大屏应用', description: '以数据展示和分析为主，自由定位布局' },
]

const WAYS: { id: CreateMethod; name: string; description: string }[] = [
  { id: 'blank', name: '空白创建', description: '从页面与组件开始' },
  { id: 'template', name: '按模板创建', description: '选择可编辑的起步结构' },
  { id: 'excel', name: '按 Excel 创建', description: '每一列生成一个字段' },
  { id: 'ai', name: 'AI 生成', description: '描述需求，核对候选后创建' },
]

const TEMPLATES: Record<AppType, { value: string; label: string }[]> = {
  business: [
    { value: 'ledger', label: '基础台账' },
    { value: 'flow', label: '单流程申请' },
  ],
  screen: [
    { value: 'county', label: '区县监管大屏' },
    { value: 'enterprise', label: '企业安全大屏' },
    { value: 'style', label: '大屏样式模板' },
  ],
}

const DEVELOPMENTS: { value: Development; label: string }[] = [
  { value: 'lowcode', label: '可视化低代码' },
  { value: 'hybrid', label: '低代码与代码扩展' },
  { value: 'code', label: '独立代码应用' },
]

/** 原型 4 个方式里「按 Excel 创建」只在业务应用下出现 */
const waysFor = (type: AppType) => WAYS.filter((way) => type === 'business' || way.id !== 'excel')

/** 本地候选：原型调用 /api/ai/application，这里按类型生成同构候选，保证弹窗链路可完整走通 */
function candidateFor(type: AppType): ProposalPage[] {
  if (type === 'screen') {
    return [{ name: '运行总览', type: 'screen', fields: ['运行总览', '分类统计'] }]
  }
  return [
    { name: '信息登记', type: 'form', fields: ['事项名称', '事项说明'] },
    { name: '审批办理', type: 'workflow', fields: ['审批意见'] },
  ]
}

export default function CreateAppDialog({
  open,
  operatorName,
  existingNames,
  onClose,
  onExcel,
  onCreated,
}: {
  open: boolean
  operatorName: string
  existingNames: string[]
  onClose: () => void
  /** 原型 submit 里 `method==='excel'` 交给 Excel 搭建流程，本工作区沿用占位入口 */
  onExcel: () => void
  onCreated: (app: ProtoApp) => void
}) {
  const [type, setType] = useState<AppType>('business')
  const [method, setMethod] = useState<CreateMethod>('blank')
  const [template, setTemplate] = useState('ledger')
  const [development, setDevelopment] = useState<Development>('lowcode')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [prompt, setPrompt] = useState('')
  const [proposal, setProposal] = useState<Proposal | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const job = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  // 打开即复位（原型 watch visible）
  useEffect(() => {
    if (!open) return
    job.current += 1
    window.clearTimeout(timer.current)
    setType('business')
    setMethod('blank')
    setTemplate('ledger')
    setDevelopment('lowcode')
    setName('')
    setDescription('')
    setPrompt('')
    setProposal(null)
    setError('')
    setRunning(false)
  }, [open])

  // 类型 / 方式 / 名称 / 说明 / 需求 任一变即作废候选与报错（原型 signature watch），并让在途生成失效
  const signature = `${type}|${method}|${name}|${description}|${prompt}`
  useEffect(() => {
    job.current += 1
    window.clearTimeout(timer.current)
    setRunning(false)
    setProposal(null)
    setError('')
  }, [signature])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const selectType = (next: AppType) => {
    setType(next)
    if (next === 'screen' && method === 'excel') setMethod('blank')
    setTemplate(next === 'screen' ? 'county' : 'ledger')
  }

  const generate = () => {
    if (!prompt.trim()) {
      setError('请先描述需要的页面、字段和操作')
      return
    }
    setError('')
    setRunning(true)
    setProposal(null)
    const current = ++job.current
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      // 迟到的结果只丢弃：期间改过类型/方式/名称/说明/需求都会让 job 前进
      if (current !== job.current) return
      setRunning(false)
      setProposal({ provider: 'ai', prompt: prompt.trim(), pages: candidateFor(type) })
    }, 900)
  }

  const cancelGenerate = () => {
    job.current += 1
    window.clearTimeout(timer.current)
    setRunning(false)
    setProposal(null)
    setError('已取消生成，迟到结果只保留证据；需重新生成才能采纳')
  }

  const suggestTemplate = () => {
    job.current += 1
    window.clearTimeout(timer.current)
    setRunning(false)
    setError('')
    setProposal({ provider: 'template', prompt: prompt.trim(), pages: candidateFor(type) })
  }

  const submit = () => {
    if (method === 'excel') {
      onExcel()
      return
    }
    if (!name.trim()) {
      setError('请填写应用名称')
      return
    }
    if (existingNames.includes(name.trim())) {
      setError('当前空间已有同名应用，请修改名称')
      return
    }
    if (method === 'ai' && !proposal) {
      setError('请先生成候选，并核对页面和组件')
      return
    }
    setError('')
    const source = method === 'ai' ? 'AI候选草稿' : method === 'template' ? '应用模板' : '自主搭建'
    const createdPages = method === 'ai' ? (proposal?.pages.length ?? 0) : method === 'blank' && type === 'business' ? 0 : 1
    onCreated({
      id: `app-${Date.now()}`,
      title: name.trim(),
      desc: description.trim(),
      status: '设计中',
      version: '',
      tags: [type === 'screen' ? '数据大屏' : '业务应用', source],
      pages: createdPages,
      source: '自主搭建',
      instances: 0,
      owner: operatorName,
      updated: new Date().toISOString().slice(0, 10),
      actions: ['管理', '访问与体验', '设计'],
    })
  }

  const submitLabel =
    method === 'excel' ? '选择 Excel' : method === 'ai' ? '采纳并创建草稿' : '创建并进入设计'

  return (
    <Modal
      open={open}
      title="创建应用"
      size="xl"
      maskClosable={false}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onClose}>
            取消
          </Button>
          <Button type="button" variant="primary" onClick={submit} disabled={running}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <div className="st-dialog-form">
        <div className="st-field">
          <span className="st-field-label">应用类型</span>
          <div className="st-choice-row">
            {TYPE_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                className={`st-choice${type === card.id ? ' is-active' : ''}`}
                aria-pressed={type === card.id}
                onClick={() => selectType(card.id)}
              >
                <b>{card.name}</b>
                <small>{card.description}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="st-field">
          <span className="st-field-label">创建方式</span>
          <div className="st-choice-row is-three">
            {waysFor(type).map((way) => (
              <button
                key={way.id}
                type="button"
                className={`st-choice${method === way.id ? ' is-active' : ''}`}
                aria-pressed={method === way.id}
                onClick={() => setMethod(way.id)}
              >
                <b>{way.name}</b>
                <small>{way.description}</small>
              </button>
            ))}
          </div>
        </div>

        {method === 'template' && (
          <label className="st-field">
            <span className="st-field-label">应用模板</span>
            <Select value={template} onChange={setTemplate} options={TEMPLATES[type]} ariaLabel="应用模板" />
          </label>
        )}

        {type === 'business' && method === 'blank' && (
          <label className="st-field">
            <span className="st-field-label">开发形态</span>
            <Select
              value={development}
              onChange={(nextValue) => setDevelopment(nextValue as Development)}
              options={DEVELOPMENTS}
              ariaLabel="开发形态"
            />
          </label>
        )}

        {method === 'ai' && (
          <>
            <label className="st-field">
              <span className="st-field-label is-required">应用需求</span>
              <Textarea
                value={prompt}
                rows={4}
                maxLength={500}
                onChange={setPrompt}
                placeholder="说明使用者、页面、字段和需要的操作"
                ariaLabel="应用需求"
              />
            </label>
            <div className="st-create-actions">
              {running ? (
                <Button type="button" variant="tertiary" onClick={cancelGenerate}>
                  取消生成
                </Button>
              ) : (
                <Button type="button" variant="secondary" onClick={generate}>
                  生成候选
                </Button>
              )}
              <Button type="button" variant="text" onClick={suggestTemplate}>
                查看模板建议（不调用 AI）
              </Button>
            </div>
            {proposal && (
              <article className="st-create-proposal">
                <strong>{proposal.provider === 'template' ? '本地模板建议，未调用 AI' : 'AI 候选，请核对'}</strong>
                <ul>
                  {proposal.pages.map((page) => (
                    <li key={page.name}>
                      <b>
                        {page.name} · {PAGE_TYPE_LABEL[page.type]}
                      </b>
                      <p>{page.fields.join('、')}</p>
                    </li>
                  ))}
                </ul>
                <p>仅创建可编辑草稿。权限、数据来源和审批人需在设计中配置，测试与发布另行办理。</p>
              </article>
            )}
          </>
        )}

        {method === 'excel' ? (
          <p className="st-dialog-note">
            下一步选择 Excel，确认工作表、字段类型及名称；仅创建应用自有模型，不读写数据底座原表。
          </p>
        ) : (
          <div className="st-form-grid">
            <label className="st-field">
              <span className="st-field-label is-required">应用名称</span>
              <Input value={name} maxLength={80} onChange={setName} ariaLabel="应用名称" />
            </label>
            <label className="st-field">
              <span className="st-field-label">应用说明</span>
              <Input value={description} maxLength={500} onChange={setDescription} ariaLabel="应用说明" />
            </label>
          </div>
        )}

        {error && (
          <p className="st-create-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
