import PageHeader from '../components/PageHeader'
import { Button, Image, Space, Tag } from '../components/ds'

/** 演示图用内联 SVG 生成，避免仓库里塞二进制资源 */
const sample = (label: string, from: string, to: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="480" height="320" fill="url(#g)"/><text x="240" y="170" font-family="PingFang SC, sans-serif" font-size="26" fill="#ffffff" text-anchor="middle">${label}</text></svg>`,
  )}`

const NOTES = [
  '图片只负责展示，不做点击跳转：整张图做成链接会让用户分不清「点图是看图还是去别处」。',
  '缩略图统一裁剪比例（一律 4:3 或 16:9），不要一排水位不齐；容器会裁，别让图片自己撑开布局。',
  '预览层必须支持 Esc 与点遮罩关闭，并锁住背景滚动；否则长图配上长页面，用户会滚丢。',
  '加载失败给「图片加载失败」这类文字兜底，别留一个灰块让人猜。',
  '图片替代文字要写内容，不写「图片」两个字：读屏用户只能靠它知道图里是什么。',
  '证件、票据这类含个人信息的图，别在同一屏直接展示原图，先给缩略图 + 遮罩水印。',
]

export default function ImagePage() {
  return (
    <div className="page">
      <PageHeader
        title="图片"
        description="按容器等比裁剪显示，点开可在遮罩上预览大图。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">缩略图与预览</h2>
          <p className="section-desc">
            缩略图按容器裁剪、保持比例；点击后在遮罩上按原始比例显示，不会被裁掉边角。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 可预览</span>
              <Image src={sample('现场照片', '#1966FF', '#4C86FF')} alt="车辆检查现场照片" width={240} height={160} />
              <span className="demo-hint">点击查看大图，Esc 关闭</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 纯展示（不可点）</span>
              <Image src={sample('证件照片', '#30A46C', '#5CC98D')} alt="行驶证照片" width={240} height={160} preview={false} />
              <span className="demo-hint">只读场景关掉预览，避免多余交互</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 加载失败兜底</span>
            <Image src="data:image/png;base64,broken" alt="损坏的图片" width={240} height={160} />
            <span className="demo-hint">失败时给文字兜底，不留灰块</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">照片对齐</h2>
          <p className="section-desc">
            同一行的照片必须同高同宽：容器定死尺寸，图片用等比裁剪填满，不随原图比例变形。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Image src={sample('车头', '#EB8D2F', '#F5B65C')} alt="车头照片" width={160} height={120} />
            <Image src={sample('车尾', '#7C5CE6', '#A88BF0')} alt="车尾照片" width={160} height={120} />
            <Image src={sample('行驶证', '#1F9BB8', '#4FC3D9')} alt="行驶证照片" width={160} height={120} />
          </Space>
          <span className="demo-hint">尺寸由容器给，图片只负责填满，列表因此不会跳行高</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者都出图，区别在「谁给的图」和「要不要交互」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">图片</Tag>
            <span className="demo-hint">业务资料图，需要看细节，如现场照片、证件</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">头像</Tag>
            <span className="demo-hint">人的小图，固定圆形或方形，不给预览</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">上传</Tag>
            <span className="demo-hint">用户把图传进来，重点是校验与进度</span>
          </Space>
          <Space size="sm">
            <Button variant="tertiary" size="small">
              去上传组件
            </Button>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">图片最容易把布局撑坏，尺寸一定要由容器说了算。</p>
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
