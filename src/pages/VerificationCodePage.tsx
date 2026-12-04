import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Space, Tag, VerificationCode } from '../components/ds'
import type { FormRule } from '../components/ds'

const CODE_RULES: FormRule[] = [{ required: true, min: 6, message: '请输入 6 位验证码' }]

const NOTES = [
  '验证码只在登录、改密、二次验证这类「证明是你本人」的环节出现，一次一个，不要叠在表单中间。',
  '逐格输入要自动跳格、支持整段粘贴、退格回退：用户常从短信里复制整串。',
  '位数固定（4 或 6），不要混用；位数变化时输入框也跟着变，不要留空格子。',
  '「重新发送」要带倒计时（60 秒），倒计时期间按钮禁用而不是隐藏。',
  '输错给一句「验证码不正确或已过期」，不要区分「错」和「过期」——那是给撞库者的提示。',
  '验证码不可回填、不可自动读短信：那属于系统集成，不属于设计规范。',
]

export default function VerificationCodePage() {
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const [four, setFour] = useState('')
  const [count, setCount] = useState(60)

  return (
    <div className="page">
      <PageHeader
        title="验证码"
        description="按位输入验证码，用于登录与二次验证。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">逐格输入</h2>
          <p className="section-desc">
            输入一位自动跳下一格，空位按退格回退；从短信复制的整串可以直接粘贴。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 6 位 + 重发倒计时</span>
              <VerificationCode
                value={code}
                onChange={(next) => {
                  setCode(next)
                  setTouched(true)
                }}
                ariaLabel="短信验证码"
              />
              <Space size="sm">
                <span className="demo-hint">当前 {code || '未填'}</span>
                <button
                  type="button"
                  className="btn btn-text btn-sm"
                  disabled={count > 0}
                  onClick={() => setCount(60)}
                >
                  {count > 0 ? `${count}s 后重发` : '重新发送'}
                </button>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 4 位</span>
              <VerificationCode length={4} value={four} onChange={setFour} ariaLabel="图形验证码" />
              <span className="demo-hint">位数按业务定，但一个系统里只留一种</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单校验</h2>
          <p className="section-desc">
            验证码的校验规则只有两条：必填、位数对。错两次就该让用户重新获取，而不是继续猜。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="短信验证码" rules={CODE_RULES} value={code} touched={touched} hint="6 位数字，5 分钟内有效">
                  <VerificationCode value={code} onChange={setCode} ariaLabel="表单验证码" />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">状态</span>
              <Space size="sm" wrap>
                <Tag tone={code.length === 6 ? 'green' : 'blue'}>{code.length === 6 ? '已填满' : '未填满'}</Tag>
                <Tag tone="amber">60s 重发</Tag>
              </Space>
              <span className="demo-hint">填满即触发提交，不需要额外「确认」</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">验证码环节最忌「说不清哪里错了」。</p>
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
