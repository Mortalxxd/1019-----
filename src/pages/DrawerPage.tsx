import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import CloseIcon from '../components/CloseIcon'
import SpecTable from '../components/SpecTable'
import { Select, Button } from '../components/ds'
import { ORDER_STATUSES, TRANSFER_CENTERS, TRANSPORT_TYPES } from '../data/selectOptions'
import { backgroundTokens, borderColorTokens, fillTokens, textTokens } from '../data/variables'
import { useClosingTransition } from '../utils/useClosingTransition'

const SIZE_ROWS = [
  { item: '宽度', spec: '320 / 420 / 560', usage: '窄抽屉放筛选与说明，默认 420，宽抽屉放表格与多列表单' },
  { item: '高度', spec: '100vh', usage: '从顶部导航下方到底部，不覆盖顶部栏' },
  { item: '头部高度', spec: '56px', usage: '标题 17px / 600，描述 14px，底部 1px 分割线；关闭按钮 28×28 搭配 20×20 图标' },
  { item: '内容内边距', spec: '16px 20px', usage: '表单纵向间距 16px，分组之间 24px' },
  { item: '底部操作区', spec: '64px', usage: '右对齐，主操作在右，取消在左，顶部 1px 分割线' },
  { item: '圆角 / 阴影', spec: '左侧 0 / shadow-hover', usage: '抽屉贴边，仅左侧显示阴影与 1px 边框' },
  { item: '遮罩', spec: 'color-mask', usage: '覆盖内容区、自带滚动承接，滚动不传给内容区；打开抽屉不改变页面滚动条，点击遮罩触发关闭前需确认是否有未保存内容' },
  {
    item: '展开 / 收起动效',
    spec: '0.24s ease',
    usage: '从右侧滑入、向右滑出，遮罩同步淡入淡出；收起动画播完才卸载，任一关闭方式（按钮 / Esc / 遮罩）都走同一动效',
  },
]

const TOKEN_ROWS = [
  { name: '抽屉背景', token: 'color-bg-white' },
  { name: '遮罩', token: 'color-mask' },
  { name: '边框 / 分割线', token: 'color-border-2' },
  { name: '标题文字', token: 'color-text-1' },
  { name: '描述文字', token: 'color-text-3' },
  { name: '关闭图标', token: 'color-text-2-weak' },
  { name: '内容区背景', token: 'color-bg-1' },
]

const NOTES = [
  '抽屉从右侧滑入，宽度不超过视口宽度的 90%，窄屏下自动占满可用宽度。',
  '抽屉用于在同一页面内完成局部任务，不打断用户对列表上下文的感知；需要中断式确认时使用居中弹窗。',
  '同一时刻只允许一个抽屉打开，抽屉内不再嵌套抽屉或弹窗。',
  '头部固定标题与关闭按钮，内容区独立滚动，底部操作区常驻可见，不随内容滚动。',
  '关闭方式包含关闭按钮、取消按钮、Esc 与点击遮罩；表单有改动时先弹出确认。',
  '主操作只保留一个，放在底部操作区最右侧，使用主按钮；取消使用次级按钮。',
  '抽屉背景、边框、遮罩与文字颜色全部取自中台色彩，不单独定义透明度。',
]

const ALL_TOKENS = [...backgroundTokens, ...fillTokens, ...textTokens, ...borderColorTokens]

function tokenValue(token: string): string {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function DrawerForm({ onClose }: { onClose: () => void }) {
  return (
    <>
      <div className="drw-head">
        <div className="drw-head-text">
          <h3 className="drw-title">新建运单</h3>
          <p className="drw-desc">填写基础信息后提交，系统自动分配分拨中心。</p>
        </div>
        <button type="button" className="drw-close" aria-label="关闭抽屉" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="drw-body">
        <div className="drw-field">
          <span className="drw-label">客户名称</span>
          <div className="inp">
            <input type="text" defaultValue="杭州云通物流有限公司" aria-label="客户名称" />
          </div>
        </div>
        <div className="drw-field">
          <span className="drw-label">运输类型</span>
          <Select options={TRANSPORT_TYPES} defaultValue="整车运输" visualState="focus" ariaLabel="运输类型" />
        </div>
        <div className="drw-field">
          <span className="drw-label">提货地址</span>
          <div className="inp">
            <input type="text" placeholder="请输入详细地址" aria-label="提货地址" />
          </div>
        </div>
        <div className="drw-field">
          <span className="drw-label">备注</span>
          <div className="inp">
            <input type="text" placeholder="选填，最多 100 字" aria-label="备注" />
          </div>
        </div>
      </div>
      <div className="drw-foot">
        <Button type="button" variant="tertiary" onClick={onClose}>
          取消
        </Button>
        <Button type="button" variant="primary" onClick={onClose}>
          提交
        </Button>
      </div>
    </>
  )
}

export default function DrawerPage() {
  const [open, setOpen] = useState(false)
  const { closing, startClosing, cancelClosing, endClosing } = useClosingTransition(() => setOpen(false))

  const openDrawer = () => {
    cancelClosing()
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') startClosing()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, startClosing])

  return (
    <div className="page">
      <PageHeader
        title="抽屉弹窗"
        description="从页面右侧滑入，用于不离开列表时完成局部任务。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">交互演示</h2>
          <p className="section-desc">
            点击按钮从右侧滑入真实抽屉，遮罩覆盖全屏；关闭按钮、取消、提交、Esc 与点击遮罩都可以退出。
          </p>
        </div>
        <div className="demo-panel">
          <div className="fb-action-row">
            <Button type="button" variant="primary" size="small" onClick={openDrawer}>
              打开右侧抽屉
            </Button>
            <span className="fb-action-hint">抽屉宽度 420，贴右显示，内容区独立滚动。</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础抽屉</h2>
          <p className="section-desc">
            左侧遮罩压暗页面，抽屉白底贴右，头部放标题与关闭，内容区可滚动，底部常驻取消与主操作。
          </p>
        </div>
        <div className="demo-panel">
          <div className="drw-stage">
            <div className="drw-mask" />
            <aside className="drw-panel" aria-label="新建运单抽屉示例">
              <DrawerForm onClose={() => {}} />
            </aside>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">宽度示意</h2>
          <p className="section-desc">
            窄抽屉放筛选与说明，默认宽度放表单，宽抽屉放表格或多列内容。三档宽度各占一行、按实际像素展示，示意区域高度与基础抽屉保持一致。
          </p>
        </div>
        <div className="demo-panel">
          <div className="drw-size-grid">
            <div className="drw-size-item">
              <div className="drw-stage">
                <div className="drw-mask" />
                <aside className="drw-panel is-sm">
                  <div className="drw-head">
                    <div className="drw-head-text">
                      <h3 className="drw-title">筛选</h3>
                    </div>
                    <button type="button" className="drw-close" aria-label="关闭抽屉">
                      <CloseIcon />
                    </button>
                  </div>
                  <div className="drw-body">
                    <div className="drw-field">
                      <span className="drw-label">运单状态</span>
                      <Select options={ORDER_STATUSES} placeholder="全部状态" ariaLabel="运单状态" />
                    </div>
                  </div>
                </aside>
              </div>
              <span className="drw-size-label">
                窄
                <span className="mono">320</span>
              </span>
            </div>
            <div className="drw-size-item">
              <div className="drw-stage">
                <div className="drw-mask" />
                <aside className="drw-panel">
                  <div className="drw-head">
                    <div className="drw-head-text">
                      <h3 className="drw-title">运单详情</h3>
                    </div>
                    <button type="button" className="drw-close" aria-label="关闭抽屉">
                      <CloseIcon />
                    </button>
                  </div>
                  <div className="drw-body">
                    <div className="drw-field">
                      <span className="drw-label">运单编号</span>
                      <div className="inp">
                        <input type="text" defaultValue="YB202610260001" aria-label="运单编号" />
                      </div>
                    </div>
                    <div className="drw-field">
                      <span className="drw-label">收货人</span>
                      <div className="inp">
                        <input type="text" defaultValue="王海" aria-label="收货人" />
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
              <span className="drw-size-label">
                默认
                <span className="mono">420</span>
              </span>
            </div>
            <div className="drw-size-item">
              <div className="drw-stage">
                <div className="drw-mask" />
                <aside className="drw-panel is-lg">
                  <div className="drw-head">
                    <div className="drw-head-text">
                      <h3 className="drw-title">批量分配</h3>
                    </div>
                    <button type="button" className="drw-close" aria-label="关闭抽屉">
                      <CloseIcon />
                    </button>
                  </div>
                  <div className="drw-body">
                    <div className="drw-field">
                      <span className="drw-label">已选 24 条运单，分配至</span>
                      <Select options={TRANSFER_CENTERS} defaultValue="杭州分拨中心" visualState="focus" ariaLabel="分配至" />
                    </div>
                  </div>
                </aside>
              </div>
              <span className="drw-size-label">
                宽
                <span className="mono">560</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">三档宽度共用同一套头部、内容与底部结构。</p>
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
          <p className="section-desc">抽屉不使用功能色，遮罩与层次全部由中性色变量与阴影变量表达。</p>
        </div>
        <SpecTable
          head={['部位', '变量', '色值']}
          cellClass={['td-strong', 'mono', undefined]}
          rows={TOKEN_ROWS.map((row) => ({
            key: row.token,
            cells: [
              row.name,
              row.token,
              <span className="table-color" key={row.token}>
                <span className="table-swatch" style={{ background: tokenValue(row.token) }} aria-hidden="true" />
              </span>,
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">抽屉是局部任务容器，不是第二个页面。</p>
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

      {open && (
        <div
          className={`drw-overlay${closing ? ' is-closing' : ''}`}
          role="presentation"
          onClick={startClosing}
          onAnimationEnd={(event) => {
            if (closing && event.target === event.currentTarget) endClosing()
          }}
        >
          <aside
            className="drw-panel"
            role="dialog"
            aria-modal="true"
            aria-label="新建运单"
            onClick={(event) => event.stopPropagation()}
          >
            <DrawerForm onClose={startClosing} />
          </aside>
        </div>
      )}
    </div>
  )
}
