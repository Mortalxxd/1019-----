import PageHeader from '../components/PageHeader'
import { Descriptions, Space, Tag } from '../components/ds'

const NOTES = [
  '描述列表只承载只读信息，任何需要编辑的字段都应改为表单控件，不要在里面塞输入框。',
  '一列用于抽屉与窄栏，两列用于详情页主体，三列及以上只在高分辨率看板出现；同一页面内列数保持一致。',
  '标签统一取辅助文字色，数值取正文色；不要给某个字段单独加重，需要强调时用标签的表达。',
  '超过一行的长文本（备注、异常说明）用通栏独立一行，不要挤在半列里换行。',
]

const BASE_ITEMS = [
  { label: '运单号', value: 'YD2026102600184' },
  { label: '客户名称', value: '宁波远洋物流' },
  { label: '起运地', value: '宁波北仑仓' },
  { label: '目的地', value: '上海外高桥' },
]

export default function DescriptionsPage() {
  return (
    <div className="page">
      <PageHeader
        title="描述列表"
        description="把一组字段按标签与数值对齐排布，用于详情头部。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">列数</h2>
          <p className="section-desc">
            列数由容器宽度决定，不由字段数量决定。窄栏用一列，详情页主体用两列，字段短且多时用三列。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">一列 · 抽屉 / 窄侧栏</span>
              <Descriptions items={BASE_ITEMS.slice(0, 3)} columns={1} />
            </div>
            <div className="demo-block">
              <span className="demo-label">两列 · 详情页默认</span>
              <Descriptions items={BASE_ITEMS} columns={2} />
            </div>
            <div className="demo-block">
              <span className="demo-label">三列 · 字段短且多</span>
              <Descriptions
                items={[
                  { label: '运单号', value: 'YD2026102600184' },
                  { label: '状态', value: <Tag tone="blue">运输中</Tag> },
                  { label: '创建时间', value: '2026-10-26 10:24' },
                  { label: '司机', value: '王强' },
                  { label: '车牌号', value: '浙B·8823' },
                  { label: '预计到达', value: '2026-10-27 08:30' },
                ]}
                columns={3}
              />
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两种结构</h2>
          <p className="section-desc">
            默认标签与数值同一行、基线对齐，扫读最快；字段值很长或需要独占一行时改成上下结构并通栏展示。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">混合 · 常规字段两列 + 长文本通栏</span>
            <Descriptions
              items={[
                ...BASE_ITEMS,
                {
                  label: '异常说明',
                  value:
                    '车辆在杭州绕城高速遇到临时管制，预计延误 90 分钟。已通知客户改约卸货窗口，冷链温度全程记录正常。',
                  block: true,
                },
                { label: '处理人', value: '李娜 · 客户成功' },
                { label: '更新时间', value: '2026-10-26 14:05' },
              ]}
              columns={2}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">页面示例</h2>
          <p className="section-desc">
            描述列表通常与标题、状态标签组成详情页头部：标题一行放主标识与状态，下面两列铺开字段，字段多时再分组。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <div className="demo-row">
              <Space size="sm">
                <strong>YD2026102600184</strong>
                <Tag tone="blue" dot>
                  运输中
                </Tag>
              </Space>
              <span className="demo-hint">最后更新 14:05</span>
            </div>
            <Descriptions items={BASE_ITEMS} columns={2} />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">描述列表解决的是「字段对齐」，不是「排版好看」。</p>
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
