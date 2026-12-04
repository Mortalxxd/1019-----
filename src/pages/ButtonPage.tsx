import { useEffect, useRef, useState } from 'react'
import { Button, ButtonGroup, Select, type ButtonSize } from '../components/ds'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import {
  borderColorTokens,
  dangerSemanticTokens,
  fillTokens,
  primarySemanticTokens,
  successSemanticTokens,
  textTokens,
  warningSemanticTokens,
} from '../data/variables'

type ButtonType = 'primary' | 'secondary' | 'tertiary' | 'dashed' | 'text'
type ButtonStatus = 'default' | 'success' | 'warning' | 'danger'

const BUTTON_TYPES: { key: ButtonType; label: string; short: string; description: string; token: string }[] = [
  {
    key: 'primary',
    label: '主要按钮',
    short: '主要',
    description: '用于页面中最主要的操作，同一区域建议只出现一个。',
    token: 'color-primary-solid',
  },
  {
    key: 'secondary',
    label: '次要按钮',
    short: '次要',
    description: '与主要按钮并列的次级操作，用主题色描边表明它是同一组里的第二优先级。',
    token: 'color-primary-border',
  },
  {
    key: 'tertiary',
    label: '三级按钮',
    short: '三级',
    description: '需要明确边界但不抢注意力的操作，如取消、重置、导出。优先级低于次要按钮。',
    token: 'color-border-2',
  },
  {
    key: 'dashed',
    label: '虚线按钮',
    short: '虚线',
    description: '用于添加类操作或弱化的占位入口。',
    token: 'color-border-3',
  },
  {
    key: 'text',
    label: '文字按钮',
    short: '文字',
    description: '用于列表行内操作或低干扰的次级动作。',
    token: 'color-primary-solid',
  },
]

const TYPE_STATES = [
  { key: 'default', label: '默认', className: '', disabled: false },
  { key: 'hover', label: '悬停', className: 'is-hover', disabled: false },
  { key: 'active', label: '按下', className: 'is-active', disabled: false },
  { key: 'disabled', label: '禁用', className: '', disabled: true },
]

const STATUSES: { key: ButtonStatus; label: string; token: string }[] = [
  { key: 'default', label: '常规', token: 'color-primary-solid' },
  { key: 'success', label: '成功', token: 'color-success-solid' },
  { key: 'warning', label: '警告', token: 'color-warning-solid' },
  { key: 'danger', label: '危险', token: 'color-danger-solid' },
]

const STATUS_TYPES: ButtonType[] = ['primary', 'secondary', 'tertiary', 'text']

const SIZES: { key: ButtonSize; label: string; height: string; fontSize: string }[] = [
  { key: 'mini', label: '迷你', height: '24px', fontSize: '14px' },
  { key: 'small', label: '小', height: '28px', fontSize: '14px' },
  { key: 'default', label: '默认', height: '32px', fontSize: '14px' },
  { key: 'large', label: '大', height: '36px', fontSize: '16px' },
]

const TOKEN_ROWS = [
  {
    token: 'color-primary-solid',
    usage: '主要按钮默认背景与描边、虚线按钮悬停文字、次要与文字按钮默认文字（第 9 阶）',
  },
  {
    token: 'color-primary-solid-hover',
    usage: '主要按钮悬停背景、虚线按钮按下文字、次要与文字按钮悬停文字（第 10 阶）',
  },
  { token: 'color-primary-bg-subtle', usage: '次要与文字按钮悬停背景（第 2 阶）' },
  { token: 'color-primary-bg', usage: '次要与文字按钮按下背景（第 3 阶）' },
  { token: 'color-primary-border', usage: '次要按钮默认边框（第 7 阶）' },
  { token: 'color-primary-border-hover', usage: '次要按钮悬停边框（第 8 阶）' },
  { token: 'color-primary-text', usage: '次要与文字按钮按下文字（第 11 阶）' },
  { token: 'color-border-2', usage: '三级按钮边框（中性色第 6 阶，悬停与按下保持不变）' },
  { token: 'color-fill-1', usage: '三级按钮悬停背景' },
  { token: 'color-fill-2', usage: '三级按钮按下背景' },
  { token: 'color-border-3', usage: '虚线按钮默认边框' },
  { token: 'color-success-solid', usage: '成功状态实色背景' },
  { token: 'color-warning-solid', usage: '警告状态实色背景（搭配白色文字）' },
  { token: 'color-danger-solid', usage: '危险状态实色背景' },
]

const NOTES = [
  '同一操作区域内只使用一个主要按钮，其余操作按「次要 → 三级 → 文字」依次降级。',
  '筛选区固定用法：成对出现的「查询 / 重置」——查询用主要按钮，重置用三级（中性描边）按钮，两者都只放文字、不带图标。重置写成文字按钮会被误读为链接；加图标会让两个按钮宽度不等，抢走主要按钮的视觉重量。',
  '次要按钮用主题色描边，三级按钮用中性色描边：两者只差一级优先级，页面里同时出现时次要按钮更醒目。',
  '三级按钮悬停与按下只换填充色，描边始终保持中性色不变——描边一加深就与次要按钮抢层级。',
  '次要、文字按钮的文字按 9 → 10 → 11 阶依次加深：默认第 9 阶、悬停第 10 阶、按下第 11 阶。',
  '文字按钮不占固定高度，悬停色块比文字四周各多 4px，与所在行的文字基线对齐。',
  '虚线按钮默认沿用正文文字色，悬停提到第 9 阶、按下提到第 10 阶，只做弱强调。',
  '状态色优先于按钮类型：成功、警告、危险状态可叠加在任意类型上。',
  '按钮高度与同行的输入框保持一致，默认场景统一使用 32px。',
  '禁用按钮统一使用 40% 整体透明度，保留按钮自身的语义色，不单独指定禁用底色。',
  '加载中的按钮不响应点击，加载文案保持与操作结果一致。',
  '警告实色按钮统一使用白色文字，与成功、危险状态保持一致；该组合对比度约 2.5:1，仅用于短标签并配合图标识别。',
  '成功、危险实色按钮与白色文字对比度约 3.2:1 与 3.9:1，仅满足大字标准，正文级信息改用浅色背景按钮。',
]

const ALL_TOKENS = [
  ...primarySemanticTokens,
  ...successSemanticTokens,
  ...warningSemanticTokens,
  ...dangerSemanticTokens,
  ...fillTokens,
  ...textTokens,
  ...borderColorTokens,
]

function tokenValue(token: string) {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function PlusIcon() {
  return <Icon name="plus" />
}

function DownloadIcon() {
  return <Icon name="download" />
}

function MoreIcon() {
  return <Icon name="more" />
}

function EditIcon() {
  return <Icon name="edit" />
}

function SearchIcon() {
  return <Icon name="search" />
}

function ChevronDownIcon() {
  return <Icon name="chevronDown" />
}

function ArrowLeftIcon() {
  return <Icon name="arrowLeft" />
}

function ArrowRightIcon() {
  return <Icon name="arrowRight" />
}

function StarIcon() {
  return <Icon name="star" />
}

function MessageIcon() {
  return <Icon name="message" />
}

function SettingsIcon() {
  return <Icon name="settings" />
}

export default function ButtonPage() {
  const [loading, setLoading] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(timer.current)
  }, [])

  const triggerLoading = () => {
    if (loading) return
    setLoading(true)
    timer.current = window.setTimeout(() => setLoading(false), 1600)
  }

  return (
    <div className="page">
      <PageHeader
        title="按钮"
        description="发起即时操作，按重要性分主次，全站尺寸一致。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">类型</h2>
          <p className="section-desc">
            按钮分为主要、次要、三级、虚线、文字五种类型，按操作优先级从高到低排列。类型只表达操作优先级，不改变业务语义。
          </p>
        </div>
        <div className="btn-type-list">
          {BUTTON_TYPES.map((type) => (
            <div className="btn-type-item" key={type.key}>
              <div className="btn-type-meta">
                <div className="btn-type-name">
                  {type.label}
                  <span className="mono btn-type-token">{type.token}</span>
                </div>
                <p className="btn-type-desc">{type.description}</p>
              </div>
              <div className="btn-state-row">
                {TYPE_STATES.map((state) => (
                  <div className="btn-state-cell" key={state.key}>
                    <Button variant={type.key} className={state.className || undefined} disabled={state.disabled}>
                      {type.short}
                    </Button>
                    <span className="btn-state-label">{state.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">图标</h2>
          <p className="section-desc">
            图标可以单独使用，也可以与文字组合。仅设置图标时，按钮宽高相等，图标尺寸随按钮尺寸变化。图标按钮的图形与文字统一使用主题色第 9 阶。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-demo-row">
            <Button type="button" variant="primary">
              <PlusIcon />
              新建
            </Button>
            <Button type="button" variant="primary" shape="circle" aria-label="新建">
              <PlusIcon />
            </Button>
            <Button type="button" variant="tertiary">
              <DownloadIcon />
              下载
            </Button>
            <Button type="button" variant="secondary" shape="circle" aria-label="搜索">
              <SearchIcon />
            </Button>
            <Button type="button" variant="text">
              <EditIcon />
              编辑
            </Button>
            <Button type="button" variant="dashed" shape="circle" aria-label="更多">
              <MoreIcon />
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">形状</h2>
          <p className="section-desc">
            默认为长方形；全圆角用于强调轻量操作；圆形只用于纯图标按钮，不承载文字。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-demo-row">
            <div className="btn-state-cell">
              <Button type="button" variant="primary">
                长方形
              </Button>
              <span className="btn-state-label">方形 · 默认</span>
            </div>
            <div className="btn-state-cell">
              <Button type="button" variant="primary" shape="round">
                全圆角
              </Button>
              <span className="btn-state-label">全圆角 · 4px 圆角改为全圆角</span>
            </div>
            <div className="btn-state-cell">
              <Button type="button" variant="primary" shape="circle" aria-label="新建">
                <PlusIcon />
              </Button>
              <span className="btn-state-label">圆形 · 宽高相等</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸</h2>
          <p className="section-desc">
            高度分别为 24px、28px、32px、36px；四个尺寸的字号统一为 14px，只通过高度与内边距区分。默认尺寸为中，表格内操作优先使用迷你或小尺寸。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-size-row">
            {SIZES.map((size) => (
              <div className="btn-state-cell" key={size.key}>
                <Button variant="primary" size={size.key}>
                  {size.label}
                </Button>
                <span className="btn-size-label">
                  {size.label}
                  <span className="mono">
                    {size.height} · {size.fontSize}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">状态</h2>
          <p className="section-desc">
            成功、警告、危险三种状态可与按钮类型同时生效，优先级高于类型本身的颜色。
          </p>
        </div>
        <div className="btn-status-list">
          {STATUSES.map((status) => (
            <div className="btn-status-row" key={status.key}>
              <div className="btn-status-meta">
                <span className="btn-status-name">{status.label}</span>
                <span className="mono btn-type-token">{status.token}</span>
              </div>
              <div className="btn-demo-row">
                {STATUS_TYPES.map((type) => {
                  const label = BUTTON_TYPES.find((item) => item.key === type)?.short ?? type
                  return (
                    <Button variant={type} tone={status.key} key={type}>
                      {label}
                    </Button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">禁用</h2>
          <p className="section-desc">
            禁用态统一使用 40% 整体透明度，保留按钮类型与状态自身的语义色，不额外指定禁用底色。
          </p>
        </div>
        <div className="btn-status-list">
          {STATUSES.map((status) => (
            <div className="btn-status-row" key={status.key}>
              <div className="btn-status-meta">
                <span className="btn-status-name">{status.label}</span>
                <span className="mono btn-type-token">disabled</span>
              </div>
              <div className="btn-demo-row">
                {BUTTON_TYPES.map((type) => (
                  <Button variant={type.key} tone={status.key} disabled key={type.key}>
                    {type.short}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">加载中</h2>
          <p className="section-desc">
            提交类操作在等待结果时进入加载态，加载期间不响应点击，按钮宽度保持稳定。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-demo-row">
            <Button variant="primary" loading>
              提交中
            </Button>
            <Button variant="secondary" loading>
              加载中
            </Button>
            <Button variant="dashed" loading>
              加载中
            </Button>
            <Button variant="primary" shape="circle" loading aria-label="加载中" />
            <Button variant="primary" loading={loading} onClick={triggerLoading}>
              {loading ? '提交中' : '点击体验加载'}
            </Button>
          </div>
          <p className="btn-demo-hint">点击「点击体验加载」查看真实加载过程，约 1.6 秒后恢复。</p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">组合按钮</h2>
          <p className="section-desc">
            同级多项操作可组合展示。组合内按钮共享边框，仅首尾保留圆角，用于批量操作或翻页。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-demo-column">
            <div className="btn-group-row">
              <ButtonGroup>
                <Button type="button" variant="tertiary">
                  发布
                </Button>
                <Button type="button" variant="tertiary" aria-label="更多发布方式">
                  <ChevronDownIcon />
                </Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button type="button" variant="primary">
                  发布
                </Button>
                <Button type="button" variant="primary" aria-label="更多发布选项">
                  <MoreIcon />
                </Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button type="button" variant="secondary">
                  上一页
                </Button>
                <Button type="button" variant="secondary">
                  下一页
                </Button>
              </ButtonGroup>
            </div>
            <div className="btn-group-row">
              <ButtonGroup>
                <Button type="button" variant="primary" shape="round" aria-label="收藏">
                  <StarIcon />
                </Button>
                <Button type="button" variant="primary" shape="round" aria-label="消息">
                  <MessageIcon />
                </Button>
                <Button type="button" variant="primary" shape="round" aria-label="设置">
                  <SettingsIcon />
                </Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button type="button" variant="primary">
                  <ArrowLeftIcon />
                  上一项
                </Button>
                <Button type="button" variant="primary">
                  下一项
                  <ArrowRightIcon />
                </Button>
              </ButtonGroup>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">筛选区</h2>
          <p className="section-desc">
            列表页筛选行的两个动作按钮固定这一个组合：查询用主要按钮，重置用三级按钮，两者都只放文字。
            上方的下拉与输入框宽度按字段内容定，按钮不跟随拉伸，也不加图标——加了会让两个按钮宽度不等、抢走查询的视觉重量。
          </p>
        </div>
        <div className="btn-demo-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Select
              ariaLabel="按状态筛选"
              placeholder="全部状态"
              options={[{ label: '全部状态', value: '' }, { label: '已发布', value: 'published' }]}
            />
            <Select
              ariaLabel="按来源筛选"
              placeholder="全部来源"
              options={[{ label: '全部来源', value: '' }, { label: '自主搭建', value: 'custom' }]}
            />
            <Button type="button" variant="primary">
              查询
            </Button>
            <Button type="button">重置</Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">长按钮</h2>
          <p className="section-desc">按钮宽度随容器自适应，用于表单提交、登录或窄屏页面中的整行操作。</p>
        </div>
        <div className="btn-demo-panel">
          <div className="btn-long-box">
            <Button type="button" variant="primary" long>
              主要按钮
            </Button>
            <Button type="button" variant="secondary" long>
              次要按钮
            </Button>
            <Button type="button" variant="tertiary" long>
              三级按钮
            </Button>
            <Button type="button" variant="dashed" long>
              虚线按钮
            </Button>
            <Button type="button" variant="text" long>
              文字按钮
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">按钮颜色全部引用语义变量，不直接使用 12 阶编号或独立色值。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '按钮中的用途']}
          cellClass={['mono td-strong', undefined, 'td-muted']}
          rows={TOKEN_ROWS.map((row) => {
            const value = tokenValue(row.token)
            return {
              key: row.token,
              cells: [
                row.token,
                <span className="btn-token-value" key="value">
                  <span className="btn-token-swatch" style={{ background: value }} aria-hidden="true" />
                  <span className="mono">{value}</span>
                </span>,
                row.usage,
              ],
            }
          })}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">按钮承担操作入口，样式选择应服务于操作优先级，而不是视觉偏好。</p>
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
