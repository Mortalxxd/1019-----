import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { List, ResizeBox, Space, Tag, Text } from '../components/ds'
import type { ListItemData } from '../components/ds'

const NOTES = [
  '拖拽分栏只用于「主区 + 检查器」这类双栏工作台：左边是画布或列表，右边是属性面板。',
  '右栏给最小与最大宽度（240–560），否则用户能把主区拖到看不见。',
  '把手要能键盘操作：聚焦后按 ← → 各走 16px，鼠标拖不动的人也能调。',
  '宽度记住用户的选择，下次进同一页面沿用，不要每次都回到默认值。',
  '两栏各自滚动，不要共用一个滚动条：共用之后滚主区会把属性面板一起滚走。',
  '窄屏（小于 1024）不要拖拽分栏，直接上下堆叠或把右栏收进抽屉。',
]

const ROWS: ListItemData[] = [
  { key: '1', icon: 'package', title: '车辆标准化任务', description: '最近批次 08:30 失败', extra: <Tag tone="red">失败</Tag> },
  { key: '2', icon: 'package', title: '证件台账同步', description: '最近批次 08:30 成功', extra: <Tag tone="green">成功</Tag> },
  { key: '3', icon: 'package', title: '人员资质校验', description: '每日 06:00 执行', extra: <Tag tone="blue">运行中</Tag> },
]

export default function ResizeBoxPage() {
  const [width, setWidth] = useState(300)

  return (
    <div className="page">
      <PageHeader
        title="可拖拽分栏"
        description="把区域拆成主区与侧栏，中间把手可拖动调宽。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">拖动分栏</h2>
          <p className="section-desc">
            拖动把手或聚焦后用 ← → 调整右栏宽度（每次 16px），两栏各自滚动。
          </p>
        </div>
        <div className="demo-stack">
          <ResizeBox
            width={width}
            defaultWidth={300}
            minWidth={240}
            maxWidth={480}
            onWidthChange={setWidth}
            className="resizebox-demo"
            extra={
              <Space size="sm" align="start">
                <span className="demo-label">属性</span>
                <Text tone="secondary">当前右栏宽度 {width}px</Text>
                <Text tone="tertiary">这块内容自己滚动，不受左栏影响。</Text>
              </Space>
            }
          >
            <List data={ROWS} size="sm" />
          </ResizeBox>
          <span className="demo-hint">把手可用键盘左右键调整</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">分栏的价值在「一边看一边改」，不是为了摆两个框。</p>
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
