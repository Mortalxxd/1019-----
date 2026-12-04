import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Button, List, Space, Tag } from '../components/ds'
import type { ListItemData } from '../components/ds'

const NOTES = [
  '列表是「一行一条记录」的默认画法：标题一行、说明一行、右侧放状态或时间。三样都放不下时，才考虑卡片。',
  '一行里超过三个信息点就该拆：再加第四个，用户扫视时会漏掉中间的。',
  '条目可点就整行可点，不要只在标题上做链接 —— 点空白没反应会让人以为这行是死的。',
  '行内操作最多两个，再多收进「更多」下拉；每行都摆三个按钮会把列表变成按钮墙。',
  '分隔线用于区分记录，不是装饰：记录少（少于 3 条）时可以不要线，靠留白分组。',
  '空态要说明「为什么空」并给出下一步动作，不要只写「暂无数据」。',
]

const RECORDS: ListItemData[] = [
  {
    key: 't-1042',
    icon: 'clipboard-list',
    title: '危化运输企业年度核验',
    description: '成都锦江运输集团 · 负责人 林悦',
    extra: <Tag tone="blue">进行中</Tag>,
  },
  {
    key: 't-1043',
    icon: 'clipboard-list',
    title: '双流区校车线路复核',
    description: '双流区教育局 · 负责人 陈舟',
    extra: <Tag tone="amber">待开始</Tag>,
  },
  {
    key: 't-1044',
    icon: 'clipboard-list',
    title: '龙泉驿货运联营资质更新',
    description: '龙泉驿交通运输局 · 负责人 周珂',
    extra: <Tag tone="green">已完成</Tag>,
  },
]

export default function ListPage() {
  const [active, setActive] = useState('')

  return (
    <div className="page">
      <PageHeader
        title="列表"
        description="一行一条记录，适合待办、消息这类条数不定的清单。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            三段结构固定：标题讲清「是什么」，说明补充「跟谁有关」，右侧放「现在什么状态」。分隔线只用来切记录。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">① 带图标与状态</span>
            <List data={RECORDS} />
          </div>
          <div className="demo-block">
            <span className="demo-label">② 紧凑形态（无分隔线、可点击）</span>
            <List
              data={RECORDS.map((item) => ({ ...item, onClick: () => setActive(String(item.title)) }))}
              size="sm"
              divided={false}
              bordered
              header="最近处理"
              footer={active ? `已选中：${active}` : '点击任意一行试试'}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与卡片并列</h2>
          <p className="section-desc">
            同样三条记录，卡片适合「每条都要展开看」，列表适合「扫一眼就走」。同一个页面里不要两种都用。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">列表：条数多、只看摘要</span>
              <List data={RECORDS} size="sm" bordered />
            </div>
            <div className="demo-block">
              <span className="demo-label">空态</span>
              <List
                data={[]}
                bordered
                empty={
                  <Space size="sm">
                    <span className="demo-hint">还没有核验任务</span>
                    <Button variant="secondary" size="small">
                      新建任务
                    </Button>
                  </Space>
                }
              />
              <span className="demo-hint">空态给动作，不只写「暂无数据」</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">容器选型</h2>
          <p className="section-desc">区别在「字段多少」和「是否要比对」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">列表</Tag>
            <span className="demo-hint">三四个信息点、以阅读为主，如待办、消息</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">表格</Tag>
            <span className="demo-hint">多列需要横向比对、要排序与筛选，如台账</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">卡片</Tag>
            <span className="demo-hint">每条要展开看细节，如应用入口、数据概览</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">列表最怕「一行塞满」，用户扫不动就等于没有列表。</p>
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
