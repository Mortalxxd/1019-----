import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import TokenTable from '../components/TokenTable'
import { Menu, Sider, Layout, Space, Tag } from '../components/ds'
import type { MenuItem } from '../components/ds'
import { layoutSizeTokens } from '../data/variables'

const NOTES = [
  '后台页面只保留这一种布局：顶部导航栏 + 左侧边栏 + 内容区，不再新增其他骨架。',
  '顶部导航栏固定 64px、左侧边栏固定 240px，两者在全部业务页面保持一致，不逐页调整。',
  '内容区最大宽度 1200px，桌面端左右留白 40px，超出后居中显示。',
  '页面内区块统一使用 24px 纵向间距，区块内边距使用 16px 或 20px。',
  '侧边目录在每个断点都保持可收起，收起后内容区自适应撑满。',
  '内容区只出现一个主标题，标题之下按“概览 → 明细 → 操作”的顺序组织。',
  '导航层级（顶部一级目录、左侧一二级目录、内容区页签）的尺寸与状态口径统一在「菜单」页维护，布局页只负责骨架。',
]

const LAYOUT_MENU: MenuItem[] = [
  {
    key: 'ops',
    label: '运营管理',
    icon: 'package',
    children: [
      { key: 'ops-order', label: '工单中心' },
      { key: 'ops-dispatch', label: '派单调度' },
    ],
  },
  { key: 'vehicle', label: '车辆档案', icon: 'truck' },
  { key: 'stats', label: '统计分析', icon: 'chart-bar' },
]

export default function LayoutPage() {
  const [collapsed, setCollapsed] = useState(false)
  const [active, setActive] = useState('ops-order')

  return (
    <div className="page">
      <PageHeader
        title="布局"
        description="后台页面的固定骨架，所有业务页共用一套。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">布局骨架</h2>
          <p className="section-desc">
            骨架由「外壳 + 侧栏 + 内容」三件组成：侧栏固定宽度、可收起，内容区自适应。后台页面只允许这一种骨架，不再逐页另搭。
          </p>
        </div>
        <div className="demo-panel">
          <Layout hasSider className="ds-layout-demo">
            <Sider
              width={200}
              collapsed={collapsed}
              collapsible
              onCollapse={setCollapsed}
              ariaLabel="布局示例侧栏"
            >
              {!collapsed && <div className="ds-layout-demo-caption">应用工作空间</div>}
              <Menu
                variant="icon"
                size="sm"
                items={LAYOUT_MENU}
                activeKey={active}
                defaultOpenKeys={['ops']}
                onSelect={setActive}
                ariaLabel="布局示例目录"
              />
            </Sider>
            <div className="ds-layout-demo-main">
              <div className="ds-layout-demo-head">
                <strong>工单中心</strong>
                <Space size="sm">
                  <Tag tone="blue">{collapsed ? '侧栏已收起' : '侧栏已展开'}</Tag>
                  <Tag tone={collapsed ? 'amber' : 'green'}>{collapsed ? 56 : 200}px</Tag>
                </Space>
              </div>
              <div className="ds-layout-demo-body">
                内容区宽度随侧栏自动重算，不需要页面自己监听窗口宽度；点右上角的收起按钮看效果。
              </div>
            </div>
          </Layout>
          <p className="demo-hint">
            侧栏宽度只用两档（常规 240px 左右、收起 56px）；同一次会话里保持用户的选择，不要每次进页面都重置。
          </p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">后台布局</h2>
          <p className="section-desc">
            页面自上而下分为顶部导航栏与内容区：顶部导航栏承载品牌标识、一级目录与账号；内容区左侧为一级、二级目录，右侧依次排布页面标题、数据卡片与表格。导航项的交互与状态见「菜单」页。
          </p>
        </div>
        <div className="demo-panel">
          <div
            className="layout-demo-frame"
            role="img"
            aria-label="后台布局示意：顶部深色导航栏、左侧目录、右侧内容区（页面标题、数据卡片、表格）"
          >
            <div className="layout-demo-topbar">
              <span className="layout-demo-logo-block" />
              <div className="layout-demo-nav">
                <span className="layout-demo-nav-item is-active" />
                <span className="layout-demo-nav-item" />
                <span className="layout-demo-nav-item" />
              </div>
              <div className="layout-demo-account">
                <span className="layout-demo-avatar" />
                <span className="layout-demo-nav-item is-weak" />
              </div>
            </div>
            <div className="layout-demo-body">
              <div className="layout-demo-sider">
                <span className="layout-demo-sider-group" />
                <span className="layout-demo-sider-item is-child is-active" />
                <span className="layout-demo-sider-item is-child" />
                <span className="layout-demo-sider-item is-child is-narrow" />
                <span className="layout-demo-sider-group" />
                <span className="layout-demo-sider-item is-child" />
                <span className="layout-demo-sider-item is-child is-narrow" />
                <span className="layout-demo-sider-item is-child" />
                <span className="layout-demo-sider-group" />
                <span className="layout-demo-sider-item is-child is-narrow" />
                <span className="layout-demo-sider-item is-child" />
              </div>
              <div className="layout-demo-content">
                <div className="layout-demo-content-head">
                  <span className="layout-demo-line is-title" />
                  <span className="layout-demo-line is-sub" />
                </div>
                <div className="layout-demo-cards">
                  <div className="layout-demo-card">
                    <span className="layout-demo-line is-sub is-narrow" />
                    <span className="layout-demo-line is-value" />
                  </div>
                  <div className="layout-demo-card">
                    <span className="layout-demo-line is-sub is-narrow" />
                    <span className="layout-demo-line is-value" />
                  </div>
                  <div className="layout-demo-card">
                    <span className="layout-demo-line is-sub is-narrow" />
                    <span className="layout-demo-line is-value" />
                  </div>
                  <div className="layout-demo-card">
                    <span className="layout-demo-line is-sub is-narrow" />
                    <span className="layout-demo-line is-value" />
                  </div>
                </div>
                <div className="layout-demo-table">
                  <div className="layout-demo-table-row is-head">
                    <span className="layout-demo-line" />
                    <span className="layout-demo-line" />
                    <span className="layout-demo-line" />
                    <span className="layout-demo-line" />
                  </div>
                  {[0, 1, 2, 3, 4, 5].map((row) => (
                    <div className="layout-demo-table-row" key={row}>
                      <span className="layout-demo-line" />
                      <span className="layout-demo-line" />
                      <span className="layout-demo-line" />
                      <span className="layout-demo-line" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">布局尺寸</h2>
          <p className="section-desc">骨架尺寸在全部业务页面共用，页面内不再自定义导航高度与目录宽度。</p>
        </div>
        <TokenTable items={layoutSizeTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">布局规则</h2>
          <p className="section-desc">骨架尺寸在全部业务页面共用，页面内不再自定义导航高度与目录宽度。</p>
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
