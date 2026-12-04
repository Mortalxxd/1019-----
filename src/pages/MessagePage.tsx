import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/ds'
import PageHeader from '../components/PageHeader'
import StatusIcon from '../components/StatusIcon'
import SpecTable from '../components/SpecTable'
import {
  dangerSemanticTokens,
  primarySemanticTokens,
  successSemanticTokens,
  warningSemanticTokens,
} from '../data/variables'

type MsgTone = 'primary' | 'success' | 'warning' | 'danger' | 'loading'

const BASE_MSGS: { key: MsgTone; label: string; text: string }[] = [
  { key: 'success', label: '成功', text: '运单 YB202610260001 已创建' },
  { key: 'primary', label: '信息', text: '已切换至华东区域数据视图' },
  { key: 'warning', label: '警告', text: '当前筛选条件下有 6 条记录未同步' },
  { key: 'danger', label: '错误', text: '导入失败：第 12 行手机号格式不正确' },
  { key: 'loading', label: '加载中', text: '正在生成对账单，请稍候' },
]

const ACTION_MSG = {
  text: '已将 24 条运单分配至杭州分拨中心',
  action: '撤销',
}

const SIZE_ROWS = [
  { item: '高度', spec: '40px', usage: '单行文字固定 40px，多行时随内容增高，上下内边距 10px' },
  { item: '宽度', spec: '自适应', usage: '内容宽度，最大 480px，超出时文字折行' },
  { item: '图标', spec: '20px', usage: '与文字间距 8px，颜色取对应语义色；加载态为 18px 圆环、3px 描边，居中落在 20px 图标位内' },
  { item: '字号', spec: '14px / 400', usage: '使用正文文字色，常规字重' },
  { item: '圆角 / 阴影', spec: '6px / shadow-toast', usage: '白底 + 1px 中性边框' },
  { item: '位置 / 间距', spec: '顶部居中 24px / 8px', usage: '多条提示纵向堆叠，最新一条在最上方' },
]

const TOKEN_ROWS = [
  { tone: '信息', icon: 'color-primary-solid' },
  { tone: '成功', icon: 'color-success-solid' },
  { tone: '警告', icon: 'color-warning-solid' },
  { tone: '错误', icon: 'color-danger-solid' },
]

const SHARED_TOKENS = [
  { name: '容器背景', token: 'color-bg-white' },
  { name: '容器边框', token: 'color-border-2' },
  { name: '正文文字', token: 'color-text-1' },
  { name: '操作文字', token: 'color-primary-text' },
  { name: '关闭图标', token: 'color-text-3' },
]

const NOTES = [
  '全局提示用于操作结果的轻量反馈，默认 3 秒自动消失；包含撤销等操作时可延长到 5 秒。',
  '提示出现在页面顶部居中，不遮挡顶部导航与页面标题，同一时刻最多堆叠 3 条。',
  '同一操作只提示一次，不重复弹出；连续操作按顺序堆叠，最新一条在最上方。',
  '提示文案只描述结果与下一步，不超过 24 字，不使用感叹号与表情。',
  '颜色只表达语义：成功用绿、错误用红、警告用黄，信息类使用品牌色，加载中使用品牌色旋转图标。',
  '错误提示需要给出可执行的修正方式，例如“第 12 行手机号格式不正确”，而不是“操作失败”。',
  '全局提示不承载需要用户确认的操作；需要确认时使用居中弹窗。',
]

const ALL_TOKENS = [
  ...primarySemanticTokens,
  ...successSemanticTokens,
  ...warningSemanticTokens,
  ...dangerSemanticTokens,
]

function tokenValue(token: string): string {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function MsgIcon({ tone }: { tone: MsgTone }) {
  if (tone === 'loading') {
    return <span className="msg-spinner" aria-hidden="true" />
  }
  return <StatusIcon tone={tone} />
}

type LiveToast = {
  id: number
  tone: MsgTone
  text: string
  action?: string
}

export default function MessagePage() {
  const [toasts, setToasts] = useState<LiveToast[]>([])
  const nextId = useRef(1)
  const timers = useRef<number[]>([])

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  function removeToast(id: number) {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }

  function pushToast(tone: MsgTone, text: string, action?: string) {
    const id = nextId.current
    nextId.current += 1
    setToasts((prev) => [{ id, tone, text, action }, ...prev].slice(0, 3))
    const duration = action ? 5000 : 3000
    timers.current.push(window.setTimeout(() => removeToast(id), duration))
  }

  return (
    <div className="page">
      <PageHeader
        title="全局提示"
        description="在页面顶部居中提示操作结果，自动消失。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">交互演示</h2>
          <p className="section-desc">
            点击按钮触发真实的全局提示：从页面顶部居中弹出，默认 3 秒自动消失，带操作时延长到 5 秒，最多同时堆叠 3 条。
          </p>
        </div>
        <div className="demo-panel">
          <div className="fb-action-row">
            {BASE_MSGS.map((item) => (
              <Button
                type="button"
                variant="primary" size="small"
                key={item.key}
                onClick={() => pushToast(item.key, item.text)}
              >
                {item.label}提示
              </Button>
            ))}
            <Button
              type="button"
              variant="primary" size="small"
              onClick={() => pushToast('success', ACTION_MSG.text, ACTION_MSG.action)}
            >
              带撤销操作
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础类型</h2>
          <p className="section-desc">
            成功、信息、警告、错误与加载中五种状态。文案使用正文文字色，图标使用对应的语义色。
          </p>
        </div>
        <div className="demo-panel">
          <div className="msg-stage">
            <div className="msg-stack">
              {BASE_MSGS.map((item) => (
                <div className={`msg is-${item.key}`} key={item.key}>
                  <span className="msg-icon">
                    <MsgIcon tone={item.key} />
                  </span>
                  <span className="msg-text">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">带操作与关闭</h2>
          <p className="section-desc">
            需要可逆操作时提供一个文字按钮；需要保留较长时间时提供关闭按钮，两者都使用辅助色，不与语义色冲突。
          </p>
        </div>
        <div className="demo-panel">
          <div className="msg-stage is-tight">
            <div className="msg-stack">
              <div className="msg is-success">
                <span className="msg-icon">
                  <MsgIcon tone="success" />
                </span>
                <span className="msg-text">{ACTION_MSG.text}</span>
                <button type="button" className="msg-action">
                  {ACTION_MSG.action}
                </button>
              </div>
              <div className="msg is-danger">
                <span className="msg-icon">
                  <MsgIcon tone="danger" />
                </span>
                <span className="msg-text">对账单生成失败，请稍后重试</span>
                <button type="button" className="msg-close" aria-label="关闭提示">
                  <svg viewBox="0 0 12 12" width="14" height="14" fill="none" aria-hidden="true">
                    <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">结构为图标、文案与可选操作，容器尺寸随内容自适应。</p>
        </div>
        <SpecTable
          head={['项目', '规格', '说明']}
          cellClass={['td-strong', 'td-strong mono', 'td-muted']}
          rows={SIZE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">容器与文字共用一组中性色，只有图标按语义取色。</p>
        </div>
        <SpecTable
          head={['语义', '图标颜色']}
          cellClass={['td-strong', undefined]}
          rows={TOKEN_ROWS.map((row) => ({
            key: row.tone,
            cells: [
              row.tone,
              <span className="table-color" key={row.icon}>
                <span className="table-swatch" style={{ background: tokenValue(row.icon) }} aria-hidden="true" />
                <span className="mono">{row.icon}</span>
              </span>,
            ],
          }))}
        />
        <div className="msg-token-second">
          <SpecTable
            head={['容器与文字', '变量', '色值']}
            cellClass={['td-strong', 'mono', undefined]}
            rows={SHARED_TOKENS.map((item) => ({
              key: item.token,
              cells: [
                item.name,
                item.token,
                <span className="table-color" key={item.token}>
                  <span className="table-swatch" style={{ background: tokenValue(item.token) }} aria-hidden="true" />
                </span>,
              ],
            }))}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与轻提示</h2>
          <p className="section-desc">两者都用于反馈操作结果，但承载的信息量不同，不要互相替代。</p>
        </div>
        <SpecTable
          head={['对比项', '全局提示', '轻提示']}
          cellClass={[undefined, undefined, 'td-muted']}
          rows={[
            { key: '位置', cells: ['位置', '页面顶部居中', '页面底部居中'] },
            { key: '同时出现', cells: ['同时出现', '可多条并存，逐条消失', '同一时刻只一条'] },
            { key: '类型', cells: ['类型', '成功、信息、警告、错误、加载中', '成功、失败'] },
            { key: '关闭方式', cells: ['关闭方式', '自动消失，也可手动关闭', '只自动消失'] },
            { key: '适用', cells: ['适用', '需要说明结果、可能连续发生多条', '已生效的即时反馈，不需要解释'] },
          ]}
        />
      </section>
      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">全局提示是轻反馈，不替代页面内的常驻说明。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>

      {toasts.length > 0 && (
        <div className="msg-live-layer" role="status" aria-live="polite">
          {toasts.map((item) => (
            <div className={`msg is-${item.tone}`} key={item.id}>
              <span className="msg-icon">
                <MsgIcon tone={item.tone} />
              </span>
              <span className="msg-text">{item.text}</span>
              {item.action && (
                <button type="button" className="msg-action" onClick={() => removeToast(item.id)}>
                  {item.action}
                </button>
              )}
              <button type="button" className="msg-close" aria-label="关闭提示" onClick={() => removeToast(item.id)}>
                <svg viewBox="0 0 12 12" width="14" height="14" fill="none" aria-hidden="true">
                  <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
