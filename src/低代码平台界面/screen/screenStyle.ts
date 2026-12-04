/**
 * 大屏组件的样式拼装。
 *
 * 组件有 60 个样式键，如果分散在画布和内容里各拼一遍必然对不齐，
 * 所以统一在这里出「位置盒 / 外框 / 标题栏 / 正文文字」四组样式对象：
 * 画布负责位置与选中框，组件内容负责外框与标题，两边共用同一份计算。
 */

import type { CSSProperties } from 'react'
import { screenThemeOf, type ScreenComponent } from './screenData'

/** 文本 / 时钟 / 图片三类是「裸内容」，不画面板底与边框（原型 bare 列表） */
const BARE_TYPES = ['text', 'clock', 'image']

export function isBare(type: string) {
  return BARE_TYPES.includes(type)
}

function gradient(angle: number, from: string, to: string) {
  return `linear-gradient(${angle}deg, ${from}, ${to})`
}

export function boxStyle(component: ScreenComponent): CSSProperties {
  return {
    left: `${component.x}px`,
    top: `${component.y}px`,
    width: `${component.w}px`,
    height: `${component.h}px`,
    zIndex: component.z,
    opacity: component.opacity,
  }
}

/**
 * 裸内容（文本 / 时钟 / 图片）默认不画底和边框（原型 bare 口径）。
 * 例外：**显式配了背景图**时铺该图 —— 大屏顶部标题栏就是把设计稿底板
 * 作为标题背景，不然只能靠另叠一个图片组件去垫，拖动时两张会错位。
 */
export function bareBackdrop(component: ScreenComponent): CSSProperties | null {
  if (!component.bgImage) return null
  return {
    backgroundImage: `url(${component.bgImage})`,
    backgroundColor: component.background || 'transparent',
    backgroundSize:
      component.bgFit === 'stretch' ? '100% 100%' : component.bgFit === 'repeat' ? 'auto' : component.bgFit,
    backgroundPosition: component.bgFit === 'repeat' ? 'left top' : 'center',
    backgroundRepeat: component.bgFit === 'repeat' ? 'repeat' : 'no-repeat',
    /* 浅色底板上的标题要能自己指定字色，不能一律继承画布的白字 */
    color: component.color || undefined,
  }
}

export function frameStyle(component: ScreenComponent, themeKey: string): CSSProperties {
  const preset = screenThemeOf(themeKey)
  const style: CSSProperties = {
    color: component.color || preset.theme.text,
    paddingTop: component.padTop,
    paddingRight: component.padRight,
    paddingBottom: component.padBottom,
    paddingLeft: component.padLeft,
    boxSizing: 'border-box',
  }

  if (isBare(component.type)) {
    style.background = 'transparent'
    style.border = 'none'
    return style
  }

  if (component.transparentBackground) {
    style.background = 'transparent'
  } else if (component.bgImage) {
    style.backgroundImage = `url(${component.bgImage})`
    style.backgroundColor = component.background
    style.backgroundSize =
      component.bgFit === 'stretch' ? '100% 100%' : component.bgFit === 'repeat' ? 'auto' : component.bgFit
    style.backgroundPosition = component.bgFit === 'repeat' ? 'left top' : 'center'
    style.backgroundRepeat = component.bgFit === 'repeat' ? 'repeat' : 'no-repeat'
  } else if (component.bgGradient) {
    style.backgroundImage = gradient(
      component.bgGradientAngle ?? 135,
      component.background,
      component.bgGradientEnd || preset.canvas.backgroundEnd,
    )
    style.backgroundColor = component.background
  } else {
    style.background = component.background
  }

  // 圆角与切角互斥：切角大于 0 时圆角强制 0（原型口径）
  const radius = component.radius ?? 8
  const corners = [component.radiusTL, component.radiusTR, component.radiusBR, component.radiusBL]
  if (component.chamfer > 0) {
    style.borderRadius = 0
    style.clipPath = `polygon(${component.chamfer}px 0, 100% 0, 100% calc(100% - ${component.chamfer}px), calc(100% - ${component.chamfer}px) 100%, 0 100%, 0 ${component.chamfer}px)`
  } else if (corners.some((item) => item !== null && item !== undefined)) {
    style.borderRadius = corners.map((item) => `${item ?? radius}px`).join(' ')
  } else {
    style.borderRadius = `${radius}px`
  }

  const borderWidth = component.borderWidth ?? 1
  style.border =
    borderWidth > 0 ? `${borderWidth}px ${component.borderStyle || 'solid'} ${component.borderColor || '#5387bc'}` : 'none'

  if (component.glowSize > 0) {
    style.boxShadow = `0 0 ${component.glowSize}px ${component.glowColor}`
  }
  if (component.shadowOpacity > 0) {
    const shadow = `${component.shadowX}px ${component.shadowY}px ${component.shadowBlur}px ${component.shadowSpread}px rgba(0,0,0,${component.shadowOpacity})`
    style.boxShadow = style.boxShadow ? `${String(style.boxShadow)}, ${shadow}` : shadow
  }
  if (component.bgBlur > 0) {
    style.backdropFilter = `blur(${component.bgBlur}px)`
  }
  return style
}

export function titleBarStyle(component: ScreenComponent): CSSProperties {
  const style: CSSProperties = {
    height: `${component.titleHeight || 32}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent:
      component.titleAlign === 'center' ? 'center' : component.titleAlign === 'right' ? 'flex-end' : 'flex-start',
    padding: '0 10px',
    boxSizing: 'border-box',
    fontSize: `${component.titleFontSize || component.fontSize || 16}px`,
    fontWeight: (component.titleFontWeight ?? (component.titleBold ? 700 : 400)) as CSSProperties['fontWeight'],
    color: component.titleColor || undefined,
  }
  if (component.titleBgType === 'solid' && component.titleBgColor) {
    style.background = component.titleBgColor
  } else if (component.titleBgType === 'gradient') {
    style.background = gradient(
      component.titleBgAngle ?? 90,
      component.titleBgColor || 'rgba(77,145,255,0.28)',
      component.titleBgEnd || 'transparent',
    )
  } else if (component.titleBgType === 'image' && component.titleBgImage) {
    style.backgroundImage = `url(${component.titleBgImage})`
    style.backgroundSize = '100% 100%'
  }
  return style
}

export function dividerStyle(component: ScreenComponent): CSSProperties {
  return {
    height: 0,
    borderTop: `${component.dividerWidth ?? 1}px solid ${component.dividerColor || 'currentColor'}`,
    opacity: 0.35,
  }
}

export function textStyle(component: ScreenComponent): CSSProperties {
  const style: CSSProperties = {
    fontSize: `${component.fontSize}px`,
    fontWeight: component.fontWeight as CSSProperties['fontWeight'],
    lineHeight: component.lineHeight,
    letterSpacing: `${component.letterSpacing}px`,
    fontFamily: component.fontFamily || undefined,
  }
  if (component.textGradient) {
    style.backgroundImage = gradient(
      component.textGradientAngle ?? 90,
      component.color,
      component.textGradientEnd || '#4d91ff',
    )
    style.backgroundClip = 'text'
    style.WebkitBackgroundClip = 'text'
    style.color = 'transparent'
  }
  if (component.textGlowSize > 0) {
    style.textShadow = `0 0 ${component.textGlowSize}px ${component.textGlowColor}`
  }
  return style
}
