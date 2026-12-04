import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, IconPicker, Input, Space, Tag } from '../components/ds'
import Icon from '../icons'

const NOTES = [
  '触发器收起后只显示图标本身，图标含义靠上下文（菜单名、应用名）承担；脱离上下文要补文字说明，别指望用户认得图形。',
  '候选图标要挑「一类东西里选一个」的集合，例如门户菜单图标、应用图标；把整个图标库塞进浮层会让选择变成翻找。',
  '宫格每格只放图标，中文名走悬停提示与读屏名；需要长期辨认的场景（如后台配置表）改成图标 + 文字两列的用法。',
  '浮层里必须带搜索：超过 20 个候选就得让人按名字或中文名缩小范围，而不是滚动。',
  '未选图标时触发器显示占位文字；不要用第一个候选图标冒充默认值，否则用户以为已经选过了。',
  '图标不承担状态语义：同一份菜单里不要用图标颜色区分可用与禁用，那是标签和文字的职责。',
]

/** 门户菜单图标：目录、文件、数据、图表、物流、人员、票据、通讯 */
const PORTAL_ICON_OPTIONS = [
  'clipboard-list',
  'settings',
  'archive',
  'compass',
  'file-text',
  'file',
  'folder',
  'database',
  'file-analytics',
  'server',
  'cloud',
  'layout-grid',
  'layout-list',
  'chart-bar',
  'chart-line',
  'chart-pie',
  'chart-area',
  'sitemap',
  'truck',
  'truck-delivery',
  'truck-loading',
  'car',
  'package',
  'box',
  'building-warehouse',
  'map',
  'route',
  'map-pin',
  'gps',
  'road',
  'users',
  'user',
  'building-bank',
  'building',
  'briefcase',
  'coins',
  'ticket',
  'gift',
  'wallet',
  'credit-card',
  'speakerphone',
  'mail',
  'inbox',
  'bell-ringing',
  'book',
  'school',
]

/** 应用图标：只在业务域层面挑一个代表图形，候选故意少 */
const APP_ICON_OPTIONS = ['layout-grid', 'truck', 'package', 'chart-line', 'users', 'building-bank', 'wallet', 'ticket']

export default function IconPickerPage() {
  const [menuIcon, setMenuIcon] = useState('file-text')
  const [appIcon, setAppIcon] = useState('truck')
  const [emptyIcon, setEmptyIcon] = useState('')

  return (
    <div className="page">
      <PageHeader
        title="图标选择器"
        description="从一个固定图标集合里选一个，用于给菜单、应用配图形。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            点触发器展开宫格 → 顶部输入图标名或中文名缩小范围 → 点一格即选中并收起。宫格里只有图形，悬停能看到中文名；键盘用方向键在格子里走，回车选中，Esc 收起。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 已选一个图标（点击展开）</span>
              <IconPicker ariaLabel="菜单图标" options={PORTAL_ICON_OPTIONS} value={menuIcon} onChange={setMenuIcon} />
              <span className="demo-hint">
                当前值：<code>{menuIcon}</code>
              </span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 还没选 · 显示占位</span>
              <IconPicker ariaLabel="应用图标" options={APP_ICON_OPTIONS} value={emptyIcon} onChange={setEmptyIcon} />
              <span className="demo-hint">未选时不预填任何图标，避免「看起来已经选过」</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">门户菜单</h2>
          <p className="section-desc">
            菜单图标是图标选择器最典型的落点：一个应用里的菜单只有十几项，图标集合按业务域挑好，用户点两下就换完；低代码平台的门户菜单用的是同一套候选。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">菜单项「离职申请」· 图标一栏</span>
            <div className="demo-row">
              <IconPicker
                ariaLabel="离职申请的图标"
                options={PORTAL_ICON_OPTIONS}
                value={menuIcon}
                onChange={setMenuIcon}
              />
              <span className="demo-hint">收起后只留图形，左侧菜单里与菜单名并排出现</span>
            </div>
            <span className="demo-label">放进菜单列表后的样子</span>
            <div className="demo-row">
              <Space size="sm">
                <Icon name={menuIcon || 'file-text'} size={16} />
                <span>离职申请</span>
                <Tag tone="blue">页面</Tag>
              </Space>
              <Space size="sm">
                <Icon name="clipboard-list" size={16} />
                <span>入职邀请与材料提交</span>
                <Tag tone="blue">页面</Tag>
              </Space>
              <Space size="sm">
                <Icon name="folder" size={16} />
                <span>人事档案</span>
                <Tag>目录</Tag>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单对齐</h2>
          <p className="section-desc">
            应用级图标候选要更少：一两屏之内挑完，别让人为了一个装饰性图形翻三页。与输入框并排时，触发器与输入框同高、同圆角，标签位置一致。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Form layout="vertical">
              <FormItem label="应用名称">
                <Input defaultValue="运输企业人事管理" />
              </FormItem>
              <FormItem label="应用图标" hint="用于工作台卡片与应用切换列表">
                <IconPicker ariaLabel="应用图标" options={APP_ICON_OPTIONS} value={appIcon} onChange={setAppIcon} columns={6} />
              </FormItem>
            </Form>
            <span className="demo-hint">候选只有 8 个时把列数收到 6 列，宫格不会拖成一条长条</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三件事都与「图标」有关，但解决的不是同一个问题。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">图标选择器</Tag>
            <span className="demo-hint">给有名字的对象配一个图形，如菜单图标、应用图标</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">图标库</Tag>
            <span className="demo-hint">查某个图标长什么样、叫什么名字，如设计规范 → 图标</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">下拉选择</Tag>
            <span className="demo-hint">从一组「文字选项」里选一个，如所属目录、可访问角色</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">图标是记忆锚点，不是信息本身。</p>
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
