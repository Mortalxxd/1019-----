import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { ColorPicker, Form, FormItem, Space, Tag } from '../components/ds'
import { blueScale, dangerScale, neutralScale, successScale, warningScale } from '../data/colors'

const NOTES = [
  '颜色选择器解决的是「用户必须自己定一个具体色值」，不是「改中台配色」。页面与组件的常规取色仍然只用语义变量，只有业务允许自由配色的字段（大屏组件、图表系列、邮件模板）才放它。',
  '预设色板要收敛：一般给主题色阶 8 档 + 功能色 4 个 + 中性色 4 个，共一两行。塞满上百个色块等于让用户从头挑，比直接填色值还慢。',
  '色值统一用六位大写十六进制呈现，等宽对齐，方便核对。透明度是独立字段（百分比），不要拼进色值做成八位十六进制 —— 那样字段语义会混，复制粘贴也容易漏位。',
  '「未选」与「选中白色」是两种状态：未选时触发器显示斜线色板与占位文字，不要预填一个颜色冒充默认值。',
  '自定义颜色必须做对比度校验：文字色、背景色这类字段要在提交时用对比度规则把关，选择器本身不替用户判断可读性。',
  '不要在同一个表单里同时给「选主题色」和「填任意色」两个入口 —— 用户会以为是两套体系，最终界面出现一堆游离色。',
]

const pickSteps = (scale: { step: number; hex: string }[], steps: number[]) =>
  steps.map((step) => scale.find((item) => item.step === step)?.hex).filter((hex): hex is string => Boolean(hex))

/** 预设色板全部取自规范色板，不在页面里手写色值 */
const THEME_PRESETS = pickSteps(blueScale, [3, 4, 5, 6, 7, 8, 10, 12])
const FUNCTIONAL_PRESETS = [successScale, warningScale, dangerScale]
  .map((scale) => pickSteps(scale, [8])[0])
  .concat(pickSteps(neutralScale, [12, 9, 6, 4, 2]))

/** 系列色跨品牌色与三个功能色取，同一数据里才分得开 */
const SERIES_PRESETS = [
  pickSteps(blueScale, [9])[0],
  pickSteps(successScale, [8])[0],
  pickSteps(warningScale, [8])[0],
  pickSteps(dangerScale, [8])[0],
  pickSteps(blueScale, [6])[0],
  pickSteps(successScale, [5])[0],
  pickSteps(warningScale, [5])[0],
  pickSteps(dangerScale, [5])[0],
].filter((hex): hex is string => Boolean(hex))

export default function ColorPickerPage() {
  const [brand, setBrand] = useState(pickSteps(blueScale, [9])[0] ?? '')
  const [empty, setEmpty] = useState('')
  const [veil, setVeil] = useState(pickSteps(blueScale, [9])[0] ?? '')
  const [veilAlpha, setVeilAlpha] = useState(50)
  const [titleColor, setTitleColor] = useState(pickSteps(blueScale, [3])[0] ?? '')
  const [accentColor, setAccentColor] = useState(pickSteps(blueScale, [6])[0] ?? '')
  const [backdrop, setBackdrop] = useState('#102C50')
  const [backdropAlpha, setBackdropAlpha] = useState(90)
  const [series, setSeries] = useState<string[]>(SERIES_PRESETS.slice(0, 4))

  return (
    <div className="page">
      <PageHeader
        title="颜色选择器"
        description="让用户给业务字段定一个具体色值，如大屏组件色。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            点触发器展开面板 → 在饱和度与明度面里拖到想要的浓淡与明暗 → 色相条换色系 → 需要精确值时在底部填十六进制 → 有预设的再点一格。拖拽和方向键都能调，Esc 收起。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 已选一个颜色（点击展开）</span>
              <ColorPicker ariaLabel="强调色" presets={THEME_PRESETS} value={brand} onChange={setBrand} />
              <span className="demo-hint">
                当前值：<code>{brand}</code>
              </span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 还没选 · 显示占位</span>
              <ColorPicker ariaLabel="背景色" presets={THEME_PRESETS} value={empty} onChange={setEmpty} allowClear />
              <span className="demo-hint">未选时不预填颜色，避免「看起来已经选过」</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 需要半透明时开放透明度（独立字段）</span>
            <ColorPicker
              ariaLabel="遮罩色"
              presets={THEME_PRESETS}
              value={veil}
              onChange={setVeil}
              alpha
              alphaValue={veilAlpha}
              onAlphaChange={setVeilAlpha}
              allowClear
            />
            <span className="demo-hint">
              色值仍是六位 <code>{veil || '（未选）'}</code>，透明度单独取值：
              <code>{veilAlpha}%</code>
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">大屏配色</h2>
          <p className="section-desc">
            大屏这类允许逐组件调色的界面是颜色选择器最典型的落点：标题色、强调色、背景色三个字段，右边实时预览。色值与透明度分开填，字段旁要写清「用在什么地方」，否则用户只能靠猜。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">大屏组件的三个颜色字段</span>
              <Form layout="vertical">
                <FormItem label="标题文字色" hint="用于大屏标题与栏目名">
                  <ColorPicker
                    ariaLabel="标题文字色"
                    presets={THEME_PRESETS}
                    value={titleColor}
                    onChange={setTitleColor}
                    allowClear
                  />
                </FormItem>
                <FormItem label="强调色" hint="用于强调竖条、高亮数值">
                  <ColorPicker ariaLabel="强调色" presets={THEME_PRESETS} value={accentColor} onChange={setAccentColor} />
                </FormItem>
                <FormItem label="背景色" hint="透明度单独一格，叠在画布底图之上">
                  <ColorPicker
                    ariaLabel="背景色"
                    presets={FUNCTIONAL_PRESETS}
                    value={backdrop}
                    onChange={setBackdrop}
                    alpha
                    alphaValue={backdropAlpha}
                    onAlphaChange={setBackdropAlpha}
                  />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">右侧检查器里的实时预览</span>
              <div
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border-2)',
                  background: backdrop
                    ? `color-mix(in srgb, ${backdrop} ${backdropAlpha}%, transparent)`
                    : 'transparent',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 3,
                      height: 14,
                      borderRadius: 'var(--radius-sm)',
                      background: accentColor || 'transparent',
                    }}
                  />
                  <span style={{ color: titleColor || 'inherit', fontSize: 16, fontWeight: 600 }}>辖区企业分布</span>
                </div>
                <p style={{ margin: '8px 0 0', color: titleColor || 'inherit', opacity: 0.72, fontSize: 14 }}>
                  在营车辆 1,286 辆 · 覆盖 20 个区县
                </p>
              </div>
              <span className="demo-hint">三个字段改动即时反映在预览块上，所见即所得</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">图表系列色</h2>
          <p className="section-desc">
            同一组数据要配多个颜色时，四个字段并排、预设共用一份，下面给一条色带预览顺序。系列色要能一眼分出色差，所以预设按阶位隔档取，不要给相邻两档。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-row">
            {series.map((color, index) => (
              <ColorPicker
                key={index}
                ariaLabel={`系列色 ${index + 1}`}
                presets={SERIES_PRESETS}
                value={color}
                onChange={(next) => setSeries((prev) => prev.map((item, i) => (i === index ? next : item)))}
              />
            ))}
          </div>
          <div style={{ display: 'flex', height: 12, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {series.map((color, index) => (
              <span key={index} style={{ flex: 1, background: color || 'transparent' }} />
            ))}
          </div>
          <span className="demo-hint">色带即顺序：第一个字段是最靠前的系列</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三件事都与颜色有关，但谁的色值可以被改，差别很大。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">颜色选择器</Tag>
            <span className="demo-hint">让用户给某个业务字段定任意色值，如大屏组件色、图表系列色</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">主题色阶</Tag>
            <span className="demo-hint">中台自己的品牌色与 12 阶，只在规范里改，页面不参与</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">语义变量</Tag>
            <span className="demo-hint">页面与组件一律取语义变量，不写死色值</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">开放自由取色，就要承担可读性与一致性的后果。</p>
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
