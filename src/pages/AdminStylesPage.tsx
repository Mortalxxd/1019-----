import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import ScaleStage from '../components/ScaleStage'
import AnalyticsDashboard from '../components/adminPreviews/AnalyticsDashboard'
import OpsConsole from '../components/adminPreviews/OpsConsole'
import TrainingInsight from '../components/adminPreviews/TrainingInsight'
import TrainingConsole from '../components/adminPreviews/TrainingConsole'
import TrainingPortal from '../components/adminPreviews/TrainingPortal'
import TrainingWorkbench from '../components/adminPreviews/TrainingWorkbench'

/** 设计稿尺寸：所有后台风格统一按 1440 × 940 绘制，再等比缩放到容器宽度 */
const DESIGN_WIDTH = 1440
const DESIGN_HEIGHT = 940

/** 放大浮层的内边距与底部切换条高度，需与 admin-preview.css 里的 .style-viewer-* 一致 */
const VIEWER_PAD_X = 14
const VIEWER_PAD_TOP = 16
const VIEWER_BAR_HEIGHT = 52

const ADMIN_STYLES = [
  {
    key: 'training-analytics',
    name: '安全培训数据台',
    en: 'Training Analytics',
    desc: '面向道路运输企业的安全教育培训后台：左侧固定培训目录（安全教育培训、岗前、违章、继续教育、两类人员、课时管理），右侧自上而下是指标卡、课时趋势、达标率与培训记录表格。',
    tags: ['侧边目录 232px', '整屏铺满', '指标卡 ×4', '折线 + 环形图', '培训记录表格'],
    Preview: AnalyticsDashboard,
  },
  {
    key: 'training-portal',
    name: '安全培训门户',
    en: 'Training Portal',
    desc: '深蓝左侧目录 + 白色顶栏 + 可关闭多页签的门户式工作台：欢迎横幅、应用中心九宫格、待办环形统计、待办清单与培训类型占比，右侧固定通知公告与培训日程。',
    tags: ['蓝色目录 200px', '多页签', '应用中心 ×8', '环形待办', '通知 + 日程'],
    Preview: TrainingPortal,
  },
  {
    key: 'training-insight',
    name: '培训数据洞察',
    en: 'Training Insight',
    desc: '白底左侧导航 + 顶部筛选与通栏搜索的数据洞察台：一行核心指标、分公司完成度柱状图、2×2 彩色统计卡、学时趋势折线与热门课程排行，底部为培训资源库卡片。',
    tags: ['白底目录 156px', '通栏搜索', '指标 ×5', '柱状 + 折线', '课程排行 TOP8'],
    Preview: TrainingInsight,
  },
  {
    key: 'training-workbench',
    name: '培训运营工作台',
    en: 'Training Workbench',
    desc: '商家工作台式运营台：顶部栏与左侧图标栏共用一层浅色底纹（中间不打断），二级菜单与内容合并为一块圆角白色面板；内容区以渐变数据卡领衔，配描边指标组、培训活跃度与提升计划，底部为解读、核心策略与建议工具。',
    tags: ['图标导航 84px', '二级菜单 152px', '一体化白面板', '渐变数据卡', '策略与工具'],
    Preview: TrainingWorkbench,
  },
  {
    key: 'training-console',
    name: '培训管理控制台',
    en: 'Training Console',
    desc: '深蓝侧栏 + 白色顶栏的中台控制台：顶部欢迎横幅带插画，四张彩色指标卡领衔，第二行是双线趋势图、类型占比环图与系统公告，第三行是待办事项、快捷入口九宫格与本月数据概览。',
    tags: ['深蓝侧栏 220px', '欢迎横幅', '彩色指标 ×4', '双线趋势 + 环图', '待办 + 快捷入口'],
    Preview: TrainingConsole,
  },
  {
    key: 'ops-console',
    name: '监管运营台',
    en: 'Ops Console',
    desc: '深色顶栏与深色左侧目录连成一体的监管后台：顶栏左侧品牌 + 平台名、右侧版本说明 / 更新通告 / 监管主体切换 / 消息与账号；目录按「概览 · 协同办理 · 安全管理」三组纵向排列，选中项为主题色实色块 + 白字白图标，其余为白系文字，底部留建筑剪影与品牌标语；内容区自上而下是筛选行、六张指标卡、趋势与来源占比、辖区堆叠条与类型占比、时长与逾期排行。',
    tags: ['深色顶栏 56px', '深色目录 224px', '目录三组', '指标卡 ×6', '趋势 + 环图 ×2', '堆叠条 + 排行'],
    Preview: OpsConsole,
  },
]

const STYLE_NOTES = [
  '所有后台风格按 1440 × 940 设计稿绘制，展示时按容器宽度等比缩放，不做任何重排。',
  '缩略展示统一用「浅色底纹 + 卡片投影」承托画面，点击画面即进入放大查看，不再单独放按钮。',
  '配色、字号、圆角与阴影全部引用中台语义变量，暗色主题下自动跟随，不另设一套皮肤。',
  '导航层沿用「顶部一级目录 + 左侧一二级目录」口径，内容区只出现一个主标题。',
  '弥散背景、图表渐变等装饰性元素允许使用自定义裸色，但不用于承载信息或交互。',
  '一屏内只保留一个主视点：主图表占左侧约 62%，右侧放占比类卡片，次要信息沉到底部表格。',
  '业务字段按道路运输安全培训场景组织：企业、培训类型（岗前 / 安全 / 违章 / 继续教育 / 两类人员）、学时与达标状态。',
]

function ZoomIcon() {
  return <Icon name="zoomIn" size={16} />
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return <Icon name={direction === 'left' ? 'chevronLeft' : 'chevronRight'} size={22} />
}

export default function AdminStylesPage() {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  /**
   * 浮层不留外框和标题，画面尽量铺满：
   * 可用宽度 = 视口 − 左右各 14；可用高度 = 视口 − 上内边距 16 − 底部切换条 52。
   * 这里先算出等比缩放比，再把舞台尺寸钉死，避免舞台撑满后画面靠左。
   */
  const viewerScale = Math.min(
    1,
    (viewport.width - VIEWER_PAD_X * 2) / DESIGN_WIDTH,
    (viewport.height - VIEWER_PAD_TOP - VIEWER_BAR_HEIGHT) / DESIGN_HEIGHT,
  )
  const viewerStageWidth = Math.round(DESIGN_WIDTH * viewerScale)
  const viewerStageHeight = Math.round(DESIGN_HEIGHT * viewerScale)

  /** 左右翻页按钮：画面两侧还有余量就放到画面外侧，放不下就压在画面上（黑色半透明） */
  const viewerSideSlack = Math.max(0, (viewport.width - VIEWER_PAD_X * 2 - viewerStageWidth) / 2)
  const viewerArrowInset = viewerSideSlack >= 68 ? Math.round(viewerSideSlack - 56) : 10

  const closeViewer = useCallback(() => setViewerIndex(null), [])
  const step = useCallback((delta: number) => {
    setViewerIndex((current) => {
      if (current === null) return current
      const next = current + delta
      if (next < 0 || next >= ADMIN_STYLES.length) return current
      return next
    })
  }, [])

  useEffect(() => {
    if (viewerIndex === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeViewer()
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewerIndex, closeViewer, step])

  const activeStyle = viewerIndex === null ? null : ADMIN_STYLES[viewerIndex]

  return (
    <div className="page">
      <PageHeader
        title="后台风格"
        description="整站骨架的缩略样本，点击可放大对比版式与密度。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">风格总览</h2>
          <p className="section-desc">
            当前收录 {ADMIN_STYLES.length} 种风格：数据看板、门户工作台、数据洞察、运营工作台、管理控制台与监管运营台，业务口径都是道路运输企业安全教育培训。后续按同一尺寸继续补充，样本只用于看整体版式与信息密度，具体组件口径见对应组件页。
          </p>
        </div>
        <div className="admin-style-list">
          {ADMIN_STYLES.map((style, index) => (
            <article className="admin-style-item" key={style.key}>
              <div className="admin-style-head">
                <div className="admin-style-title-wrap">
                  <h3 className="admin-style-name">
                    {style.name}
                    <span className="mono admin-style-en">{style.en}</span>
                    <span className="mono admin-style-index">{String(index + 1).padStart(2, '0')}</span>
                  </h3>
                  <p className="admin-style-desc">{style.desc}</p>
                </div>
                <div className="admin-style-tags">
                  {style.tags.map((tag) => (
                    <span className="admin-style-tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="admin-style-stage">
                <button
                  type="button"
                  className="admin-style-frame"
                  onClick={() => setViewerIndex(index)}
                  aria-label={`放大查看：${style.name}`}
                >
                  <ScaleStage designWidth={DESIGN_WIDTH} designHeight={DESIGN_HEIGHT} maxScale={0.82}>
                    <style.Preview />
                  </ScaleStage>
                  <span className="admin-style-mask">
                    <span className="admin-style-mask-pill">
                      <ZoomIcon />
                      放大查看
                    </span>
                  </span>
                </button>
              </div>

              <div className="admin-style-foot">
                <span className="admin-style-meta">
                  设计稿 {DESIGN_WIDTH} × {DESIGN_HEIGHT} · 等比缩放展示 · 点击画面可放大
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">风格约定</h2>
          <p className="section-desc">新增风格时沿用同一套骨架尺寸与颜色口径，只替换版式与信息组织方式。</p>
        </div>
        <ul className="note-list">
          {STYLE_NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>

      {activeStyle &&
        viewerIndex !== null &&
        createPortal(
          <div
            className="style-viewer-overlay"
            role="presentation"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeViewer()
            }}
          >
          <div className="style-viewer" role="dialog" aria-modal="true" aria-label={`${activeStyle.name} 放大查看`}>
            <div
              className="style-viewer-body"
              role="presentation"
              onClick={(event) => {
                if (event.target === event.currentTarget) closeViewer()
              }}
            >
              <div
                className="style-viewer-stage"
                style={{ width: viewerStageWidth, height: viewerStageHeight }}
              >
                <ScaleStage
                  designWidth={DESIGN_WIDTH}
                  designHeight={DESIGN_HEIGHT}
                  maxScale={1}
                  maxHeight={viewerStageHeight}
                >
                  <activeStyle.Preview />
                </ScaleStage>
              </div>

              <button
                type="button"
                className="style-viewer-arrow is-prev"
                style={{ left: viewerArrowInset, right: 'auto' }}
                onClick={() => step(-1)}
                disabled={viewerIndex === 0}
                aria-label="查看上一个风格"
              >
                <ChevronIcon direction="left" />
              </button>

              <button
                type="button"
                className="style-viewer-arrow is-next"
                style={{ left: 'auto', right: viewerArrowInset }}
                onClick={() => step(1)}
                disabled={viewerIndex === ADMIN_STYLES.length - 1}
                aria-label="查看下一个风格"
              >
                <ChevronIcon direction="right" />
              </button>
            </div>

            <div className="style-viewer-bar">
              <div className="style-viewer-dots" role="presentation">
                {ADMIN_STYLES.map((style, index) => (
                  <button
                    key={style.key}
                    type="button"
                    className={`style-viewer-dot${index === viewerIndex ? ' is-active' : ''}`}
                    onClick={() => setViewerIndex(index)}
                    aria-label={`查看第 ${index + 1} 个风格：${style.name}`}
                  />
                ))}
              </div>
              <span className="mono style-viewer-counter">
                {viewerIndex + 1} / {ADMIN_STYLES.length}
              </span>
              <span className="style-viewer-tip">← → 切换风格 · Esc 关闭</span>
              <button type="button" className="style-viewer-close" onClick={closeViewer} aria-label="关闭放大查看">
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
