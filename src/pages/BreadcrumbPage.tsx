import PageHeader from '../components/PageHeader'
import { Breadcrumb, Space } from '../components/ds'

const NOTES = [
  '面包屑表达「我在哪」，层级从高到低、左到右；当前页放在最后一位且不可点击。',
  '层级超过四级时中间层折叠为「…」，只保留首层、当前页与它的父级。',
  '面包屑不替代侧边导航，它只解决「从哪来、怎么回去」；一级入口仍在左侧目录里。',
  '文案与导航菜单完全一致，不改写、不缩写，避免用户对不上号。',
]

export default function BreadcrumbPage() {
  return (
    <div className="page">
      <PageHeader
        title="面包屑"
        description="显示当前页在层级中的位置，用于多层页面回退。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">层级</h2>
          <p className="section-desc">
            从两级到四级的常见形态：两级用于列表 → 详情，三级用于模块 → 列表 → 详情，四级以上折叠中间层。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">两级 · 列表 → 详情</span>
              <Breadcrumb items={[{ label: '运单管理', href: '#/components/breadcrumb' }, { label: 'YD2026102600184' }]} />
            </div>
            <div className="demo-block">
              <span className="demo-label">三级 · 模块 → 列表 → 详情</span>
              <Breadcrumb
                items={[
                  { label: '运输管理', href: '#/components/breadcrumb' },
                  { label: '运单列表', href: '#/components/breadcrumb' },
                  { label: 'YD2026102600184' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">四级 · 中间层折叠</span>
              <Breadcrumb
                items={[
                  { label: '运输管理', href: '#/components/breadcrumb' },
                  { label: '…' },
                  { label: '宁波分公司', href: '#/components/breadcrumb' },
                  { label: 'YD2026102600184' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">自定义分隔符</span>
              <Breadcrumb
                separator="›"
                items={[
                  { label: '数据中心', href: '#/components/breadcrumb' },
                  { label: '数据源', href: '#/components/breadcrumb' },
                  { label: '华东 MySQL 主库' },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">页面位置</h2>
          <p className="section-desc">
            面包屑紧贴页面标题上方，与标题同宽左对齐；标题很小或页面本身只有一层时不显示面包屑。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Space direction="vertical" size="sm">
              <Breadcrumb
                items={[
                  { label: '运输管理', href: '#/components/breadcrumb' },
                  { label: '运单列表', href: '#/components/breadcrumb' },
                  { label: 'YD2026102600184' },
                ]}
              />
              <strong>YD2026102600184</strong>
              <span className="demo-hint">宁波远洋物流 · 宁波 → 上海 · 运输中</span>
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">面包屑是辅助导航，不是主导航。</p>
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
