import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Button, Dropdown, DropdownButton, Space, Tag, message, type DropdownItem } from '../components/ds'
import Icon from '../icons'

const ORDER_ROWS = [
  { id: 'YD-20261119-0041', line: '北仑 → 下沙', driver: '王强 · 浙B·8823', status: '在途' },
  { id: 'YD-20261119-0042', line: '北仑 → 柯桥', driver: '李伟 · 浙B·6612', status: '待派车' },
]

const NOTES = [
  '一条菜单不超过 7 项，再多说明这些动作不该挤在同一个入口里，应改为进入详情页处理。',
  '破坏性操作放菜单最末，并用分隔线隔开；危险色只用于「删除 / 作废 / 终止」这类不可逆动作。',
  '下拉菜单只承载「点一下就执行」的动作，不要在里面放输入框、日期选择这类需要填写的控件。',
  '纯图标入口要说清操作对象，例如「运单 YD-0041 更多操作」，读屏时才知道点的是哪一行。',
  '图标位按整组决定：一条菜单全都没有图标时不预留图标位，否则文字左侧会空出一条无意义的留白；只要有一项带图标，整组文字统一对齐到图标位。',
  '菜单面板浮在最上层，所以表格、抽屉、滚动容器里都能正常展开，不会被裁掉。',
  '面板跟着触发器走，但只在触发器可见的滚动区里摆放：触发器被滚出内容区（例如滚到顶栏后面）时面板自动收起，不会飘在顶栏上盖住导航。',
  '同一个菜单里不要混「导航」与「动作」：跳转到别的页面用面包屑或菜单，改变当前页数据用下拉菜单。',
  '选择型菜单（如切换视图）用勾选态表达当前值；如果同时还需要展示选中结果的文字，改用下拉选择器。',
  '悬停展开只用于高频、轻量的菜单；需要看清内容再决策的菜单一律用点击展开，避免鼠标经过就弹一堆。',
]

export default function DropdownPage() {
  const [view, setView] = useState<'list' | 'card' | 'tree'>('list')
  const [hoverOpen, setHoverOpen] = useState(false)

  const actionItems = (row: (typeof ORDER_ROWS)[number]): DropdownItem[] => [
    { key: 'view', label: '查看详情', icon: 'file' },
    { key: 'copy', label: '复制运单号', icon: 'copy', shortcut: 'Ctrl+D' },
    { key: 'trace', label: '查看轨迹', icon: 'flow' },
    { key: 'divider', divider: true },
    { key: 'archive', label: '归档', icon: 'archive', disabled: row.status === '在途' },
    { key: 'void', label: '作废运单', icon: 'ban', danger: true },
  ]

  const basicItems: DropdownItem[] = [
    { key: 'edit', label: '编辑', icon: 'edit' },
    { key: 'duplicate', label: '复制一份', icon: 'copy', shortcut: 'Ctrl+D' },
    { key: 'share', label: '分享给同事', icon: 'share' },
    { key: 'divider', divider: true },
    { key: 'export', label: '导出为 CSV', icon: 'download', disabled: true },
    { key: 'remove', label: '删除', icon: 'trash', danger: true },
  ]

  const viewItems: DropdownItem[] = [
    { key: 'list', label: '列表视图', icon: 'list' },
    { key: 'card', label: '卡片视图', icon: 'grid' },
    { key: 'tree', label: '结构视图', icon: 'sitemap' },
  ]

  const publishItems: DropdownItem[] = [
    { key: 'test', label: '发布到测试环境', icon: 'play' },
    { key: 'prod', label: '发布到正式环境', icon: 'upload' },
    { key: 'divider', divider: true },
    { key: 'schedule', label: '定时发布', icon: 'clock' },
    { key: 'rollback', label: '回滚到上一版本', icon: 'history' },
  ]

  return (
    <div className="page">
      <PageHeader
        title="下拉菜单"
        description="把一个入口下的多个动作收进浮层，用于行内操作收纳。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            最常见的用法是列表行尾的「···」：把查看、复制、归档、作废这类动作收进一个入口。纯图标入口要给无障碍名，并带上业务对象，读屏时才知道操作的是哪一行。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">运单列表 · 行尾更多操作</span>
            <div className="dropdown-demo-table">
              <div className="dropdown-demo-row is-head">
                <span>运单号</span>
                <span>线路</span>
                <span>驾驶员 / 车牌</span>
                <span>状态</span>
                <span>操作</span>
              </div>
              {ORDER_ROWS.map((row) => (
                <div className="dropdown-demo-row" key={row.id}>
                  <span className="mono">{row.id}</span>
                  <span>{row.line}</span>
                  <span>{row.driver}</span>
                  <span>
                    <Tag tone={row.status === '在途' ? 'blue' : 'amber'}>{row.status}</Tag>
                  </span>
                  <span>
                    <Dropdown items={actionItems(row)} ariaLabel={`运单 ${row.id} 更多操作`}>
                      <Button variant="text" size="small" ariaLabel={`运单 ${row.id} 更多操作`}>
                        <Icon name="more" />
                      </Button>
                    </Dropdown>
                  </span>
                </div>
              ))}
            </div>
            <p className="demo-hint">菜单浮在最上层，所以表格横向滚动时依然能正常展开、不会被裁掉。</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">触发方式</h2>
          <p className="section-desc">
            默认点击展开。悬停展开只用于高频、轻量的菜单——鼠标划过就弹出会打断阅读，需要看清内容再决策的菜单必须点击展开。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="lg" wrap>
            <div className="demo-block">
              <span className="demo-label">点击展开（默认）</span>
              <Dropdown items={basicItems} ariaLabel="点击展开的菜单">
                <Button variant="tertiary">
                  更多操作
                  <Icon name="chevronDown" size={14} />
                </Button>
              </Dropdown>
            </div>
            <div className="demo-block">
              <span className="demo-label">悬停展开 · 移开 120ms 后收起</span>
              <Dropdown
                items={basicItems}
                trigger="hover"
                open={hoverOpen}
                onOpenChange={setHoverOpen}
                ariaLabel="悬停展开的菜单"
              >
                <Button variant="secondary">
                  鼠标移入
                  <Icon name="chevronDown" size={14} />
                </Button>
              </Dropdown>
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">摆放位置</h2>
          <p className="section-desc">
            默认贴触发器左下角展开；靠近屏幕右侧时用右对齐，靠近底部时自动翻到上方。翻转是自动的，调用方只需要给出期望方向。
          </p>
        </div>
        <div className="demo-stack">
          <div className="dropdown-placement-grid">
            {(
              [
                { key: 'bottom-start', label: '底部左对齐' },
                { key: 'bottom-end', label: '底部右对齐' },
                { key: 'top-start', label: '顶部左对齐' },
                { key: 'top-end', label: '顶部右对齐' },
              ] as const
            ).map((item) => (
              <div className="demo-block" key={item.key}>
                <span className="demo-label">{item.label}</span>
                <Dropdown items={basicItems} placement={item.key} ariaLabel={item.label}>
                  <Button variant="tertiary" size="small">
                    展开
                    <Icon name="chevronDown" size={14} />
                  </Button>
                </Dropdown>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">菜单项</h2>
          <p className="section-desc">
            一条菜单里可以同时出现图标、快捷键提示、禁用项、危险项与分隔线。图标帮助扫读，快捷键只提示不代按，禁用项要让用户能看出「为什么现在不能点」。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">完整形态 · 「导出为 CSV」因缺少字段而禁用</span>
            <Dropdown items={basicItems} ariaLabel="完整形态菜单">
              <Button variant="tertiary">
                编辑这一行
                <Icon name="chevronDown" size={14} />
              </Button>
            </Dropdown>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">选择型菜单</h2>
          <p className="section-desc">
            切换当前视图、排序方式这类「从固定几项里选一个」的菜单，用勾选态标出当前值。选完菜单自动收起，触发器上的文字保持当前选择。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">视图切换 · 当前为「{view === 'list' ? '列表' : view === 'card' ? '卡片' : '结构'}视图」</span>
            <Dropdown
              items={viewItems.map((item) => ({
                ...item,
                onSelect: () => {
                  setView(item.key as 'list' | 'card' | 'tree')
                  message.success(`已切换到${item.label}`)
                },
              }))}
              selectedKey={view}
              ariaLabel="切换数据视图"
            >
              <Button variant="secondary" size="small">
                <Icon name={view === 'list' ? 'list' : view === 'card' ? 'grid' : 'sitemap'} size={14} />
                {view === 'list' ? '列表视图' : view === 'card' ? '卡片视图' : '结构视图'}
                <Icon name="chevronDown" size={14} />
              </Button>
            </Dropdown>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">主操作 + 更多</h2>
          <p className="section-desc">
            当页面有一个高频主操作，同时还有几个低频变体，用「主操作 + 更多」把两者拼成一个控件：左侧立刻执行，右侧展开其余方式。主按钮与箭头各自可点，互不干扰。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="lg" wrap>
            <div className="demo-block">
              <span className="demo-label">主要按钮形态</span>
              <DropdownButton
                label="发布"
                onClick={() => message.success('已发布到测试环境')}
                items={publishItems}
                ariaLabel="发布与更多发布方式"
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">次要按钮形态</span>
              <DropdownButton
                label="保存"
                variant="tertiary"
                size="small"
                onClick={() => message.success('已保存草稿')}
                items={[
                  { key: 'copy', label: '保存并复制链接', icon: 'copy' },
                  { key: 'template', label: '另存为模板', icon: 'file' },
                  { key: 'divider', divider: true },
                  { key: 'discard', label: '放弃修改', icon: 'close', danger: true },
                ]}
                ariaLabel="保存与更多保存方式"
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">禁用形态</span>
              <DropdownButton label="发布" disabled items={publishItems} ariaLabel="发布（禁用）" />
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">账号菜单</h2>
          <p className="section-desc">
            右上角账号菜单是下拉菜单的另一个常见位置。底部可以固定一段说明或一个跳转入口，它不参与键盘上下移动，也不会被当成菜单项执行。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">头像触发 · 底部固定「账号设置」</span>
            <Dropdown
              ariaLabel="账号菜单"
              footer={
                <button type="button" className="dropdown-demo-footer-link">
                  账号设置与安全
                </button>
              }
              items={[
                { key: 'profile', label: '个人资料', icon: 'user' },
                { key: 'switch', label: '切换工作空间', icon: 'grid', shortcut: 'Ctrl+W' },
                { key: 'divider', divider: true },
                { key: 'theme', label: '外观：跟随系统', icon: 'settings' },
                { key: 'logout', label: '退出登录', icon: 'logout', danger: true },
              ]}
            >
              <span className="dropdown-demo-avatar">林</span>
            </Dropdown>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">四者都能弹出浮层，但承载的内容完全不同，选错会让用户不知道该「选」还是该「点」。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">下拉菜单</Tag>
              <span className="demo-hint">点一下就执行的动作清单，如行尾「···」、发布方式</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">下拉选择</Tag>
              <span className="demo-hint">从一组值里选一个填进表单，选中结果会回填到输入框</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">气泡</Tag>
              <span className="demo-hint">展示一段只读说明或补充信息，不承载动作</span>
            </Space>
            <Space size="sm">
              <Tag tone="purple">菜单</Tag>
              <span className="demo-hint">全局或侧边的导航结构，切换的是所在页面</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">下拉菜单省空间，代价是把动作藏了一层。</p>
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
