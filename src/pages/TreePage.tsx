import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import Icon from '../icons'
import { Space, Tag, Tree } from '../components/ds'
import type { TreeNodeData } from '../components/ds'

const ORG_TREE: TreeNodeData[] = [
  {
    key: 'east',
    label: '华东大区',
    extra: '128',
    children: [
      {
        key: 'zj',
        label: '浙江分公司',
        extra: '72',
        children: [
          { key: 'nb', label: '宁波营业部', extra: '40' },
          { key: 'hz', label: '杭州营业部', extra: '32' },
        ],
      },
      {
        key: 'js',
        label: '江苏分公司',
        extra: '56',
        children: [
          { key: 'sz', label: '苏州营业部', extra: '34' },
          { key: 'nj', label: '南京营业部', extra: '22' },
        ],
      },
    ],
  },
  {
    key: 'south',
    label: '华南大区',
    extra: '76',
    children: [
      { key: 'gz', label: '广州分公司', extra: '44' },
      { key: 'sz2', label: '深圳分公司', extra: '32' },
    ],
  },
]

const PERM_TREE: TreeNodeData[] = [
  {
    key: 'waybill',
    label: '运单管理',
    children: [
      { key: 'waybill-view', label: '查看运单' },
      { key: 'waybill-edit', label: '编辑运单' },
      { key: 'waybill-export', label: '导出运单', disabled: true },
    ],
  },
  {
    key: 'dispatch',
    label: '调度中心',
    children: [
      { key: 'dispatch-plan', label: '调度计划' },
      { key: 'dispatch-monitor', label: '在途监控' },
    ],
  },
  { key: 'finance', label: '结算中心' },
]

/** 找到从根到目标节点的路径，用于在页面里回显「我选的是哪一层」 */
function findPath(nodes: TreeNodeData[], key: string, trail: TreeNodeData[] = []): TreeNodeData[] {
  for (const node of nodes) {
    const next = [...trail, node]
    if (node.key === key) return next
    if (node.children) {
      const hit = findPath(node.children, key, next)
      if (hit.length) return hit
    }
  }
  return []
}

const labelOf = (nodes: TreeNodeData[], key: string) =>
  findPath(nodes, key)
    .map((node) => String(node.label))
    .join(' / ')

const NOTES = [
  '树的层级不超过三层，超过说明信息架构需要重排，而不是把树做得更深。',
  '节点右侧的数字是「该节点下的条数」，不是状态；状态用文字色或图标表达。',
  '行内操作（新增 / 编辑 / 删除）悬停或键盘聚焦时才出现，并把右侧计数让出来；编辑与新增用主色、删除用危险色，选中行的图标与展开箭头跟随文字一起变主色，不允许「文字变蓝、图标留灰」。',
  '复选框树用于批量选择，父子节点不做半选联动；勾选与「选中」互不干扰，各管各的动作。',
  '禁用节点保持可见、降低对比，让用户知道「有这个能力但当前没有权限」，不要直接隐藏。',
  '叶子行只在「同层存在可展开的兄弟」时才留出箭头位：那一层全是叶子（如分组目录的页面项）就从图标直接起排，不让每行左边空出 22px 死白；父行自己占了箭头位时子层必须跟着留，否则子行文字会顶到父行文字左边。',
]

export default function TreePage() {
  const [orgKey, setOrgKey] = useState('nb')
  const [opKey, setOpKey] = useState('zj')
  const [permKeys, setPermKeys] = useState<string[]>(['waybill-view', 'dispatch-plan'])
  const [lastAction, setLastAction] = useState('')
  const [dirKey, setDirKey] = useState('p1')
  const [dirNote, setDirNote] = useState('')
  const [dirGroups, setDirGroups] = useState([
    {
      group: '业务办理',
      pages: [
        { key: 'p1', name: '入职邀请与材料提交', icon: 'flow' },
        { key: 'p2', name: '离职申请', icon: 'flow' },
      ],
    },
    { group: '数据看板', pages: [{ key: 'p3', name: '监管指标大屏', icon: 'grid' }] },
  ])

  const path = findPath(ORG_TREE, orgKey)
  const leaf = path[path.length - 1]

  const dirTree: TreeNodeData[] = dirGroups.map((item) => ({
    key: `group:${item.group}`,
    group: true,
    icon: 'folder',
    label: item.group,
    actions: [
      {
        icon: 'edit',
        label: `重命名分组${item.group}`,
        tone: 'primary',
        onClick: () => setDirNote(`重命名分组「${item.group}」（低代码平台里是行内输入框）`),
      },
      {
        icon: 'close',
        label: `删除分组${item.group}`,
        tone: 'danger',
        onClick: () => {
          setDirGroups((prev) => prev.filter((group) => group.group !== item.group))
          setDirNote(`已删除分组「${item.group}」，组内页面回落到默认分组`)
        },
      },
    ],
    children: item.pages.map((page) => ({
      key: page.key,
      icon: page.icon,
      label: page.name,
      actions: [
        { icon: 'edit', label: `编辑${page.name}`, tone: 'primary', onClick: () => setDirNote(`编辑「${page.name}」`) },
      ],
    })),
  }))

  return (
    <div className="page">
      <PageHeader
        title="树"
        description="展开多级数据做单选或勾选，用于组织与权限。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">三层结构</h2>
          <p className="section-desc">
            箭头控制展开，点击节点文字即选中。叶子节点不显示箭头但保留缩进位，保证同层文字左边缘对齐；每一层都带左侧竖线缩进，层级关系一眼可读。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">大区 → 分公司 → 营业部</span>
              <Tree data={ORG_TREE} selected={orgKey} defaultExpandAll onSelect={setOrgKey} />
            </div>
            <div className="demo-block">
              <span className="demo-label">选中结果 · 回显完整路径</span>
              <Space direction="vertical" size="md">
                <Space size="sm" wrap>
                  {path.map((node, index) => (
                    <Space size="sm" key={node.key}>
                      {index > 0 && <span className="demo-hint">/</span>}
                      <Tag tone={index === path.length - 1 ? 'blue' : 'cyan'}>{node.label}</Tag>
                    </Space>
                  ))}
                </Space>
                <Space direction="vertical" size="sm">
                  <span className="demo-hint">所在层级：第 {path.length} 层 / 共 3 层</span>
                  <span className="demo-hint">该节点条数：{String(leaf?.extra ?? '—')}</span>
                  <span className="demo-hint">点左侧任意节点，这里同步显示它挂在谁下面</span>
                </Space>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行内操作</h2>
          <p className="section-desc">
            鼠标悬停或键盘聚焦到某一行时，右侧出现「新增 / 编辑」图标按钮，同时隐藏该行计数给按钮让位；移开即恢复，不长期占用横向空间。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">悬停任意行查看操作按钮</span>
              <Tree
                data={ORG_TREE}
                selected={opKey}
                defaultExpandAll
                onSelect={setOpKey}
                onAdd={(node) => setLastAction(`在「${String(node.label)}」下新增子节点`)}
                onEdit={(node) => setLastAction(`编辑「${String(node.label)}」`)}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">最后触发的操作</span>
              <span className={lastAction ? undefined : 'demo-hint'}>
                {lastAction || '把鼠标移到左侧树的行上，再点 + 或铅笔图标'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">分组目录</h2>
          <p className="section-desc">
            两级结构：分组头只承担归类，<strong>不可选中</strong>、没有展开箭头；页面项才是可选对象。分组头与页面项的行内操作都在悬停时出现，底部统计常驻。页面目录、目录编排这类「分组 + 条目」的场景都用这一形态。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">应用页面目录</span>
              <Tree
                data={dirTree}
                selected={dirKey}
                onSelect={setDirKey}
                footer={
                  <>
                    <Icon name="layers" size={14} />
                    <span>{dirGroups.reduce((sum, item) => sum + item.pages.length, 0)} 个页面</span>
                    <span className="ds-tree-footer-extra">应用内资源</span>
                  </>
                }
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">交互结果</span>
              <span className={dirNote ? undefined : 'demo-hint'}>
                {dirNote || '悬停分组头点铅笔 / 叉号，悬停页面行点铅笔'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">复选框树</h2>
          <p className="section-desc">
            勾选用于批量选择（如批量授权、批量移动）：点击复选框只改勾选集合，点击文字才切换当前选中项，两套状态互不干扰。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">权限树 · 可多选</span>
              <Tree
                data={PERM_TREE}
                checkable
                defaultExpandAll
                checkedKeys={permKeys}
                onCheck={setPermKeys}
                onSelect={() => undefined}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">已勾选 {permKeys.length} 项</span>
              <Space size="sm" wrap>
                {permKeys.length ? (
                  permKeys.map((key) => (
                    <Tag tone="blue" key={key}>
                      {labelOf(PERM_TREE, key)}
                    </Tag>
                  ))
                ) : (
                  <span className="demo-hint">尚未勾选任何节点</span>
                )}
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">节点状态</h2>
          <p className="section-desc">
            可选中、禁用（结构上存在但当前不可用）、叶子（无子节点）三种状态。禁用节点仍可展开查看下级，只是自身不可选中、不可勾选。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">含禁用节点的权限树</span>
            <Tree data={PERM_TREE} checkable defaultExpandAll defaultCheckedKeys={['waybill-view']} />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">空数据</h2>
          <p className="section-desc">没有数据时给出居中提示，不用空白区域占位，也不显示折叠箭头。</p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Tree data={[]} />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">树的复杂度会随层级指数上升，能扁平就不要嵌套。</p>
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
