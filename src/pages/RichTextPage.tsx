import { Toaster } from 'sonner'

import { PlateEditor } from '../components/editor/plate-editor'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'

const GROUP_ROWS = [
  {
    actions: '撤销、重做',
    group: '历史',
    note: '对应 Ctrl+Z / Ctrl+Shift+Z，编辑状态变化时可用性自动切换',
  },
  {
    actions: '插入、段落类型、字号',
    group: '段落',
    note: '插入面板给出链接、图片、表格、公式等入口；段落类型可在正文、标题、列表、引用之间互相转换',
  },
  {
    actions: '加粗、斜体、下划线、删除线、字体颜色、背景颜色、上标、下标',
    group: '字符',
    note: '选中文字后按图标切换，再点一次取消；颜色面板提供预设色板与透明度控制',
  },
  {
    actions: '行高、减少缩进、增加缩进、对齐、有序列表、无序列表、待办列表',
    group: '块样式',
    note: '行高与缩进贴在对齐左侧，作用于光标所在块；列表支持多级嵌套',
  },
  {
    actions: '链接、表格、表情',
    group: '插入',
    note: '链接与表格用浮层输入，表格通过网格选择行列数',
  },
  {
    actions: '图片',
    group: '媒体',
    note: '支持从本地上传或粘贴链接插入，图片可拖动边缘缩放并支持图注',
  },
]

const TYPE_ROWS = [
  { item: '标题 1', spec: '36px / 700', usage: '文档主标题，一篇只出现一次' },
  { item: '标题 2', spec: '24px / 600', usage: '章节标题，用于一级结构' },
  { item: '标题 3', spec: '20px / 600', usage: '小节标题，用于二级结构' },
  { item: '正文', spec: '16px / 行高 1.7', usage: '默认段落，字号可在 10～36px 之间调整' },
  { item: '列表', spec: '16px / 缩进 24px', usage: '无序、有序与待办三种形态，支持多级' },
  { item: '引用', spec: '16px / 左侧竖线', usage: '用于强调条文、批复意见等' },
  { item: '代码块', spec: '14px / 等宽字体', usage: '带语言选择与行号，长内容横向滚动' },
  { item: '表格', spec: '表头 16px / 600', usage: '支持合并单元格、列宽拖动与整行整列操作' },
  { item: '图片', spec: '最大宽度 100%', usage: '可缩放、可添加图注，支持全屏预览' },
]

const SIZE_ROWS = [
  { item: '工具栏按钮', spec: '32 × 32px', usage: '圆角 6px，图标 16px，悬停显示浅底' },
  { item: '工具栏分组', spec: '间距 2px + 分隔线', usage: '分组之间用 1px 竖线区隔' },
  { item: '浮层内边距', spec: '4px', usage: '下拉与浮层统一内边距，选项高 32px' },
  { item: '正文左右留白', spec: '64px', usage: '窄屏自动收缩为容器宽度' },
  { item: '正文块间距', spec: '8px', usage: '块之间统一 8px，标题上方额外 16px' },
  { item: '圆角', spec: '4 / 6 / 8px', usage: '按钮 6px，浮层 8px，色块 4px' },
]

const COLOR_ROWS = [
  { token: '主题色', usage: '主按钮、选中态、链接、光标与选区', variable: 'color-primary-solid' },
  { token: '文字色 1', usage: '正文与标题', variable: 'color-text-1' },
  { token: '文字色 3', usage: '占位文字、辅助说明', variable: 'color-text-3' },
  { token: '边框色 1', usage: '工具栏、表格、浮层描边', variable: 'color-border-1' },
  { token: '填充色 1', usage: '悬停底、输入框底色', variable: 'color-fill-1' },
  { token: '填充色 2', usage: '选中底、色板选中框', variable: 'color-fill-2' },
  { token: '警告底色', usage: '高亮标记底色', variable: 'color-warning-bg-selected' },
  { token: '危险色', usage: '删除、批注异常等强提示', variable: 'color-danger-solid' },
]

const NOTES = [
  '正文默认进入编辑态，输入即可保存；标题、列表、引用等结构通过工具栏或快捷输入转换。',
  '选中文字不会浮出气泡工具条，字符样式与链接统一在顶部固定工具栏操作，避免遮挡正文。',
  '支持粘贴 Word、网页与 Markdown 内容，保留标题层级、表格、列表与链接结构。',
  '拖动手柄可调整块的顺序，块左侧的菜单提供复制、删除、转为其他块类型等操作。',
  '只读态下工具栏自动收起，正文仍可选择与复制；禁用态整体降透明度且不可聚焦。',
  '所有弹层关闭后焦点回到正文，保证键盘操作不断链。',
]

export default function RichTextPage() {
  return (
    <div className="page">
      <PageHeader
        description="长文本录入，标题、列表、表格与图片一站排好。"
        title="富文本"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">编辑器总览</h2>
          <p className="section-desc">
            顶部为固定工具栏，按历史、段落、字符、块样式、插入、媒体分组排列，宽度不足时按钮组自动折行。
            正文区域可直接编辑，选中文字不再浮出气泡工具条。
          </p>
        </div>
        <div className="plate-demo">
          <PlateEditor />
          <Toaster position="top-center" />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">工具栏分组</h2>
          <p className="section-desc">
            功能按使用频率从高到低排列，同组功能内聚，不同组之间用竖线区隔。
          </p>
        </div>
        <SpecTable
          head={['分组', '包含功能', '说明']}
          cellClass={[undefined, undefined, 'cell-note']}
          rows={GROUP_ROWS.map((row) => ({
            key: row.group,
            cells: [row.group, row.actions, row.note],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">正文排版</h2>
          <p className="section-desc">
            正文层级沿用中台字号与行高，层级之间靠字号和字重区分，不额外加色块。
          </p>
        </div>
        <SpecTable
          head={['类型', '字号 / 字重', '使用场景']}
          cellClass={[undefined, 'cell-mono', 'cell-note']}
          rows={TYPE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">工具栏、浮层与正文留白，都落在中台统一的间距与圆角内。</p>
        </div>
        <SpecTable
          head={['项目', '规格', '说明']}
          cellClass={[undefined, 'cell-mono', 'cell-note']}
          rows={SIZE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">
            编辑器内所有颜色随亮色、暗色主题自动切换，不单独维护第二套色值。
          </p>
        </div>
        <SpecTable
          head={['用途', '对应变量', '出现位置']}
          cellClass={[undefined, 'cell-mono', 'cell-note']}
          rows={COLOR_ROWS.map((row) => ({
            key: row.variable,
            cells: [row.token, row.variable, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用说明</h2>
          <p className="section-desc">编辑、选中、插入与状态切换的约定。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
