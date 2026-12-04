import Icon from '../../低代码平台/icons'

/**
 * 02~06 / 08 / 大屏展示 / 应用门户预览 尚未按原型还原时的占位页。
 * 明确标注对应的原型文件名与当前状态，避免把占位误当成已完成的页面。
 */
export default function PendingPage({ entry, file }: { entry: string; file: string }) {
  return (
    <div className="st-pending">
      <span className="st-pending-icon" aria-hidden="true">
        <Icon name="edit" size={22} />
      </span>
      <h1 className="st-title">{entry}</h1>
      <p className="st-desc">
        该入口对应原型 <code className="mono">{file}</code>，正在按原型逐页还原，稍后补上。
      </p>
    </div>
  )
}
