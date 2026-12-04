import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import { Divider, Space, Tag, Tooltip } from '../components/ds'

const NOTES = [
  '气泡提示最多两行（单行不超过 240px，超出自动换行），再长就该改用弹出面板；面板里也不放按钮。',
  '提示文案写「这个图标是干什么的」，不要重复屏幕上已有的文字。',
  '默认出现在上方，靠近视口顶部或会遮挡上方信息时改用下方；同一行内不要连续放多个气泡，避免提示互相遮挡。',
  '不使用气泡提示承载错误信息，错误要常驻在字段下方，用户随时能看到。',
]

export default function TooltipPage() {
  return (
    <div className="page">
      <PageHeader
        title="气泡提示"
        description="悬停补一句说明，解释图标含义与被截断的文字。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">位置</h2>
          <p className="section-desc">
            默认出现在正上方、水平居中；靠近右侧边缘时改为左对齐，会遮挡上方正文时翻到下方。位置上只保留这三种，不做四向自由配置。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">上方居中（默认）</span>
              <Tooltip content="按运单号、客户名称搜索">
                <span className="demo-icon-host">
                  <Icon name="search" size={16} />
                </span>
              </Tooltip>
            </div>
            <div className="demo-block">
              <span className="demo-label">下方</span>
              <Tooltip content="刷新当前列表" placement="bottom">
                <span className="demo-icon-host">
                  <Icon name="refresh" size={16} />
                </span>
              </Tooltip>
            </div>
            <div className="demo-block">
              <span className="demo-label">左对齐 · 靠右边缘时</span>
              <Tooltip content="导出的文件会发送到当前账号邮箱" align="start">
                <span className="demo-chip-text">导出说明</span>
              </Tooltip>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用场景</h2>
          <p className="section-desc">
            最常见的三种用法：给只有图标的按钮补名字、给被截断的文本补全文、给专业字段补解释。三种都只读，不产生新数据。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">图标按钮 · 补名称</span>
              <Space size="md">
                {[
                  { icon: 'filter', tip: '筛选条件' },
                  { icon: 'download', tip: '导出为 Excel' },
                  { icon: 'trash', tip: '删除该条记录' },
                  { icon: 'dots', tip: '更多操作' },
                ].map((item) => (
                  <Tooltip content={item.tip} key={item.icon}>
                    <span className="demo-icon-host">
                      <Icon name={item.icon} size={16} />
                    </span>
                  </Tooltip>
                ))}
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">截断文本 · 补全文（下方展开，不遮挡正文）</span>
              <Tooltip content="宁波远洋物流有限公司 · 浙江省宁波市北仑区新碶街道港口路 88 号" placement="bottom">
                <span className="demo-truncate">宁波远洋物流有限公司 · 浙江省宁波市北仑区…</span>
              </Tooltip>
            </div>
            <div className="demo-block">
              <span className="demo-label">专业字段 · 补解释</span>
              <Space size="sm">
                <span>计费重</span>
                <Tooltip content="计费重取体积重与实际重的较大值，体积重 = 长×宽×高 ÷ 6000">
                  <span className="demo-icon-host">
                    <Icon name="info-circle" size={14} />
                  </span>
                </Tooltip>
                <Divider vertical />
                <Tag tone="blue">按 6000 折算</Tag>
              </Space>
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">气泡提示是辅助信息，去掉它页面也应该能看懂。</p>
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
