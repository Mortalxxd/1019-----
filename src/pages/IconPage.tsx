import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/ds'
import PageHeader from '../components/PageHeader'
import { useToast } from '../components/Toast'
import Icon, {
  ICON_CATEGORIES,
  PROJECT_ICONS,
  iconCategoryLabel,
  iconToSvg,
  type IconCategory,
  type IconVariant,
  type ProjectIconMeta,
} from '../icons'
import { copyText } from '../utils/clipboard'
import '../styles/icons.css'

type CategoryFilter = IconCategory | 'all'

const GRID_SIZES = [16, 20, 24, 32]
/** 弹窗预览尺寸是网格尺寸的超集：小尺寸用于核对像素对齐，48 / 96 用于看大图 */
const PREVIEW_SIZES = [...GRID_SIZES, 48, 96]

function matchesQuery(icon: ProjectIconMeta, keyword: string) {
  if (!keyword) return true
  const haystack = [icon.name, icon.zh, ...icon.keywords, iconCategoryLabel(icon.category)]
    .join(' ')
    .toLowerCase()
  return haystack.includes(keyword)
}

function IconCard({
  icon,
  size,
  variant,
  onOpen,
}: {
  icon: ProjectIconMeta
  size: number
  variant: IconVariant
  onOpen: (icon: ProjectIconMeta) => void
}) {
  return (
    <button
      type="button"
      className="icon-library-item"
      onClick={() => onOpen(icon)}
      title={`查看 ${icon.zh}（${icon.name}）`}
      aria-label={`查看图标 ${icon.zh}`}
    >
      <span className="icon-library-glyph">
        <Icon name={icon.name} size={size} variant={variant} />
      </span>
      <span className="icon-library-name">{icon.zh}</span>
      <span className="icon-library-en">{icon.name}</span>
    </button>
  )
}

export default function IconPage() {
  const { showToast } = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [size, setSize] = useState(24)
  const [variant, setVariant] = useState<IconVariant>('outline')
  const [active, setActive] = useState<ProjectIconMeta | null>(null)
  const [previewSize, setPreviewSize] = useState(GRID_SIZES[2])
  const [previewVariant, setPreviewVariant] = useState<IconVariant>('outline')
  const tabsRef = useRef<HTMLDivElement>(null)

  /**
   * 切分类时把被裁掉的页签滑进视野，并带上左右各一屏宽 25%（下限 96px）的上下文，
   * 让相邻被遮挡的页签一起露出来。
   * 蓝条位移与页签条平滑滚动是两条曲线，同时跑会互相抢视觉（看着像卡一下再追），
   * 所以需要横滚时给页签条加 is-indicator-snap，让蓝条直接落位。
   */
  const revealTab = (el: HTMLElement | null) => {
    const strip = tabsRef.current
    if (!strip || !el) return
    const viewLeft = strip.scrollLeft
    const viewRight = viewLeft + strip.clientWidth
    if (el.offsetLeft >= viewLeft && el.offsetLeft + el.offsetWidth <= viewRight) return

    strip.classList.add('is-indicator-snap')
    window.setTimeout(() => strip.classList.remove('is-indicator-snap'), 320)

    const context = Math.max(96, Math.round(strip.clientWidth * 0.25))
    const maxScroll = strip.scrollWidth - strip.clientWidth
    strip.scrollTo({ left: Math.min(maxScroll, Math.max(0, el.offsetLeft - context)), behavior: 'smooth' })
  }

  /** 切到实心时过滤掉没有实心变体的图标，避免出现空卡片 */
  const pool = useMemo(
    () => (variant === 'filled' ? PROJECT_ICONS.filter((item) => item.hasFilled) : PROJECT_ICONS),
    [variant],
  )

  const counts = useMemo(() => {
    const next = new Map<CategoryFilter, number>([['all', pool.length]])
    ICON_CATEGORIES.forEach((item) => next.set(item.id, 0))
    pool.forEach((item) => next.set(item.category, (next.get(item.category) ?? 0) + 1))
    return next
  }, [pool])

  const icons = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return pool.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      return matchesQuery(item, keyword)
    })
  }, [category, pool, query])

  const groups = useMemo(
    () =>
      ICON_CATEGORIES.map((item) => ({ ...item, icons: icons.filter((icon) => icon.category === item.id) })).filter(
        (item) => item.icons.length > 0,
      ),
    [icons],
  )

  const openIcon = useCallback(
    (icon: ProjectIconMeta) => {
      setActive(icon)
      setPreviewSize(size)
      setPreviewVariant(variant === 'filled' && icon.hasFilled ? 'filled' : 'outline')
    },
    [size, variant],
  )

  const closeDialog = useCallback(() => setActive(null), [])

  useEffect(() => {
    if (!active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDialog()
    }
    window.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [active, closeDialog])

  const copySvg = useCallback(
    async (icon: ProjectIconMeta, sizeValue: number, variantValue: IconVariant) => {
      const svg = iconToSvg(icon.name, { size: sizeValue, variant: variantValue })
      const copied = await copyText(svg)
      showToast(copied ? `已复制 ${icon.zh} 的 SVG` : '复制失败，请手动选择代码复制', copied ? 'success' : 'error')
    },
    [showToast],
  )

  const activeSvg = active ? iconToSvg(active.name, { size: previewSize, variant: previewVariant }) : ''

  return (
    <div className="page icon-library-page">
      <PageHeader
        title="图标"
        description="界面里的最小视觉单位，按业务语义归类，可搜索、预览与复制。"
      />

      <section className="card icon-library-overview">
        <div className="icon-library-summary">
          <span className="icon-library-summary-glyph">
            <Icon name="layout-grid" size={22} />
          </span>
          <div>
            <strong>{PROJECT_ICONS.length} 个常用图标</strong>
            <p>
              按 9 类业务语义归类，可搜索、可预览；其中{' '}
              {PROJECT_ICONS.filter((item) => item.hasFilled).length} 个另有实心形态。正文操作用 14–16px，工具栏 16–18px，空状态与强调入口 20–24px。
            </p>
          </div>
        </div>
      </section>

      <section className="card icon-library-workbench">
        <div className="icon-library-toolbar">
          <label className="inp icon-library-search">
            <Icon name="search" size={14} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索中文名、英文名或关键词，如 货车 / truck / 配送"
              aria-label="搜索图标"
            />
          </label>
          <div className="icon-library-controls">
            <div className="icon-library-size" role="group" aria-label="图标形态">
              <span>形态</span>
              {(['outline', 'filled'] as IconVariant[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={variant === item ? 'is-active' : ''}
                  onClick={() => setVariant(item)}
                >
                  {item === 'outline' ? '线性' : '实心'}
                </button>
              ))}
            </div>
            <div className="icon-library-size" role="group" aria-label="图标预览尺寸">
              <span>尺寸</span>
              {GRID_SIZES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={size === item ? 'is-active' : ''}
                  onClick={() => setSize(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="tabs icon-library-tabs" role="tablist" aria-label="图标分类" ref={tabsRef}>
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            className={`tabs-item${category === 'all' ? ' is-active' : ''}`}
            onClick={(event) => {
              revealTab(event.currentTarget)
              setCategory('all')
            }}
          >
            全部<span className="tabs-badge">{counts.get('all')}</span>
          </button>
          {ICON_CATEGORIES.filter((item) => (counts.get(item.id) ?? 0) > 0).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={category === item.id}
              className={`tabs-item${category === item.id ? ' is-active' : ''}`}
              onClick={(event) => {
                revealTab(event.currentTarget)
                setCategory(item.id)
              }}
              title={item.description}
            >
              {item.label}
              <span className="tabs-badge">{counts.get(item.id)}</span>
            </button>
          ))}
        </div>

        <div className="icon-library-meta">
          <span>
            {category === 'all' ? '全部图标' : iconCategoryLabel(category)}
            <b>{icons.length}</b>
          </span>
          <span>点击图标查看大图并复制 SVG</span>
        </div>

        {icons.length ? (
          category === 'all' ? (
            groups.map((group) => (
              <div className="icon-library-group" key={group.id}>
                <div className="icon-library-group-head">
                  <div>
                    <h3>{group.label}</h3>
                    <span>{group.icons.length} 个图标</span>
                  </div>
                  <p>{group.description}</p>
                </div>
                <div className="icon-library-grid">
                  {group.icons.map((item) => (
                    <IconCard key={item.name} icon={item} size={size} variant={variant} onOpen={openIcon} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="icon-library-grid">
              {icons.map((item) => (
                <IconCard key={item.name} icon={item} size={size} variant={variant} onOpen={openIcon} />
              ))}
            </div>
          )
        ) : (
          <div className="icon-library-empty">
            <Icon name="search" size={22} />
            <strong>没有匹配的图标</strong>
            <p>调整搜索词或切换分类后再试。</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setCategory('all')
              }}
            >
              清空筛选
            </Button>
          </div>
        )}
      </section>

      {active && (
        <div className="icon-dialog-mask" onClick={closeDialog} role="presentation">
          <div
            className="icon-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`${active.zh} 图标详情`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="icon-dialog-head">
              <div className="icon-dialog-title">
                <strong>{active.zh}</strong>
                <span className="mono">{active.name}</span>
              </div>
              <div className="icon-dialog-actions">
                <Button
                  type="button"
                  variant="primary" size="small" className="icon-dialog-copy"
                  onClick={() => copySvg(active, previewSize, previewVariant)}
                >
                  <Icon name="copy" size={14} />
                  复制 SVG
                </Button>
                <button
                  type="button"
                  className="icon-dialog-close"
                  onClick={closeDialog}
                  aria-label="关闭图标详情"
                >
                  <Icon name="x" size={16} />
                </button>
              </div>
            </div>

            <div className="icon-dialog-stage">
              <Icon name={active.name} size={previewSize} variant={previewVariant} />
            </div>

            <div className="icon-dialog-controls">
              <div className="icon-library-size" role="group" aria-label="预览形态">
                <span>形态</span>
                {(['outline', 'filled'] as IconVariant[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={item === 'filled' && !active.hasFilled}
                    className={previewVariant === item ? 'is-active' : ''}
                    onClick={() => setPreviewVariant(item)}
                  >
                    {item === 'outline' ? '线性' : '实心'}
                  </button>
                ))}
              </div>
              <div className="icon-library-size" role="group" aria-label="预览尺寸">
                <span>尺寸</span>
                {PREVIEW_SIZES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={previewSize === item ? 'is-active' : ''}
                    onClick={() => setPreviewSize(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <pre className="icon-dialog-code">{activeSvg}</pre>

            {active.hasAccent && (
              <div className="icon-dialog-accent">
                <span className="icon-dialog-accent-title">第二色 · 跟随主题自动变化，也可按场景覆盖</span>
                <div className="icon-dialog-accent-row">
                  <span className="icon-dialog-accent-item">
                    <Icon name={active.name} size={28} variant="filled" />
                    <em>默认</em>
                  </span>
                  <span className="icon-dialog-accent-item">
                    <Icon name={active.name} size={28} variant="filled" accent="color-warning-solid" />
                    <em>警示色</em>
                  </span>
                  <span className="icon-dialog-accent-item">
                    <Icon name={active.name} size={28} variant="filled" accent="color-primary-solid" />
                    <em>主色</em>
                  </span>
                </div>
                <span className="icon-dialog-accent-hint">
                  默认第二色由图标当前色派生，放进主色按钮或深色画布都不用另配；要换真正的第二个色相时给图标指定语义变量。
                </span>
              </div>
            )}

            <div className="icon-dialog-meta">
              <span>分类：{iconCategoryLabel(active.category)}</span>
              {active.keywords.length > 0 && <span>关键词：{active.keywords.join(' / ')}</span>}
              {active.hasAccent && <span>含第二色层</span>}
              {active.isCustom && <span>自绘图形</span>}
              {!active.hasFilled && <span>该图标暂无实心变体</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
