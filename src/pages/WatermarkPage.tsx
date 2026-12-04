import PageHeader from '../components/PageHeader'
import { Card, Space, Tag, Text, Watermark } from '../components/ds'

const NOTES = [
  '水印只用于「防截图外传」的敏感内容：证件、票据、个人信息、未发布的经营数据。普通页面加水印只会显脏。',
  '文字要能定位到人：一般用「姓名 + 工号」或「姓名 + 手机尾号」，这样泄露后可追责。',
  '不透明度控制在 0.1–0.15：太淡等于没加，太浓会盖住正文。',
  '水印不能拦截点击，否则会挡住下面的按钮与输入。',
  '倾斜角度固定在 -20° 到 -30° 之间，间距按内容宽度调，不要让水印正好压在一列文字上。',
  '水印是威慑手段，不替代权限：能看到的页面本来就该有访问控制。',
]

export default function WatermarkPage() {
  return (
    <div className="page">
      <PageHeader
        title="水印"
        description="在敏感内容上铺一层浅色文字，防截图外传。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">平铺文字</h2>
          <p className="section-desc">
            把敏感内容放进水印容器即可，水印自动平铺覆盖，内部的按钮、链接照常可用。
          </p>
        </div>
        <div className="demo-stack">
          <Watermark text="林悦 · 工号 A1027" className="watermark-demo">
            <Card title="车辆行驶证" subtitle="川A·8Q642">
              <Text tone="secondary">
                所有人：成都锦江运输集团有限公司　使用性质：危险货物运输　注册日期：2023-04-18　
                核定载质量：18,000 kg
              </Text>
            </Card>
          </Watermark>
          <span className="demo-hint">水印文案带姓名与工号，泄露后可追溯到具体账号</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两行与浓度</h2>
          <p className="section-desc">
            需要更多信息时用两行（姓名 + 部门），但不要超过两行：水印越密，正文越难读。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="md" wrap>
            <Tag tone="blue">不透明度 0.10</Tag>
            <Tag tone="green">间距 120</Tag>
            <Tag tone="amber">倾斜 -22°</Tag>
          </Space>
          <Watermark text={['林悦 · 产研中心', '2026-11-26']} className="watermark-demo">
            <Card title="从业人员档案">
              <Text tone="secondary">
                姓名 林悦　岗位 应用管理员　所属 产研中心　入职 2021-06-01　证书 危运安全员（有效期至 2027-08）
              </Text>
            </Card>
          </Watermark>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">水印是「让人知道自己被记录」，不是装饰。</p>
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
