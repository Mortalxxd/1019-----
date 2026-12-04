import PageHeader from '../components/PageHeader'
import { Space, Tag, Upload } from '../components/ds'
import type { UploadFile } from '../components/ds'

const NOTES = [
  '上传区只在「需要用户提供文件」时出现，导入类操作优先提供模板下载，再给上传入口。',
  '格式与体积限制写在拖拽区里，不要只写在帮助文档里；超限文件留在列表中标红并给出原因，不要静默丢弃。',
  '单文件场景（证照、回单）不显示列表，直接在拖拽区展示已选文件名；多文件场景才用列表逐条管理。',
  '上传中显示百分比进度，完成显示体积，失败显示原因；三种状态同屏时，只有失败需要用户再次操作。',
]

const DONE_FILES: UploadFile[] = [
  { uid: 'a', name: '运单模板-2026.xlsx', size: 246_784, status: 'done', percent: 100 },
  { uid: 'b', name: '客户对账单.pdf', size: 1_887_436, status: 'done', percent: 100 },
]

const MIXED_FILES: UploadFile[] = [
  { uid: 'c', name: '批量运单-1026.xlsx', size: 912_384, status: 'done', percent: 100 },
  { uid: 'd', name: '现场照片-北仑仓.zip', size: 8_388_608, status: 'uploading', percent: 62 },
  { uid: 'e', name: '车辆清单-全量.xlsx', size: 32_505_856, status: 'error', percent: 0 },
]

export default function UploadPage() {
  return (
    <div className="page">
      <PageHeader
        title="上传"
        description="点击或拖拽投放文件，限制写在拖拽区里。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">拖拽区</h2>
          <p className="section-desc">
            默认态为浅灰底 + 虚线描边；悬停或拖入文件时，描边、图标与文案统一切到主题色第 9 阶，底色回白，避免浅蓝底压暗文字。区内的限制说明用辅助文字色，不与主提示抢层级。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">单文件 · 证照 / 回单</span>
              <Upload accept=".pdf,.jpg,.png" hint="支持 PDF / JPG / PNG，单个不超过 5MB" maxSizeMB={5} maxCount={1} />
            </div>
            <div className="demo-block">
              <span className="demo-label">多文件 · 附件</span>
              <Upload accept=".pdf,.xlsx,.zip" multiple hint="支持 PDF / Excel / ZIP，单个不超过 10MB，最多 5 个" maxSizeMB={10} maxCount={5} />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">文件三态</h2>
          <p className="section-desc">
            已完成显示体积、上传中显示进度、失败标红并写明原因。三种状态都用同一种行结构，只有右侧的信息不同。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">全部完成</span>
              <Upload accept=".pdf,.xlsx" multiple defaultValue={DONE_FILES} maxCount={5} hint="支持 PDF / Excel，单个不超过 10MB，最多 5 个" maxSizeMB={10} />
            </div>
            <div className="demo-block">
              <span className="demo-label">完成 / 上传中 / 超限失败</span>
              <Upload accept=".pdf,.xlsx,.zip" multiple defaultValue={MIXED_FILES} maxSizeMB={10} maxCount={5} hint="支持 PDF / Excel / ZIP，单个不超过 10MB，最多 5 个" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与业务动作</h2>
          <p className="section-desc">
            导入类操作的标准顺序是：下载模板 → 上传文件 → 校验结果。上传成功后必须给出校验入口或结果摘要，不能「上传完就没下文」。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md" block>
            <Space size="md" wrap>
              <Tag tone="blue">1 下载模板</Tag>
              <Tag tone="amber">2 上传并校验</Tag>
              <span className="demo-hint">3 查看导入结果</span>
            </Space>
            <Upload accept=".xlsx" hint="支持 XLSX，单个不超过 10MB" maxSizeMB={10} maxCount={1} />
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">上传是用户最容易出错的地方，提示要写在出错之前。</p>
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
