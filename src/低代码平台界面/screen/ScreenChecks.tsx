/**
 * 发布前检查：把 `validateScreen()` 的结论摊给用户看。
 * 阻断项（errors）不修好不能发布，警告项（warnings）可以发但要复核。
 */

export default function ScreenChecks({
  errors,
  warnings,
}: {
  errors: string[]
  warnings: string[]
}) {
  return (
    <div className="sc-checks">
      <p className="sc-checks-summary">
        {errors.length ? `${errors.length} 项阻断` : '配置检查通过'}
        {warnings.length ? ` · ${warnings.length} 项提醒` : ''}
      </p>
      {errors.length > 0 && (
        <section>
          <h4>阻断项</h4>
          <ul>
            {errors.map((item) => (
              <li key={item} className="is-error">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
      {warnings.length > 0 && (
        <section>
          <h4>提醒项</h4>
          <ul>
            {warnings.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      {!errors.length && !warnings.length && <p className="sc-info">画布、组件、绑定与交互都已就绪。</p>}
    </div>
  )
}
