import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Space, Tag, TreeSelect } from '../components/ds'
import type { TreeNodeData } from '../components/ds'

const REGION_TREE: TreeNodeData[] = [
  {
    key: 'area',
    label: '成都市',
    icon: 'folder',
    children: [
      {
        key: 'area-1',
        label: '锦江区',
        children: [
          { key: 'area-1-1', label: '春熙路街道' },
          { key: 'area-1-2', label: '书院街街道' },
          { key: 'area-1-3', label: '合江亭街道' },
        ],
      },
      {
        key: 'area-2',
        label: '武侯区',
        children: [
          { key: 'area-2-1', label: '浆洗街街道' },
          { key: 'area-2-2', label: '玉林街道' },
        ],
      },
      {
        key: 'area-3',
        label: '双流区',
        children: [
          { key: 'area-3-1', label: '东升街道' },
          { key: 'area-3-2', label: '西航港街道' },
          { key: 'area-3-3', label: '华阳街道' },
        ],
      },
    ],
  },
  {
    key: 'org',
    label: '市交通运输局',
    icon: 'folder',
    children: [
      { key: 'org-1', label: '运输管理处' },
      { key: 'org-2', label: '执法监督处' },
      { key: 'org-3', label: '安全监督处', disabled: true },
    ],
  },
]

const NOTES = [
  '层级超过两层、且用户只记得「大概在哪一支」时用它：面板里带检索框，比让用户一层层点快得多。',
  '只回填末级节点：父节点作为「范围」时容易和「全部子项」混淆，需要按整支筛选请用树本身，不要塞进这条字段。',
  '层级不超过两层、选项不到 20 个的，直接用级联选择或下拉，别为了「看起来强大」上树。',
  '禁用节点要保留在树里并显式置灰：直接删掉会让用户以为层级被砍了，也会让同一层的其他节点位置跳。',
  '检索命中后要保留父子路径：只显示命中的节点会让人判断不出它属于哪一支。',
  '选中值只记节点本身，展示文案由树反查：直接存文案的话，节点改名后历史数据就全对不上了。',
]

export default function TreeSelectPage() {
  const [area, setArea] = useState('')
  const [org, setOrg] = useState('org-1')

  return (
    <div className="page">
      <PageHeader
        title="树选择"
        description="把层级树收进下拉，用于区划、组织这类字段。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">展开与检索</h2>
          <p className="section-desc">
            点触发器展开整棵树，默认全部展开；面板顶部可以按名字检索，命中后仍保留父子路径，看得出它属于哪一支。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 三级行政区划</span>
              <TreeSelect
                treeData={REGION_TREE}
                value={area}
                onChange={(key) => setArea(key)}
                placeholder="选择所属区县 / 街道"
                clearable
              />
              <span className="demo-hint">已选：{area || '未选'}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 组织节点（含禁用项）</span>
              <TreeSelect treeData={REGION_TREE} value={org} onChange={(key) => setOrg(key)} placeholder="选择归属部门" />
              <span className="demo-hint">禁用的「安全监督处」置灰但仍占位</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 未选态</span>
            <TreeSelect treeData={REGION_TREE} placeholder="请选择上级单位" onChange={() => undefined} />
            <span className="demo-hint">未选时显示占位文案，不要默认选中第一项</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">归属字段</h2>
          <p className="section-desc">
            执法任务的「所属辖区」是三级结构，用树选择一次点到位；选中后下面回显完整路径，避免「东升街道」重名时看不出在哪个区。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="所属辖区" hint="只回填末级节点">
                  <TreeSelect treeData={REGION_TREE} value={area} onChange={(key) => setArea(key)} clearable />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">回显路径</span>
              <span className="demo-hint">
                {area
                  ? REGION_TREE.flatMap((node) => [node, ...(node.children ?? [])])
                      .flatMap((node) => [node, ...(node.children ?? [])])
                      .filter((node) => node.key === area)
                      .map((node) => String(node.label))[0] ?? '未匹配'
                  : '未选择'}
              </span>
              <Space size="sm">
                <Tag tone="blue">值：{area || '空'}</Tag>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者都能选层级数据，区别在「是否要看到整棵树」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">树选择</Tag>
            <span className="demo-hint">层级深、需要展开与检索，如区划、组织、分类</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">级联选择</Tag>
            <span className="demo-hint">层级浅、逐级点选，如「省 / 市 / 区」三段</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">下拉选择</Tag>
            <span className="demo-hint">扁平且封闭，如状态、等级</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">树不是越多层越好：三层以上就该考虑分段，而不是在面板里滚。</p>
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
