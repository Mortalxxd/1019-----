import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, InputNumber, Space, Tag } from '../components/ds'

const NOTES = [
  '数字输入框只收数字：区间、步进、小数位一次给全，别让用户自己记「这里只能填 0 到 0.9」。',
  '越界自动收敛而不是弹错误：用户填了 120 而上限是 100，直接改成 100 并给一句说明，比报错让他重填省事。',
  '空值与 0 是两件事：空值代表「没填」，0 代表「填了零」。清空就让它保持未填，不要偷偷当成 0。',
  '步进器（上下箭头）在悬停与聚焦时才显形，静止时不抢注意力；键盘 ↑ ↓ 与方向键步进是同一套步长。',
  '小数位由步进或精度决定，展示时按精度补零（0.5 → 0.50）。别让「0.5 / 0.50 / 0.500」在不同页面各写一套。',
  '金额、比例这类需要对齐比对的字段，数值右对齐、等宽数字；纯序号类不需要。',
]

export default function InputNumberPage() {
  const [count, setCount] = useState<number | null>(20)
  const [interval, setInterval] = useState<number | null>(0)
  const [ratio, setRatio] = useState<number | null>(0.15)
  const [limited, setLimited] = useState<number | null>(100)
  const [empty, setEmpty] = useState<number | null>(null)

  return (
    <div className="page">
      <PageHeader
        title="数字输入框"
        description="收一个数值，可设区间与步进，用于数量、比例等精确字段。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            直接输入后回车或失焦即生效；也可以点右侧上下箭头、或聚焦后按 ↑ ↓ 走一步。越界会按区间收敛，小数按精度补齐。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 整数 + 步进 1</span>
              <InputNumber ariaLabel="条数" value={count} onChange={setCount} min={0} max={999} />
              <span className="demo-hint">0–999；悬停出步进器</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 带后缀的整数</span>
              <InputNumber ariaLabel="轮播间隔" value={interval} onChange={setInterval} min={0} max={600} suffix="秒" />
              <span className="demo-hint">0 表示手动切换</span>
            </div>
          </div>
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">③ 小数 + 精度 2</span>
              <InputNumber ariaLabel="遮罩系数" value={ratio} onChange={setRatio} min={0} max={0.9} step={0.05} precision={2} />
              <span className="demo-hint">0.00–0.90，步进 0.05，展示两位</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">④ 空值 · 未填</span>
              <InputNumber ariaLabel="阈值" value={empty} onChange={setEmpty} placeholder="未设置" min={0} max={1000} />
              <span className="demo-hint">空值与 0 不同：清空后表示未填</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">区间字段</h2>
          <p className="section-desc">
            需要写死上下限的字段，把限制直接体现在行为里：填超了自动收到边界，用户不需要先试错再读错误提示；示例上限为 100。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="同时在办上限" hint="填超过 100 会自动收敛到 100">
                  <InputNumber ariaLabel="同时在办上限" value={limited} onChange={setLimited} min={1} max={100} suffix="件" />
                </FormItem>
                <FormItem label="遮罩系数" hint="与画布设置的遮罩强度同一套区间">
                  <InputNumber ariaLabel="遮罩系数" value={ratio} onChange={setRatio} min={0} max={0.9} step={0.05} precision={2} />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm">
                <Tag tone="blue">上限 {limited ?? '未填'}</Tag>
                <Tag tone="green">系数 {ratio === null ? '未填' : ratio.toFixed(2)}</Tag>
              </Space>
              <span className="demo-hint">只区分「已填数字」与「未填」，不会把空值当成 0</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">都能输入数字，但对「精确」和「范围」的要求不同。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">数字输入框</Tag>
            <span className="demo-hint">要精确值，且通常带上下限，如数量、间隔、阈值</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">输入框</Tag>
            <span className="demo-hint">收文本，数字只是其中一种，不做步进与收敛</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">滑块</Tag>
            <span className="demo-hint">连续调节、允许误差，如透明度、强度</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">数字字段的坑几乎都在边界和空值上。</p>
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
