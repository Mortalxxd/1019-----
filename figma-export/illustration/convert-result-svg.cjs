/**
 * Figma 导出图 → 中台资产（src/assets/result/*.svg）
 *
 * 三张导出图（成功 / 警告 / 失败）的路径数据原样保留，只做三件事：
 * 1. 硬编码色值换成中台语义变量 —— 导出图用的本来就是功能色阶（已逐值核对：
 *    #E6F6EB = --color-success-bg、#5BB98B = --color-success-border-hover、
 *    #30A46C = --color-success-solid、#8ECEAA = --color-success-border），换变量不换观感；
 * 2. 白色卡片由「整块圆角矩形」裁成「主体上方露出的那一条带」—— 暗色下
 *    `-border-hover` 是半透明叠加色，整块矩形会被主体透出来，变成一段双色矩形；
 * 3. 信息态按警告态同构派生（配色换 primary 蓝，徽标符号换成小写 i）。
 *
 * 用法：node figma-export/illustration/convert-result-svg.cjs
 */
const fs = require('node:fs')
const path = require('node:path')

const OUT = path.resolve('src/assets/result')

/* 原图路径数据（114×114，逐字照抄 Figma 导出） */
const P = {
  bg: 'M57 103C84.062 103 106 81.062 106 54C106 26.938 84.062 5 57 5C29.938 5 8 26.938 8 54C8 81.062 29.938 103 57 103Z',
  /* 原件是 29,28 54×52 r6 的整块卡片；底部收到 y=37（主体上沿），只留露出的带 */
  card: 'M77 28H35C31.6863 28 29 30.6863 29 34V37H83V34C83 30.6863 80.3137 28 77 28Z',
  body: 'M80.5 37H31.5C28.1863 37 25.5 39.6863 25.5 43V95C25.5 98.3137 28.1863 101 31.5 101H80.5C83.8137 101 86.5 98.3137 86.5 95V43C86.5 39.6863 83.8137 37 80.5 37Z',
  line1:
    'M69.25 49H38.75C37.5074 49 36.5 50.0074 36.5 51.25C36.5 52.4926 37.5074 53.5 38.75 53.5H69.25C70.4926 53.5 71.5 52.4926 71.5 51.25C71.5 50.0074 70.4926 49 69.25 49Z',
  line2:
    'M55.25 61.5H38.75C37.5074 61.5 36.5 62.5074 36.5 63.75C36.5 64.9926 37.5074 66 38.75 66H55.25C56.4926 66 57.5 64.9926 57.5 63.75C57.5 62.5074 56.4926 61.5 55.25 61.5Z',
  chip: 'M40.25 75H39.75C37.9551 75 36.5 76.4551 36.5 78.25C36.5 80.0449 37.9551 81.5 39.75 81.5H40.25C42.0449 81.5 43.5 80.0449 43.5 78.25C43.5 76.4551 42.0449 75 40.25 75Z',
  badge:
    'M86 109.5C95.3888 109.5 103 101.889 103 92.5C103 83.1112 95.3888 75.5 86 75.5C76.6112 75.5 69 83.1112 69 92.5C69 101.889 76.6112 109.5 86 109.5Z',
  ring: 'M38.3996 16.9996C38.3996 18.8774 36.8774 20.3996 34.9996 20.3996C33.1218 20.3996 31.5996 18.8774 31.5996 16.9996C31.5996 15.1218 33.1218 13.5996 34.9996 13.5996C36.8774 13.5996 38.3996 15.1218 38.3996 16.9996Z',
  starSmall: 'M82.5 17L83.455 20.545L87 21.5L83.455 22.455L82.5 26L81.545 22.455L78 21.5L81.545 20.545L82.5 17Z',
  starBig: 'M6.5 27.5L7.879 32.621L13 34L7.879 35.379L6.5 40.5L5.121 35.379L0 34L5.121 32.621L6.5 27.5Z',
  dot: 'M99.4992 54.7992C100.493 54.7992 101.299 53.9933 101.299 52.9992C101.299 52.0051 100.493 51.1992 99.4992 51.1992C98.5051 51.1992 97.6992 52.0051 97.6992 52.9992C97.6992 53.9933 98.5051 54.7992 99.4992 54.7992Z',
}

/** 徽标符号：成功 / 失败 / 警告取自导出图；信息态按警告同构派生（圆点上、竖条下） */
const MARK = {
  success: '<path d="M79 93.8L83.8 99L94 87" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke="var(--color-white)"/>',
  danger:
    '<path d="M79.9004 86.4004L92.1004 98.6004M92.1004 86.4004L79.9004 98.6004" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke="var(--color-white)"/>',
  warning:
    '<path d="M86 99C87.6569 99 89 100.343 89 102C89 103.657 87.6569 105 86 105C84.3431 105 83 103.657 83 102C83 100.343 84.3431 99 86 99ZM86 80C87.1046 80 88 80.8954 88 82V95C88 96.1046 87.1046 97 86 97C84.8954 97 84 96.1046 84 95V82C84 80.8954 84.8954 80 86 80Z" fill="var(--color-white)"/>',
  primary:
    '<path d="M86 80C87.6569 80 89 81.3431 89 83C89 84.6569 87.6569 86 86 86C84.3431 86 83 84.6569 83 83C83 81.3431 84.3431 80 86 80ZM86 88C87.1046 88 88 88.8954 88 90V103C88 104.105 87.1046 105 86 105C84.8954 105 84 104.105 84 103V90C84 88.8954 84.8954 88 86 88Z" fill="var(--color-white)"/>',
}

function build(state) {
  return `<svg width="114" height="114" viewBox="0 0 114 114" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="${P.bg}" fill="var(--color-${state}-bg)"/>
  <path d="${P.card}" fill="var(--color-bg-white)"/>
  <path d="${P.body}" fill="var(--color-${state}-border-hover)"/>
  <path d="${P.line1}" fill="var(--color-white)"/>
  <path d="${P.line2}" fill="var(--color-white)"/>
  <path d="${P.chip}" fill="var(--color-white)"/>
  <path d="${P.badge}" fill="var(--color-${state}-solid)"/>
  ${MARK[state]}
  <path d="${P.ring}" stroke-width="1.8" stroke="var(--color-${state}-border)"/>
  <path d="${P.starSmall}" fill="var(--color-${state}-border)"/>
  <path d="${P.starBig}" fill="var(--color-${state}-border)"/>
  <path d="${P.dot}" fill="var(--color-${state}-border)"/>
</svg>
`
}

fs.mkdirSync(OUT, { recursive: true })
for (const state of ['success', 'warning', 'danger', 'primary']) {
  const file = path.join(OUT, `result-${state}.svg`)
  fs.writeFileSync(file, build(state), 'utf8')
  console.log(`result-${state}.svg  ${fs.statSync(file).size} B`)
}
