import PageHeader from '../components/PageHeader'
import { Avatar, Divider, Space, Tag } from '../components/ds'

const SIZES = [
  { key: 'small', label: '小 · 24px', size: 'small' as const, usage: '表格行、评论列表、密集场景' },
  { key: 'default', label: '默认 · 32px', size: 'default' as const, usage: '列表项、详情页头部、成员选择' },
  { key: 'large', label: '大 · 40px', size: 'large' as const, usage: '个人中心、组织卡片、账号切换' },
]

const NOTES = [
  '有头像图片时用图片，没有图片时取名称首字，不要用灰色占位图；首字底色固定用主题浅底，不按部门随机配色。',
  '组织 / 应用用方形头像，人用圆形头像，形状本身就是「这是人还是物」的暗示，不要混用。',
  '同一个列表里所有头像尺寸必须一致，不要因为某一行有图片就放大。',
  '头像不单独承担点击，需要点击时套在按钮或列表项里，保证命中区域至少 32×32。',
]

export default function AvatarPage() {
  return (
    <div className="page">
      <PageHeader
        title="头像"
        description="标识人或组织，无图片时回落为名称首字。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸</h2>
          <p className="section-desc">
            三档尺寸对应三种密度：小尺寸只放得下首字，大尺寸才考虑放图片。同一容器内不混用档位。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            {SIZES.map((item) => (
              <div className="demo-block" key={item.key}>
                <span className="demo-label">{item.label}</span>
                <Space size="md">
                  <Avatar name="张伟" size={item.size} />
                  <Avatar name="宁波远洋物流" size={item.size} />
                  <span className="demo-hint">{item.usage}</span>
                </Space>
              </div>
            ))}
            <div className="demo-block">
              <span className="demo-label">圆形 vs 方形</span>
              <Space size="md">
                <Avatar name="张伟" />
                <Avatar name="张伟" square />
                <span className="demo-hint">人用圆形，组织 / 应用用方形</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">组合用法</h2>
          <p className="section-desc">
            头像很少单独出现，通常与名称、组织、状态组成一个信息块。名称是主信息，组织与状态是辅助信息，字号统一 14px，只靠颜色分主次。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">成员行 · 头像 + 姓名 + 岗位</span>
              <Space size="md">
                <Avatar name="张伟" />
                <Space direction="vertical" size="sm">
                  <span>张伟</span>
                  <span className="demo-hint">调度主管 · 华东大区</span>
                </Space>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">账号切换 · 大尺寸 + 组织名</span>
              <Space size="md">
                <Avatar name="宁波远洋" size="large" square />
                <Space direction="vertical" size="sm">
                  <span>宁波远洋物流</span>
                  <span className="demo-hint">企业账号 · 管理员</span>
                </Space>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">多成员并列 · 头像组</span>
              <Space size="sm">
                <Avatar name="张伟" size="small" />
                <Avatar name="李娜" size="small" />
                <Avatar name="王强" size="small" />
                <span className="demo-hint">等 6 人</span>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">带状态标签</span>
              <Space size="md">
                <Avatar name="李娜" />
                <Space size="sm">
                  <span>李娜</span>
                  <Tag tone="green" dot>
                    在线
                  </Tag>
                </Space>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">取首字的规则</h2>
          <p className="section-desc">首字取自名称的第一个字，不做拼音缩写、不取两个字母，避免同一个人在不同页面显示不一致。</p>
        </div>
        <div className="demo-stack">
          <Space size="lg" wrap align="center">
            <Space size="sm">
              <Avatar name="张伟" />
              <span className="demo-hint">中文人名取姓</span>
            </Space>
            <Divider vertical />
            <Space size="sm">
              <Avatar name="宁波远洋物流" square />
              <span className="demo-hint">组织取第一个字</span>
            </Space>
            <Divider vertical />
            <Space size="sm">
              <Avatar name="Albert" />
              <span className="demo-hint">英文名取首字母</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">头像表达「是谁」，不表达「什么状态」。</p>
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
