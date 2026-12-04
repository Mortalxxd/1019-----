import PageHeader from '../components/PageHeader'
import { Col, Row, Space, Statistic, Tag } from '../components/ds'

const NOTES = [
  '统计数值只承担「展示」，不带交互：要能点击筛选就别做成统计块，做成指标卡配按钮。',
  '千分位默认开。编号、订单号、车牌号这类「不是数量」的值必须关掉，否则 T-1042 会变成 T-1,042。',
  '小数位由字段决定，一次定好就一直按这个精度补零；同一行里 3 和 3.50 混着出现，读者会以为精度不同。',
  '数值语义色只用四种：主色（强调当前指标）、成功、警告、危险。普通指标不要上色，一屏全是彩色数字等于都没有重点。',
  '单位放后缀、货币符号放前缀，位置固定；不要一会儿写「12 万元」一会儿写「12万」。',
  '统计块横向排布时按列对齐：标题一行、数值一行、补充说明一行，三条基线上下对齐才扫得动。',
]

export default function StatisticPage() {
  return (
    <div className="page">
      <PageHeader
        title="统计数值"
        description="说明、数值、单位叠成三段，便于快速扫读。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">三段结构</h2>
          <p className="section-desc">
            数值是主体，字号比说明大一档；单位与符号比数值小一号，颜色弱一档，避免和数字抢注意力。
          </p>
        </div>
        <div className="demo-stack">
          <Row gutter="lg">
            <Col span={6}>
              <Statistic title="已登记连接" value={6} hint="数据库与接口调用" />
            </Col>
            <Col span={6}>
              <Statistic title="今日调用" value={1284302} suffix="次" hint="较昨日 +12%" />
            </Col>
            <Col span={6}>
              <Statistic title="平均响应" value={238.4} precision={1} suffix="ms" />
            </Col>
            <Col span={6}>
              <Statistic title="本月费用" value={12480.5} precision={2} prefix="¥" />
            </Col>
          </Row>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">语义色与精度</h2>
          <p className="section-desc">
            只有真的表达「好 / 待处理 / 失败」时才上语义色；编号类字段关掉千分位。
          </p>
        </div>
        <div className="demo-stack">
          <Row gutter="lg">
            <Col span={6}>
              <Statistic title="通过率" value={98.6} precision={1} suffix="%" tone="success" />
            </Col>
            <Col span={6}>
              <Statistic title="待处理" value={12} suffix="件" tone="warning" hint="其中 2 件已超时" />
            </Col>
            <Col span={6}>
              <Statistic title="失败批次" value={3} suffix="个" tone="danger" />
            </Col>
            <Col span={6}>
              <Statistic title="当前选中指标" value={7} suffix="项" tone="primary" />
            </Col>
          </Row>
          <div className="demo-block">
            <span className="demo-label">编号类关掉千分位</span>
            <Space size="lg" align="baseline">
              <Statistic title="任务号" value="T-1042" groupSeparator={false} />
              <Statistic title="车辆编号" value="川A·8Q642" groupSeparator={false} />
            </Space>
            <span className="demo-hint">不关的话 T-1042 会显示成 T-1,042，读者会当成数量</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">倒计时</h2>
          <p className="section-desc">
            剩余时间、待办时限这类「会自己变」的数值统一计时，各处显示永远同步。
          </p>
        </div>
        <div className="demo-stack">
          <Row gutter="lg">
            <Col span={8}>
              <Statistic title="距离本批次截止" value={1800} countDown={1800} />
            </Col>
            <Col span={8}>
              <Statistic title="会话有效期" value={600} countDown={600} hint="归零后需重新登录" />
            </Col>
          </Row>
          <span className="demo-hint">数值按「时:分:秒」自减，各处显示始终一致</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">都是放数字，区别在「有没有容器」和「要不要成组叙事」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">统计数值</Tag>
            <span className="demo-hint">光秃秃一个数字，塞在表头、详情页、卡片内部都能用</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">数据卡片</Tag>
            <span className="demo-hint">自带底色、描边与图标，工作台首屏一排指标用它</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">描述列表</Tag>
            <span className="demo-hint">字段名与值的成组罗列，值不一定是数字</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">数字是最容易被读错的内容，格式与对齐比装饰重要。</p>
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
