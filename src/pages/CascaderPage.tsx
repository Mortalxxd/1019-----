import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Cascader, Form, FormItem, Input, Space, Tag } from '../components/ds'
import type { CascaderOption } from '../components/ds'

const NOTES = [
  '级联只用于「后一级依赖前一级」的结构，如省市区、品类层级；彼此独立的字段用多个选择器。',
  '层级控制在三级以内，超过三级要重新考虑信息架构；每列的宽度固定，不随文字长度变化。',
  '末级节点才可选中，带子级的节点只负责展开，点击不关闭面板。',
  '已选项回填成「一级 / 二级 / 三级」的路径文本，用户能一眼看出层级关系。',
]

const REGION_OPTIONS: CascaderOption[] = [
  {
    value: 'east',
    label: '华东大区',
    children: [
      {
        value: 'zj',
        label: '浙江省',
        children: [
          { value: 'nb', label: '宁波市' },
          { value: 'hz', label: '杭州市' },
          { value: 'wz', label: '温州市' },
        ],
      },
      {
        value: 'js',
        label: '江苏省',
        children: [
          { value: 'sz', label: '苏州市' },
          { value: 'nj', label: '南京市' },
        ],
      },
    ],
  },
  {
    value: 'south',
    label: '华南大区',
    children: [
      {
        value: 'gd',
        label: '广东省',
        children: [
          { value: 'gz', label: '广州市' },
          { value: 'sz2', label: '深圳市' },
        ],
      },
    ],
  },
]

const CATEGORY_OPTIONS: CascaderOption[] = [
  {
    value: 'cold',
    label: '冷链运输',
    children: [
      { value: 'cold-fresh', label: '生鲜冷链' },
      { value: 'cold-med', label: '医药冷链' },
      { value: 'cold-frozen', label: '冷冻食品', disabled: true },
    ],
  },
  {
    value: 'normal',
    label: '普货运输',
    children: [
      { value: 'normal-bulk', label: '大宗普货' },
      { value: 'normal-express', label: '零担快运' },
    ],
  },
]

/** 把 value 路径解析成 label 路径，用于在页面里回显已选层级 */
function resolveLabels(options: CascaderOption[], path: string[]): string {
  const labels: string[] = []
  let level = options
  for (const value of path) {
    const hit = level.find((item) => item.value === value)
    if (!hit) break
    labels.push(hit.label)
    level = hit.children ?? []
  }
  return labels.join(' / ')
}

export default function CascaderPage() {
  const [region, setRegion] = useState<string[]>([])
  const [category, setCategory] = useState<string[]>(['cold', 'cold-fresh'])

  return (
    <div className="page">
      <PageHeader
        title="级联选择"
        description="逐列展开、后一级依赖前一级，用于省市区这类字段。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            单独一个控件时的交互过程：点触发器展开第一列 → 移到带子级的选项上追加下一列 → 点末级回填完整路径并收起。左例看交互，右例看回填结果与禁用项。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 逐列展开（点击试一下）</span>
              <Cascader options={REGION_OPTIONS} placeholder="请选择目的地区域" onChange={setRegion} />
              <span className="demo-hint">
                {region.length ? `已选：${resolveLabels(REGION_OPTIONS, region)}` : '尚未选择，点击展开第一列'}
              </span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 已选回填 · 含禁用项</span>
              <Cascader options={CATEGORY_OPTIONS} defaultValue={['cold', 'cold-fresh']} onChange={setCategory} />
              <span className="demo-hint">
                {category.length ? `已选：${resolveLabels(CATEGORY_OPTIONS, category)}` : '尚未选择'}
              </span>
              <span className="demo-hint">「冷冻食品」设为禁用，展开后可见不可选</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">放进表单</h2>
          <p className="section-desc">
            表单场景关注的不是展开过程，而是与其它字段的关系：统一的标签位置与宽度、必填标记、控件下方 2px 的说明/错误文案、以及与输入框并排时的等宽对齐。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">新建运单 · 区域与货物信息</span>
            <Form layout="vertical">
              <FormItem label="运单号" required hint="系统自动生成，可手动覆盖">
                <Input defaultValue="YD2026102600184" ariaLabel="运单号" />
              </FormItem>
              <FormItem label="起运区域" required hint="派车时按区域匹配可用车队">
                <Cascader options={REGION_OPTIONS} placeholder="请选择起运区域" />
              </FormItem>
              <FormItem label="货物类型" required error="请选择货物类型，冷链与普货的计费规则不同">
                <Cascader options={CATEGORY_OPTIONS} placeholder="请选择货物类型" />
              </FormItem>
              <FormItem label="到达区域" hint="可与起运区域相同">
                <Cascader options={REGION_OPTIONS} placeholder="请选择到达区域" />
              </FormItem>
            </Form>
            <span className="demo-hint">
              同一行里的级联与输入框等宽等高，标签在上、说明在下；错误态的说明文字切危险色，间距同样是 2px。
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">层级决定控件，不要用级联承载平铺选项。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">级联</Tag>
              <span className="demo-hint">字段之间存在上下级依赖，如 大区 → 省 → 市</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">选择器</Tag>
              <span className="demo-hint">选项平铺、可搜索，如 客户、司机、线路</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">穿梭框</Tag>
              <span className="demo-hint">需要同时看到已选与待选，如权限分配</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">级联的价值是「减少一次输入」，不是「看起来更专业」。</p>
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
