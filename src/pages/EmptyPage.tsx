import PageHeader from '../components/PageHeader'
import { DataTable, Empty, EmptyInline, Space, Tag, Button } from '../components/ds'

const NOTES = [
  '空状态要说明「为什么空」，只说「暂无数据」等于把问题丢给用户。',
  '有明确下一步时（新建、去筛选、去开通）必须给操作按钮，不要让用户停在死路。',
  '插图按场景选：没数据 / 没搜到 / 筛不出来 / 还没建，四者是不同的用户预期。',
  '下拉面板、只有一两行高的窄位置用极简内联样式；整块表体为空时用缺省页小号，不要塞中号以上的插图撑高行。',
]

export default function EmptyPage() {
  return (
    <div className="page">
      <PageHeader
        title="空状态"
        description="内容为空时的兜底展示，并给出可行的下一步。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">业务场景</h2>
          <p className="section-desc">
            插图不承担信息，标题承担「为什么空」，说明承担「怎么解决」。场景选错会误导用户以为是系统故障。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">还没建 · 引导新建</span>
              <Empty
                illustration="default"
                title="还没有任何应用"
                description="创建第一个应用，或用 Excel 结构一键生成。"
                extra={
                  <Button type="button" variant="primary">
                    创建应用
                  </Button>
                }
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">搜不到 · 引导改关键字</span>
              <Empty
                illustration="search"
                title="没有找到相关应用"
                description="换个关键字，或清空搜索条件再试一次。"
                extra={
                  <Button type="button" variant="tertiary">
                    清空搜索
                  </Button>
                }
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">筛不出来 · 引导放宽条件</span>
              <Empty
                illustration="filter"
                title="当前筛选条件下没有应用"
                description="已选「已发布 + 应用市场」，可以放宽条件。"
                extra={
                  <Button type="button" variant="tertiary">
                    重置筛选
                  </Button>
                }
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">无记录 · 只做说明</span>
              <Empty illustration="data" title="本月还没有运单" description="运单会在司机首次接单后自动出现在这里。" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">三种尺寸</h2>
          <p className="section-desc">
            整页空态用大号，卡片内用中号，抽屉与弹窗里用小号。尺寸只改插图与间距，文案层级不变。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-row">
            {(['sm', 'default', 'lg'] as const).map((size) => (
              <div className="demo-block" key={size}>
                <span className="demo-label">{size === 'sm' ? '小号' : size === 'lg' ? '大号' : '中号'}</span>
                <Empty size={size} title="暂无数据" description="换个条件再试。" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">极简内联</h2>
          <p className="section-desc">
            下拉无匹配、下拉面板这类只有一两行高的地方用极简内联样式，避免撑高布局；整块表体为空时改用缺省页小号。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            columns={[
              { key: 'no', title: '运单号' },
              { key: 'customer', title: '客户' },
              { key: 'status', title: '状态' },
            ]}
            rows={[]}
            rowKey={() => ''}
            keepHeader
            pager={false}
            stickyFirst={false}
            tableClassName="is-mini"
            empty={<EmptyInline text="该时间段内没有运单" />}
          />
        </div>
      </section>

<section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">空状态是最容易被写成「一句暂无数据」的组件，也是最影响体验的地方。</p>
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
