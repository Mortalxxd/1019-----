import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Space, Tabs, Tag } from '../components/ds'

const NOTES = [
  '页签用于「同一对象的不同视图」；对象变了（换了一条运单）应该跳页面，而不是在页签里换内容。',
  '数量控制在 7 个以内，超出的部分合并为「更多」下拉；页签文字 2–6 个字，不换行、不缩写。',
  '三种形态选一种用到底：列表视图切换用下划线，详情页分区用卡片式，时间粒度切换用胶囊分段。',
  '页签切换必须有过渡动效——指示条横向滑到新位置，内容区同步淡入，避免「闪一下」的断裂感。',
]

const VIEW_TABS = [
  { key: 'all', label: '全部运单', badge: 128 },
  { key: 'running', label: '在途', badge: 46 },
  { key: 'done', label: '已完成', badge: 82 },
  { key: 'abnormal', label: '异常', badge: 3, disabled: true },
]

export default function TabsPage() {
  const [line, setLine] = useState('all')
  const [card, setCard] = useState('base')
  const [segment, setSegment] = useState('day')
  const [terminal, setTerminal] = useState('pc')
  const [panelTab, setPanelTab] = useState('components')
  const [sideTab, setSideTab] = useState('basic')

  return (
    <div className="page">
      <PageHeader
        title="页签"
        description="在同一页面内切换视图，三种形态按场景择一。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">三种形态</h2>
          <p className="section-desc">
            下划线用于列表视图切换，卡片式用于详情页分区，胶囊分段用于时间粒度这类短选项切换。三者的指示条都是同一个滑块，切换时横向滑动而不是淡入淡出。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">下划线 · 列表视图切换</span>
              <Tabs items={VIEW_TABS} value={line} onChange={setLine} ariaLabel="运单视图" />
            </div>
            <div className="demo-block">
              <span className="demo-label">卡片式 · 详情页分区</span>
              <Tabs
                variant="card"
                value={card}
                onChange={setCard}
                ariaLabel="运单详情分区"
                items={[
                  { key: 'base', label: '基本信息' },
                  { key: 'fee', label: '费用明细' },
                  { key: 'track', label: '运输轨迹' },
                  { key: 'log', label: '操作记录' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">胶囊分段 · 时间粒度</span>
              <Tabs
                variant="segment"
                value={segment}
                onChange={setSegment}
                ariaLabel="统计粒度"
                items={[
                  { key: 'day', label: '今日' },
                  { key: 'week', label: '本周' },
                  { key: 'month', label: '本月' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">胶囊分段 · 纯图标（终端 / 视图切换）</span>
              <Tabs
                variant="segment"
                value={terminal}
                onChange={setTerminal}
                ariaLabel="预览终端"
                items={[
                  { key: 'pc', icon: 'device-desktop', ariaLabel: 'PC 预览' },
                  { key: 'mobile', icon: 'device-mobile', ariaLabel: '手机预览' },
                ]}
              />
              <span className="demo-hint">选项只有图标时必须给无障碍名称，鼠标悬停显示同名提示</span>
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">面板内页签</h2>
          <p className="section-desc">
            页签放进面板里要降一档：行内小号用于面板顶部的二级切换（组件库 / 页面大纲、属性 / 高级），竖排用于设置类页面的左侧分组。两者仍然是同一套页签；横向仍然用滑动指示条，竖排改用选中底色（滑动条在竖排里会被选中底色压住）。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">行内小号 · 面板顶部二级切换</span>
              <Tabs
                size="sm"
                value={panelTab}
                onChange={setPanelTab}
                ariaLabel="面板二级切换"
                items={[
                  { key: 'components', label: '组件库' },
                  { key: 'outline', label: '页面大纲' },
                ]}
              />
              <span className="demo-hint">高 32px，比页面级页签矮一档，间距同步收紧</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">竖排 · 左侧分组导航</span>
              <div style={{ width: 176 }}>
                <Tabs
                  vertical
                  value={sideTab}
                  onChange={setSideTab}
                  ariaLabel="设置分组"
                  items={[
                    { key: 'basic', label: '基础设置' },
                    { key: 'notify', label: '消息通知' },
                    { key: 'print', label: '打印设置' },
                    { key: 'permission', label: '权限设置' },
                  ]}
                />
              </div>
              <span className="demo-hint">选中项带底色，切换时底色淡入</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">徽标与禁用项</h2>
          <p className="section-desc">
            数量挂在页签文字后面，切换时指示条宽度跟着变；禁用项保留位置、降低对比，说明「这个视图当前不可用」而不是不存在。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">带数量</span>
              <Tabs items={VIEW_TABS.slice(0, 3)} value={line === 'abnormal' ? 'all' : line} onChange={setLine} ariaLabel="带数量" />
              <span className="demo-hint">当前视图：{line}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">含禁用项</span>
              <Tabs items={VIEW_TABS} value={line} onChange={setLine} ariaLabel="含禁用项" />
              <span className="demo-hint">「异常」当前无数据，保持可见但不可切换</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与内容区</h2>
          <p className="section-desc">
            页签下方的内容区继承页签的上下文，标题不重复页签名；内容区高度变化时页面整体滚动，页签行不吸顶。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Tabs
              value={card}
              onChange={setCard}
              ariaLabel="与内容区配合"
              items={[
                { key: 'base', label: '基本信息' },
                { key: 'fee', label: '费用明细' },
              ]}
            />
            <Space direction="vertical" size="sm">
              <span className="demo-hint">
                当前分区：{card === 'base' ? '基本信息' : '费用明细'}
              </span>
              <Space size="sm">
                <Tag tone="blue">页签只切视图</Tag>
                <span className="demo-hint">不承担跳转，不改变 URL 之外的上下文</span>
              </Space>
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">页签是并列关系，步骤条才是先后关系。</p>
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
