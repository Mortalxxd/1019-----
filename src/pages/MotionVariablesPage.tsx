import PageHeader from '../components/PageHeader'
import TokenTable from '../components/TokenTable'
import type { TokenItem } from '../data/variables'

const Z_TOKENS: TokenItem[] = [
  { token: '--z-base', name: '基础层', value: '0', usage: '默认文档流内容' },
  { token: '--z-sticky', name: '吸顶 / 固定列', value: '10', usage: '表头吸顶、固定列、局部粘性元素' },
  { token: '--z-dropdown', name: '下拉浮层', value: '100', usage: '选择器、日期、气泡、弹出面板' },
  { token: '--z-mask', name: '遮罩', value: '1000', usage: '弹窗与抽屉背后的遮罩' },
  { token: '--z-modal', name: '弹窗 / 抽屉', value: '1010', usage: '浮层主体，永远盖住遮罩' },
  { token: '--z-message', name: '全局提示', value: '1200', usage: 'Message / Toast，最高层' },
]

const DURATION_TOKENS: TokenItem[] = [
  { token: '--duration-fast', name: '快', value: '0.16s', usage: '颜色、边框、图标等即时反馈' },
  { token: '--duration-base', name: '标准', value: '0.18s', usage: '悬停、展开收起、页签指示条（主档）' },
  { token: '--duration-slow', name: '慢', value: '0.24s', usage: '弹窗入场、面板滑入' },
  { token: '--duration-slower', name: '更慢', value: '0.42s', usage: '较大面积的形变与位移' },
]

const EASE_TOKENS: TokenItem[] = [
  { token: '--ease-standard', name: '标准缓动', value: 'cubic-bezier(0.4, 0, 0.2, 1)', usage: '绝大多数过渡，起步快、收尾稳' },
  { token: '--ease-out', name: '缓出', value: 'ease-out', usage: '元素入场、淡入' },
  { token: '--ease-linear', name: '线性', value: 'linear', usage: '循环动画：旋转、骨架屏流光' },
]

const BREAKPOINT_TOKENS: TokenItem[] = [
  { token: '--breakpoint-sm', name: '小屏', value: '640px', usage: '窄屏单列化' },
  { token: '--breakpoint-md', name: '中屏', value: '900px', usage: '侧栏收起、双列改单列' },
  { token: '--breakpoint-lg', name: '大屏', value: '1024px', usage: '内容区开始压缩留白' },
  { token: '--breakpoint-xl', name: '宽屏', value: '1279px', usage: '宽屏适配的收尾档' },
]

const OPACITY_TOKENS: TokenItem[] = [
  { token: '--opacity-disabled', name: '禁用', value: '0.4', usage: '禁用态控件与文字' },
  { token: '--opacity-muted', name: '降级', value: '0.6', usage: '次要信息、非激活内容' },
]

const NOTES = [
  '层级只用这 6 档，页面里不要再写裸 z-index；浮层之间需要压叠时按档位加 1（如 --z-modal + 1）。',
  '过渡时长优先 --duration-base，只有大面积位移才用慢档，避免整体变迟钝。',
  '断点分四档用于响应式切换；页面局部的一次性断点不另建档，但要记进治理清单。',
  '禁用态优先用透明度变量，不要另造一套灰色文字与边框。',
]

export default function MotionVariablesPage() {
  return (
    <div className="page">
      <PageHeader
        title="层级、动效与透明度"
        description="浮层层级、过渡节奏与响应式档位的统一口径。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">层级</h2>
          <p className="section-desc">
            按「谁必须盖住谁」划分，而不是按数值大小自由取值。数值由历史裸值归并而来，迁移时视觉不变。
          </p>
        </div>
        <TokenTable items={Z_TOKENS} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">动效时长</h2>
          <p className="section-desc">时长越短，交互越「跟手」；只有视觉位移较大时才需要拉长。</p>
        </div>
        <TokenTable items={DURATION_TOKENS} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">缓动曲线</h2>
          <p className="section-desc">同一页面内的过渡应使用同一条曲线，避免快慢与手感不一致。</p>
        </div>
        <TokenTable items={EASE_TOKENS} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">响应式断点</h2>
          <p className="section-desc">只收历史使用最多的四档；一次性断点留在页面内，并登记进治理清单。</p>
        </div>
        <TokenTable items={BREAKPOINT_TOKENS} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">透明度</h2>
          <p className="section-desc">禁用与降级统一用透明度表达，不新增灰色色值。</p>
        </div>
        <TokenTable items={OPACITY_TOKENS} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">这几组变量的意义在于「统一口径」，不是「多几个变量」。</p>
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