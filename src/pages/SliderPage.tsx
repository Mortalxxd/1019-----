import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { InputNumber, Slider, Space, Tag } from '../components/ds'

const NOTES = [
  '滑块用于「取值连续、且不要求精确到个位」的调节，例如透明度、音量、亮度。要用户填准数字时用数字输入框，别让人用鼠标去蹭一条 1px 的轨道。',
  '跨度大或精度要求高时，滑块与数字输入框并排：滑块连续调、输入框写死值，两者同源，改哪个另一个跟着变。',
  '刻度文字只承担「这段区间是什么」的说明，不改变可选值；标注超过 5 个就会互相压字。',
  '右侧的当前值不要省：没有读数的滑块，用户只能靠位置猜数值。格式按业务来，百分比、秒、像素都行。',
  '禁用就用禁用态，不要把滑块藏起来 —— 用户需要知道「这里有这项，只是现在不能调」。',
  '滑块不承载状态语义：不要用红色滑块表示「超标」再配一段说明，那是告警条和标签的职责。',
]

export default function SliderPage() {
  const [volume, setVolume] = useState(60)
  const [mask, setMask] = useState(0.15)
  const [level, setLevel] = useState(3)

  return (
    <div className="page">
      <PageHeader
        title="滑块"
        description="在一段连续区间里调个大概，右侧显示当前值。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            点轨道任意位置直接跳到该值，按住拖动连续调整；聚焦后 ← → 走一格，PageUp / PageDown 走十格，Home / End 到两端。右侧读数是必填项，用户靠它判断调到哪了。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 带当前值（默认形态）</span>
              <Slider ariaLabel="音量" value={volume} onChange={setVolume} min={0} max={100} formatValue={(v) => `${v}%`} />
              <span className="demo-hint">0–100，步进 1</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 小数步进 + 自定义读数</span>
              <Slider
                ariaLabel="遮罩强度"
                value={mask}
                onChange={setMask}
                min={0}
                max={0.9}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
              />
              <span className="demo-hint">0.00–0.90，步进 0.05；读数按业务格式给，不强行转百分比</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 刻度说明 + 禁用态</span>
            <Slider
              ariaLabel="展示层级"
              value={level}
              onChange={setLevel}
              min={1}
              max={5}
              marks={[
                { value: 1, label: '1 级' },
                { value: 3, label: '3 级' },
                { value: 5, label: '5 级' },
              ]}
            />
            <Slider ariaLabel="已禁用的滑块" value={40} onChange={() => {}} disabled />
            <span className="demo-hint">刻度只做标注；禁用态保留轨道与读数，只是不可拖</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">遮罩强度</h2>
          <p className="section-desc">
            低代码平台「画布设置」里的遮罩强度就是滑块的标准落点：区间 0–0.9、步进 0.05，读数保留两位。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">遮罩强度</span>
            <Slider
              ariaLabel="遮罩强度"
              value={mask}
              onChange={setMask}
              min={0}
              max={0.9}
              step={0.05}
              formatValue={(v) => v.toFixed(2)}
            />
            <span className="demo-hint">0 为不遮罩，0.90 为最深；与画布设置里的同一套区间</span>
          </div>
          <div className="demo-block">
            <span className="demo-label">滑块 + 数字输入框并排（需要写死值时）</span>
            <Space size="md">
              <Slider ariaLabel="遮罩强度" value={mask} onChange={setMask} min={0} max={0.9} step={0.05} showValue={false} />
              <InputNumber value={mask} onChange={(v) => setMask(v ?? 0)} min={0} max={0.9} step={0.05} precision={2} ariaLabel="遮罩强度数值" suffix="系数" />
            </Space>
            <span className="demo-hint">拖动与输入同源：改任意一端，另一端立即跟随</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者都能表达「一个有范围的数值」，区别在谁在调、谁在显示。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">滑块</Tag>
            <span className="demo-hint">用户来调，区间连续，允许误差，如透明度、强度</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">数字输入框</Tag>
            <span className="demo-hint">用户来填，需要精确值，如数量、金额、间隔秒数</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">进度条</Tag>
            <span className="demo-hint">系统显示，用户不能改，如任务完成度</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">别让用户用鼠标去表达一位小数。</p>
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
