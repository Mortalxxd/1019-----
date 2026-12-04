/**
 * 用 Node 模拟 Figma Plugin API，跑一遍 illustration/code.js，验证：
 * - API 调用不越界（只用到 createFrame / createEllipse / createRectangle / createStar / createNodeFromSvg）
 * - 生成的树结构与坐标是否等于设计值
 * 只在本地校验用，不参与交付。
 */
const fs = require('node:fs')
const vm = require('node:vm')

let uid = 0
class Node {
  constructor(type) {
    this.type = type
    this.id = type + ':' + ++uid
    this.name = type
    this.children = []
    this.parent = null
    this.x = 0
    this.y = 0
    this.width = 0
    this.height = 0
    this.fills = []
    this.strokes = []
  }
  appendChild(child) {
    if (child.parent) child.parent.children = child.parent.children.filter((c) => c !== child)
    child.parent = this
    this.children.push(child)
    return child
  }
  resize(w, h) {
    this.width = w
    this.height = h
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this)
    this.parent = null
  }
  findAll(pred) {
    const out = []
    const walk = (n) => {
      n.children.forEach((c) => {
        if (pred(c)) out.push(c)
        walk(c)
      })
    }
    walk(this)
    return out
  }
  findOne(pred) {
    return this.findAll(pred)[0] || null
  }
}

/* 从 path d 里取 bbox（只为复现导入后 Vector 的 x/y） */
function pathBBox(d) {
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number)
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (let i = 0; i + 1 < nums.length; i += 2) {
    minX = Math.min(minX, nums[i])
    maxX = Math.max(maxX, nums[i])
    minY = Math.min(minY, nums[i + 1])
    maxY = Math.max(maxY, nums[i + 1])
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

const noop = () => {}
const figma = {
  currentPage: Object.assign(new Node('PAGE'), { name: 'Page 1', selection: [] }),
  notify: (msg) => console.log('[notify]', msg),
  closePlugin: () => {},
  viewport: { scrollAndZoomIntoView: noop },
  createFrame: () => new Node('FRAME'),
  createEllipse: () => new Node('ELLIPSE'),
  createRectangle: () => new Node('RECTANGLE'),
  createStar: () => new Node('STAR'),
  createNodeFromSvg: (svg) => {
    const wrap = new Node('FRAME')
    const ds = svg.match(/d="([^"]+)"/g).map((m) => m.slice(3, -1))
    ds.forEach((d) => {
      const box = pathBBox(d)
      const vec = new Node('VECTOR')
      vec.x = box.x
      vec.y = box.y
      vec.resize(box.w, box.h)
      wrap.appendChild(vec)
    })
    return wrap
  },
}

const code = fs.readFileSync('figma-export/illustration/code.js', 'utf8')
vm.runInNewContext(code, { figma, console })

const dump = (node, depth = 0) => {
  const pad = '  '.repeat(depth)
  const box = `${node.x},${node.y} ${node.width}×${node.height}`
  const fill = node.fills[0] ? node.fills[0].color : null
  const paint = fill
    ? '#' +
      [fill.r, fill.g, fill.b]
        .map((v) => Math.round(v * 255).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    : node.strokes.length
      ? '描边'
      : '无填充'
  console.log(`${pad}${node.name}  [${node.type}]  ${box}  ${paint}`)
  node.children.forEach((c) => dump(c, depth + 1))
}
figma.currentPage.children.forEach((c) => {
  dump(c)
  console.log('')
})
