import { useState } from 'react'
import { Button } from '../components/ds'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import StatusIcon from '../components/StatusIcon'
import SpecTable from '../components/SpecTable'
import {
  dangerSemanticTokens,
  primarySemanticTokens,
  successSemanticTokens,
  warningSemanticTokens,
} from '../data/variables'

type Tone = 'primary' | 'success' | 'warning' | 'danger'

const TONES: { key: Tone; label: string }[] = [
  { key: 'primary', label: '信息' },
  { key: 'success', label: '成功' },
  { key: 'warning', label: '警告' },
  { key: 'danger', label: '危险' },
]

const BASIC_ROWS: { title: string; desc: string }[] = [
  { title: '运单已进入分拨中心', desc: '预计 2 小时后到达末端网点，可在运单详情中查看轨迹。' },
]

const WITH_ACTION_ROWS = [
  { tone: 'warning' as Tone, title: '该客户存在逾期账款', desc: '当前逾期 3 笔，合计 ¥42,800，建议先完成回款再继续派单。' },
  { tone: 'primary' as Tone, title: '新版运单模板已上线', desc: '旧模板将于 10 月 31 日停用，请及时切换，避免影响开单。' },
]

const SIZE_ROWS = [
  { item: '内边距', spec: '12px 16px', usage: '与卡片内边距一致，多行描述时上下保持 12px' },
  { item: '图标', spec: '20px', usage: '与标题首行居中，不随描述行数拉伸' },
  { item: '标题字号', spec: '14px / 500', usage: '正文字号加中黑，单行展示' },
  { item: '描述字号', spec: '14px / 400', usage: '正文字号，行高 1.5，可折行' },
  { item: '圆角 / 边框', spec: '6px / 1px', usage: '中圆角，边框取同色系柔和描边' },
  { item: '图标与文字间距', spec: '8px', usage: '小间距，标题与描述之间 2px' },
]

const TOKEN_ROWS = [
  {
    tone: '信息',
    bg: 'color-primary-bg-subtle',
    border: 'color-primary-border-subtle',
    icon: 'color-primary-solid',
    text: 'color-primary-text-strong',
  },
  {
    tone: '成功',
    bg: 'color-success-bg-subtle',
    border: 'color-success-border-subtle',
    icon: 'color-success-solid',
    text: 'color-success-text-strong',
  },
  {
    tone: '警告',
    bg: 'color-warning-bg-subtle',
    border: 'color-warning-border-subtle',
    icon: 'color-warning-solid',
    text: 'color-warning-text-strong',
  },
  {
    tone: '危险',
    bg: 'color-danger-bg-subtle',
    border: 'color-danger-border-subtle',
    icon: 'color-danger-solid',
    text: 'color-danger-text-strong',
  },
]

const NOTES = [
  '警告提示用于页面内的常驻说明，不自动消失；需要自动消失的短反馈使用全局提示。',
  '颜色只表达语义：成功用绿、警告用黄、危险用红，信息类固定使用品牌色。',
  '同屏只保留一个危险提示，出现多个时合并为一条并汇总影响范围。',
  '标题控制在 20 字以内，描述不超过两行；超出时提供“查看详情”跳转，不在提示内堆叠长文。',
  '可关闭提示的关闭按钮使用同语义的文字色，悬停填充取该色系的浅色背景，不使用中性色，保证在彩色底上始终可见。',
  '带操作的提示最多一个主操作，主操作使用与提示语义一致的主按钮填充色，次要操作使用同语义的低饱和填充按钮。',
  '提示的背景、边框与图标都取同色系功能色，不靠降低透明度造浅底。',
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

function CloseIcon() {
  return <Icon name="close" size={14} />
}

export default function AlertPage() {
  const [closedAlerts, setClosedAlerts] = useState<string[]>([])

  function closeAlert(key: string) {
    setClosedAlerts((prev) => [...prev, key])
  }

  return (
    <div className="page">
      <PageHeader
        title="警告提示"
        description="页面内常驻的说明提示，按业务语义区分轻重缓急。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础类型</h2>
          <p className="section-desc">
            信息、成功、警告与危险四种语义。一行只表达一种语义，浅色底配同色系图标与标题文字。
          </p>
        </div>
        <div className="demo-panel">
          <div className="alert-demo-list">
            {TONES.map((tone) => (
              <div className={`alert is-${tone.key}`} key={tone.key}>
                <span className="alert-icon">
                  <StatusIcon tone={tone.key} />
                </span>
                <div className="alert-body">
                  <p className="alert-title">{tone.label}</p>
                  <p className="alert-desc">{BASIC_ROWS[0].desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">可关闭</h2>
          <p className="section-desc">
            单行说明只保留标题，关闭按钮固定在右侧并与标题首行对齐；点击关闭按钮可真实关闭当前提示，可重置后再次查看。
          </p>
        </div>
        <div className="demo-panel">
          <div className="alert-demo-list">
            {!closedAlerts.includes('import') && (
              <div className="alert is-success">
                <span className="alert-icon">
                  <StatusIcon tone="success" />
                </span>
                <div className="alert-body">
                  <p className="alert-title">批量导入已完成，共 128 条运单</p>
                </div>
                <button type="button" className="alert-close" aria-label="关闭提示" onClick={() => closeAlert('import')}>
                  <CloseIcon />
                </button>
              </div>
            )}
            {!closedAlerts.includes('compare') && (
              <div className="alert is-primary">
                <span className="alert-icon">
                  <StatusIcon tone="primary" />
                </span>
                <div className="alert-body">
                  <p className="alert-title">当前展示的是上月数据，仅供对比参考</p>
                </div>
                <button type="button" className="alert-close" aria-label="关闭提示" onClick={() => closeAlert('compare')}>
                  <CloseIcon />
                </button>
              </div>
            )}
            {closedAlerts.length > 0 && (
              <div>
                <Button
                  type="button"
                  variant="dashed" size="small"
                  onClick={() => setClosedAlerts([])}
                >
                  重置提示
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">带操作</h2>
          <p className="section-desc">
            需要用户处理后继续流程时，在描述下方放置一个操作区。主操作使用与提示语义一致的主按钮填充色，次要操作使用同语义的低饱和填充按钮。
          </p>
        </div>
        <div className="demo-panel">
          <div className="alert-demo-list">
            {WITH_ACTION_ROWS.map((row) => (
              <div className={`alert is-${row.tone}`} key={row.title}>
                <span className="alert-icon">
                  <StatusIcon tone={row.tone} />
                </span>
                <div className="alert-body">
                  <p className="alert-title">{row.title}</p>
                  <p className="alert-desc">{row.desc}</p>
                  <div className="alert-actions">
                    <Button
                      variant="primary"
                      size="small"
                      tone={row.tone === 'primary' ? undefined : row.tone}
                    >
                      立即处理
                    </Button>
                    {/* 提示内的低饱和次要操作：颜色由 .alert-actions .ds-btn-tint 定义，不属于通用按钮类型 */}
                    <Button variant="tertiary" size="small" className={`ds-btn-tint is-${row.tone}`}>
                      稍后提醒
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">四种语义共用同一套尺寸与结构，只有颜色不同。</p>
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
          <p className="section-desc">背景取浅色底，边框取柔和描边，图标取实色，标题取同色系深文字。</p>
        </div>
        <SpecTable
          head={['语义', '背景', '边框', '图标', '标题文字']}
          cellClass={['td-strong', undefined, undefined, undefined, undefined]}
          rows={TOKEN_ROWS.map((row) => ({
            key: row.tone,
            cells: [
              row.tone,
              ...[row.bg, row.border, row.icon, row.text].map((token) => (
                <span className="table-color" key={token}>
                  <span className="table-swatch" style={{ background: tokenValue(token) }} aria-hidden="true" />
                  <span className="mono">{token}</span>
                </span>
              )),
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">提示越少，用户越愿意读；同屏提示不超过两条。</p>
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
    </div>
  )
}
