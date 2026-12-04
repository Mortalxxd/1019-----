import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { Loading, Spinner, Tag, Button } from '../components/ds'

const NOTES = [
  '能局部就不要全屏：只有首屏初始化或阻断式等待才使用整页加载，其余场景优先区块或行内。',
  '超过 1 秒的等待必须配一句说明文字，只有图标而无文字的等待会让人怀疑是否卡死。',
  '已知内容结构的加载用骨架屏，未知时长与结构的才用加载提示。',
  '按钮提交时按钮本身进入禁用并显示加载，避免用户重复点击。',
]

const SIZES = [
  { size: 'sm' as const, label: '小 · 14', usage: '按钮内、表格单元格、行内文字旁' },
  { size: 'default' as const, label: '中 · 18', usage: '卡片局部、弹窗内容区，最常用' },
  { size: 'lg' as const, label: '大 · 26', usage: '整页遮罩、空区块中央' },
]

export default function LoadingPage() {
  const [blockLoading, setBlockLoading] = useState(true)
  const [pageLoading, setPageLoading] = useState(false)
  const [buttonLoading, setButtonLoading] = useState(false)

  const replayBlock = () => {
    setBlockLoading(true)
    window.setTimeout(() => setBlockLoading(false), 1800)
  }

  useEffect(() => {
    const timer = window.setTimeout(() => setBlockLoading(false), 1800)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="page">
      <PageHeader
        title="加载"
        description="表示正在处理，范围越大越阻断用户操作。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">三种粒度</h2>
          <p className="section-desc">
            行内跟随文字、不打断阅读；区块盖住一块内容、页面其余部分仍可操作；整页遮罩阻断全部操作，只用于初始化这类无法并行操作的时刻。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">行内 · 跟随内容</span>
              <div className="demo-row" style={{ alignItems: 'center' }}>
                <Loading loading tip="正在同步运单…" />
                <Button
                  type="button"
                  variant="primary"
                  disabled={buttonLoading}
                  onClick={() => {
                    setButtonLoading(true)
                    window.setTimeout(() => setButtonLoading(false), 1600)
                  }}
                >
                  {buttonLoading && <Spinner size="sm" tone="inherit" label="" />}
                  {buttonLoading ? '提交中' : '点击提交'}
                </Button>
              </div>
            </div>

            <div className="demo-block">
              <span className="demo-label">区块 · 盖住一块内容（示例 1.8 秒后结束）</span>
              <Loading loading={blockLoading} mode="block" tip="正在载入应用列表…" minHeight={140}>
                <div className="demo-loading-target">
                  <p className="demo-hint">这块内容会被半透明遮罩盖住，尺寸不变、布局不跳。</p>
                </div>
              </Loading>
              <div className="demo-row">
                <Button type="button" variant="text" onClick={replayBlock}>
                  重新播放
                </Button>
              </div>
            </div>

            <div className="demo-block">
              <span className="demo-label">整页 · 仅用于阻断式等待</span>
              <div className="demo-row">
                <Button type="button" variant="tertiary" onClick={() => setPageLoading(true)}>
                  触发整页加载
                </Button>
              </div>
              <Loading loading={pageLoading} mode="page" tip="正在初始化工作空间…" />
              {pageLoading && (
                <Button
                  type="button"
                  variant="text"
                  style={{ position: 'fixed', bottom: 'var(--space-8)', left: '50%', zIndex: 1100, transform: 'translateX(-50%)' }}
                  onClick={() => setPageLoading(false)}
                >
                  停止（演示用）
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">场景用法</h2>
          <p className="section-desc">
            加载图标随所处场景调整大小：越小越贴近文字，越大越适合占据一块空白。颜色默认取主题色，落在实色按钮或深色底上时改为跟随周围文字颜色。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            {SIZES.map((item) => (
              <div className="demo-block" key={item.size}>
                <span className="demo-label">{item.label}</span>
                <div className="demo-row" style={{ alignItems: 'center' }}>
                  <Spinner size={item.size} />
                  <span className="demo-hint">{item.usage}</span>
                </div>
              </div>
            ))}
            <div className="demo-block">
              <span className="demo-label">跟随文字颜色</span>
              <div className="demo-row" style={{ alignItems: 'center' }}>
                <span className="ds-loading-inline">
                  <Spinner size="sm" tone="inherit" label="" />
                  读取当前账号权限…
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与骨架屏</h2>
          <p className="section-desc">两者都在表达「还没好」，但提供的信息量不同，选错会让等待显得更长。</p>
        </div>
        <div className="demo-stack">
          <SpecTable
            head={['场景', '推荐做法', '原因']}
            cellClass={[undefined, undefined, 'td-muted']}
            rows={[
              {
                key: '列表、卡片等内容结构已知',
                cells: [
                  '列表、卡片等内容结构已知',
                  <span className="tag tag-blue" key="skeleton">骨架屏</span>,
                  '占位形状本身就是信息，用户能提前理解即将出现什么',
                ],
              },
              {
                key: '提交、保存、删除等操作反馈',
                cells: [
                  '提交、保存、删除等操作反馈',
                  <span className="tag tag-blue" key="inline">行内加载</span>,
                  '范围最小，只锁住被操作的那个按钮或字段',
                ],
              },
              {
                key: '时长与结构都不确定的请求',
                cells: [
                  '时长与结构都不确定的请求',
                  <span className="tag tag-blue" key="block">区块加载</span>,
                  '用一句话说明在等什么，比纯占位更让人安心',
                ],
              },
              {
                key: '首屏初始化、无法并行操作',
                cells: [
                  '首屏初始化、无法并行操作',
                  <span className="tag tag-blue" key="page">整页加载</span>,
                  '此时任何局部操作都没有意义，全屏阻断反而是最清晰的',
                ],
              },
            ]}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">加载提示用错范围，比没有加载提示更糟。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
        <div className="demo-stack" style={{ marginTop: 'var(--space-4)' }}>
          <div className="demo-row">
            <Tag tone="blue">加载只管「还没好」</Tag>
            <Tag tone="green">结果用结果页</Tag>
            <Tag tone="amber">出错用警告提示</Tag>
          </div>
        </div>
      </section>
    </div>
  )
}