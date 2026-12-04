import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Divider, Space, Switch, Tag } from '../components/ds'

const NOTES = [
  '开关表示「立即生效的二元状态」，拨动即保存；需要点「保存」才生效的表单请用单选或复选。',
  '开关文案写「开启什么」，不写「是否开启」；一行里同时出现标签和说明时，标签在上、说明在下。',
  '不用开关承载三态（如 草稿 / 启用 / 停用），三态及以上改用单选或状态按钮。',
  '禁用开关保留在页面上并给出原因提示，不要因为没权限就整行隐藏。',
]

const SETTINGS = [
  { key: 'sync', label: '自动同步运单', desc: '每小时从上游系统拉取一次运单变更', value: true },
  { key: 'notice', label: '异常短信提醒', desc: '定位中断超过 2 小时时通知调度主管', value: true },
  { key: 'night', label: '夜间免打扰', desc: '22:00 – 08:00 只记录不推送', value: false },
]

export default function SwitchPage() {
  const [checked, setChecked] = useState(true)
  const [small, setSmall] = useState(false)
  const [settings, setSettings] = useState(() => Object.fromEntries(SETTINGS.map((item) => [item.key, item.value])))

  return (
    <div className="page">
      <PageHeader
        title="开关"
        description="两种状态之间拨一下就生效，不用再点保存。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">状态与尺寸</h2>
          <p className="section-desc">
            开启为主题色实底白钮，关闭为中性填充；禁用态降透明度并保留当前状态，让用户看得出「本来是开的还是关的」。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">开 / 关 · 可切换</span>
              <Space size="md">
                <Switch checked={checked} onChange={setChecked} label="自动同步运单" />
                <span className="demo-hint">{checked ? '已开启' : '已关闭'}</span>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">禁用 · 保留状态</span>
              <Space size="md">
                <Switch checked onChange={() => undefined} label="禁用且开启" disabled />
                <Switch checked={false} onChange={() => undefined} label="禁用且关闭" disabled />
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">小尺寸 · 表格与密集列表</span>
              <Space size="md">
                <Switch checked={small} onChange={setSmall} label="小尺寸开关" size="sm" />
                <span className="demo-hint">28×16，仅在行高受限时使用</span>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">一行放多个</span>
              <Space size="lg">
                <Space size="sm">
                  <Switch checked onChange={() => undefined} label="短信" size="sm" />
                  <span>短信</span>
                </Space>
                <Space size="sm">
                  <Switch checked={false} onChange={() => undefined} label="站内信" size="sm" />
                  <span>站内信</span>
                </Space>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">设置项行</h2>
          <p className="section-desc">
            开关几乎都出现在「设置项行」里：左侧标签 + 说明，右侧开关。说明文字是辅助色，整行高度随说明行数增长，开关垂直居中。
          </p>
        </div>
        <div className="demo-stack">
          <div className="set-list">
            {SETTINGS.map((item) => (
              <div className="set-row" key={item.key}>
                <div className="set-row-text">
                  <span className="set-row-label">
                    {item.label}
                    {settings[item.key] ? <Tag tone="green">已开启</Tag> : <span className="demo-hint">已关闭</span>}
                  </span>
                  <span className="demo-hint">{item.desc}</span>
                </div>
                <Switch
                  checked={settings[item.key]}
                  onChange={(next) => setSettings((prev) => ({ ...prev, [item.key]: next }))}
                  label={item.label}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">开关是「开关」，不是「保存」。</p>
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
