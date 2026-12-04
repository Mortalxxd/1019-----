import {
  Button,
  Checkbox,
  DataTable,
  Empty,
  Input,
  Select,
  Tag,
} from '../../../components/ds'
import type { StudioPage } from '../../pageDesignData'
import {
  SCHEDULE_FREQUENCIES,
  SCHEDULE_MODES,
  SCHEDULE_RUNS,
  type ApiRecord,
  type ScheduleMode,
  type ScheduleParam,
} from '../../apiManageData'

const USERS = [
  { id: 'u-admin', name: '林悦' },
  { id: 'u-hrbp', name: '周敏' },
  { id: 'u-manager', name: '陈立' },
]

const RUN_STATUS_LABEL: Record<string, string> = {
  success: '成功',
  unknown: '结果待确认',
  failure: '失败',
  pending: '等待执行',
  skipped: '条件已变化',
}

/**
 * 定时触发：对应原型 `资源/scheduled-api.js` 的 `window.ApiScheduleEditor`。
 * 三种触发方式（记录到期 / 固定周期 / 按计划周期派发流程）+ 参数来源映射 + 执行记录。
 */
export default function ApiScheduleEditor({
  api,
  pages,
  onChange,
}: {
  api: ApiRecord
  pages: StudioPage[]
  onChange: (next: ApiRecord) => void
}) {
  const schedule = api.schedule
  const patch = (next: Partial<typeof schedule>) => onChange({ ...api, schedule: { ...schedule, ...next } })

  const candidates = pages.filter((page) => page.type === 'form' || page.type === 'workflow')
  const sourcePage = candidates.find((page) => page.id === schedule.sourcePageId)
  const targetPage = candidates.find((page) => page.id === schedule.targetWorkflowPageId)
  const sourceFields = sourcePage?.fields ?? []

  const periodOptions = (() => {
    const field = sourceFields.find((item) => item.key === schedule.periodFieldKey)
    return (field?.options ?? []).map((value) => ({ label: value, value }))
  })()

  const runs = SCHEDULE_RUNS.filter((run) => run.apiId === api.id)

  const mapping = (name: string): ScheduleParam =>
    schedule.params.find((item) => item.name === name) ?? { name, source: 'literal', fieldKey: '', value: '' }

  const setParam = (name: string, next: Partial<ScheduleParam>) => {
    const exists = schedule.params.some((item) => item.name === name)
    const list = exists
      ? schedule.params.map((item) => (item.name === name ? { ...item, ...next } : item))
      : [...schedule.params, { ...mapping(name), ...next }]
    patch({ params: list })
  }

  const fieldOptions = (types: string[]) => [
    { label: '请选择', value: '' },
    ...sourceFields.filter((field) => types.includes(field.type)).map((field) => ({ label: field.label, value: field.key })),
  ]

  return (
    <section className="st-schedule">
      <label className="st-check-line">
        <Checkbox
          label="启用定时触发"
          checked={schedule.enabled}
          onChange={(next) => patch({ enabled: next })}
        />
      </label>

      {schedule.enabled && (
        <div className="st-api-grid">
          <label className="st-field">
            <span className="st-field-label">触发方式</span>
            <Select
              ariaLabel="触发方式"
              options={SCHEDULE_MODES.map((item) => ({ label: item.label, value: item.key }))}
              value={schedule.mode}
              onChange={(next) => {
                const mode = next as ScheduleMode
                patch({
                  mode,
                  params: [],
                  ...(mode === 'periodic'
                    ? {
                        sourcePageId: '',
                        timeFieldKey: '',
                        filterFieldKey: '',
                        filterValue: '',
                      }
                    : {}),
                })
              }}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">执行账号</span>
            <Select
              ariaLabel="执行账号"
              options={[{ label: '请选择', value: '' }, ...USERS.map((user) => ({ label: user.name, value: user.id }))]}
              value={schedule.runAsUserId}
              onChange={(next) => patch({ runAsUserId: next })}
            />
          </label>

          {schedule.mode === 'record-cycle' && (
            <>
              <label className="st-field">
                <span className="st-field-label">计划来源页面</span>
                <Select
                  ariaLabel="计划来源页面"
                  options={[{ label: '请选择', value: '' }, ...candidates.map((page) => ({ label: page.name, value: page.id }))]}
                  value={schedule.sourcePageId}
                  onChange={(next) =>
                    patch({
                      sourcePageId: next,
                      timeFieldKey: '',
                      endFieldKey: '',
                      periodFieldKey: '',
                      periodValues: { day: '', week: '', month: '' },
                      filterFieldKey: '',
                      filterValue: '',
                      params: [],
                    })
                  }
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">计划生效时间</span>
                <Select
                  ariaLabel="计划生效时间"
                  options={fieldOptions(['date', 'text'])}
                  value={schedule.timeFieldKey}
                  onChange={(next) => patch({ timeFieldKey: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">计划有效终点</span>
                <Select
                  ariaLabel="计划有效终点"
                  options={fieldOptions(['date', 'text'])}
                  value={schedule.endFieldKey}
                  onChange={(next) => patch({ endFieldKey: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">周期字段</span>
                <Select
                  ariaLabel="周期字段"
                  options={fieldOptions(['select', 'radio'])}
                  value={schedule.periodFieldKey}
                  onChange={(next) => patch({ periodFieldKey: next })}
                />
              </label>
              {[
                { key: 'day' as const, label: '每日对应选项' },
                { key: 'week' as const, label: '每周对应选项' },
                { key: 'month' as const, label: '每月对应选项' },
              ].map((item) => (
                <label className="st-field" key={item.key}>
                  <span className="st-field-label">{item.label}</span>
                  <Select
                    ariaLabel={item.label}
                    options={[{ label: '请选择', value: '' }, ...periodOptions]}
                    value={schedule.periodValues[item.key]}
                    onChange={(next) =>
                      patch({ periodValues: { ...schedule.periodValues, [item.key]: next } })
                    }
                  />
                </label>
              ))}
              <label className="st-field">
                <span className="st-field-label">后续周期执行时点（北京时间）</span>
                <Input
                  type="time"
                  ariaLabel="后续周期执行时点"
                  value={schedule.time}
                  onChange={(next) => patch({ time: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">仅处理符合条件的计划</span>
                <Select
                  ariaLabel="仅处理符合条件的计划"
                  options={[
                    { label: '不增加条件', value: '' },
                    ...sourceFields.map((field) => ({ label: field.label, value: field.key })),
                  ]}
                  value={schedule.filterFieldKey}
                  onChange={(next) => patch({ filterFieldKey: next })}
                />
              </label>
              {schedule.filterFieldKey && (
                <label className="st-field">
                  <span className="st-field-label">字段等于</span>
                  <Input
                    ariaLabel="字段等于"
                    value={schedule.filterValue}
                    onChange={(next) => patch({ filterValue: next })}
                  />
                </label>
              )}
              <label className="st-field">
                <span className="st-field-label">派发流程页面</span>
                <Select
                  ariaLabel="派发流程页面"
                  options={[
                    { label: '请选择', value: '' },
                    ...pages
                      .filter((page) => page.type === 'workflow')
                      .map((page) => ({ label: page.name, value: page.id })),
                  ]}
                  value={schedule.targetWorkflowPageId}
                  onChange={(next) => patch({ targetWorkflowPageId: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">目标中关联计划的字段</span>
                <Select
                  ariaLabel="目标中关联计划的字段"
                  options={[
                    { label: '请选择', value: '' },
                    ...(targetPage?.fields ?? [])
                      .filter((field) => field.type === 'text' || field.type === 'select')
                      .map((field) => ({ label: field.label, value: field.key })),
                  ]}
                  value={schedule.targetLinkFieldKey}
                  onChange={(next) => patch({ targetLinkFieldKey: next })}
                />
              </label>
              <p className="st-hint is-full">
                首期从计划生效时刻开始，后续按选择的自然周期时点派发；本期截止为下期起点或计划有效终点中较早者。日期型有效终点包含所选日期。未完成的旧待办保留并标记逾期。
              </p>
            </>
          )}

          {schedule.mode === 'record' && (
            <>
              <label className="st-field">
                <span className="st-field-label">来源页面</span>
                <Select
                  ariaLabel="来源页面"
                  options={[{ label: '请选择', value: '' }, ...candidates.map((page) => ({ label: page.name, value: page.id }))]}
                  value={schedule.sourcePageId}
                  onChange={(next) =>
                    patch({
                      sourcePageId: next,
                      timeFieldKey: '',
                      endFieldKey: '',
                      periodFieldKey: '',
                      periodValues: { day: '', week: '', month: '' },
                      filterFieldKey: '',
                      filterValue: '',
                      params: [],
                    })
                  }
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">到期时间字段</span>
                <Select
                  ariaLabel="到期时间字段"
                  options={fieldOptions(['date', 'text'])}
                  value={schedule.timeFieldKey}
                  onChange={(next) => patch({ timeFieldKey: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">仅处理符合条件的记录</span>
                <Select
                  ariaLabel="仅处理符合条件的记录"
                  options={[
                    { label: '不增加条件', value: '' },
                    ...sourceFields.map((field) => ({ label: field.label, value: field.key })),
                  ]}
                  value={schedule.filterFieldKey}
                  onChange={(next) => patch({ filterFieldKey: next })}
                />
              </label>
              {schedule.filterFieldKey && (
                <label className="st-field">
                  <span className="st-field-label">字段等于</span>
                  <Input
                    ariaLabel="字段等于"
                    value={schedule.filterValue}
                    onChange={(next) => patch({ filterValue: next })}
                  />
                </label>
              )}
            </>
          )}

          {schedule.mode === 'periodic' && (
            <>
              <label className="st-field">
                <span className="st-field-label">执行周期</span>
                <Select
                  ariaLabel="执行周期"
                  options={SCHEDULE_FREQUENCIES.map((item) => ({ label: item.label, value: item.key }))}
                  value={schedule.frequency}
                  onChange={(next) => patch({ frequency: next })}
                />
              </label>
              {schedule.frequency !== '5m' && schedule.frequency !== 'hour' && (
                <label className="st-field">
                  <span className="st-field-label">执行时点（北京时间）</span>
                  <Input
                    type="time"
                    ariaLabel="执行时点"
                    value={schedule.time}
                    onChange={(next) => patch({ time: next })}
                  />
                </label>
              )}
            </>
          )}

          {api.inputFields.map((field, index) => (
            <div className="st-field is-full" key={field.key || index}>
              <span className="st-field-label">
                {field.label || field.key}
                {field.required ? ' *' : ''}
              </span>
              <div className="st-api-grid">
                <Select
                  ariaLabel={`参数来源${index + 1}`}
                  options={[
                    { label: '固定值', value: 'literal' },
                    { label: '本次计划时刻', value: 'dueAt' },
                    ...(schedule.mode === 'record-cycle' ? [{ label: '本期截止时间', value: 'periodEnd' }] : []),
                    ...(schedule.mode === 'record' || schedule.mode === 'record-cycle'
                      ? [
                          { label: '来源记录编号', value: 'recordId' },
                          { label: '来源记录字段', value: 'field' },
                        ]
                      : []),
                  ]}
                  value={mapping(field.key).source}
                  onChange={(next) => setParam(field.key, { source: next as ScheduleParam['source'] })}
                />
                {mapping(field.key).source === 'field' && (
                  <Select
                    ariaLabel={`来源记录字段${index + 1}`}
                    options={[
                      { label: '请选择', value: '' },
                      ...sourceFields.map((item) => ({ label: item.label, value: item.key })),
                    ]}
                    value={mapping(field.key).fieldKey}
                    onChange={(next) => setParam(field.key, { fieldKey: next })}
                  />
                )}
                {mapping(field.key).source === 'literal' && (
                  <Input
                    ariaLabel={`参数值${index + 1}`}
                    value={mapping(field.key).value}
                    onChange={(next) => setParam(field.key, { value: next })}
                  />
                )}
              </div>
            </div>
          ))}

          <p className="st-hint is-full">
            保存草稿不执行；发布后按对应环境和企业运行。执行账号须具有 API 及来源数据权限，业务接口仍检查当前状态。关闭业务页面不应停止定时任务。
          </p>
        </div>
      )}

      <div className="st-api-schedule-head">
        <h4 className="st-sub-title">执行记录</h4>
        <Tag>{runs.length} 条</Tag>
      </div>
      {runs.length ? (
        <DataTable
          columns={[
            { key: 'dueAt', title: '计划时间', width: 150 },
            { key: 'startedAt', title: '实际执行', width: 150, render: (row) => row.startedAt || '—' },
            { key: 'sourceRecordId', title: '来源记录', render: (row) => row.sourceRecordId || '周期任务' },
            {
              key: 'status',
              title: '结果',
              ellipsis: false,
              render: (row) => (
                <span className="st-run-status">
                  <Tag tone={row.status === 'success' ? 'green' : row.status === 'failure' ? 'red' : undefined}>
                    {RUN_STATUS_LABEL[row.status] ?? row.status}
                  </Tag>
                  {row.error && <small>{row.error}</small>}
                </span>
              ),
            },
            {
              key: 'op',
              title: '处理',
              width: 110,
              render: (row) =>
                row.status === 'failure' ? (
                  <Button variant="text" size="small">
                    重试
                  </Button>
                ) : (
                  <span className="st-muted">—</span>
                ),
            },
          ]}
          rows={runs.map((run) => ({ ...run }))}
          rowKey={(row) => row.id}
          pageSize={10}
          stickyFirst={false}
        />
      ) : (
        <Empty title="暂无执行记录" description="启用定时触发并发布后，这里会显示每次执行的计划时间与结果。" />
      )}
      <p className="st-hint">暂无已加载的执行记录时，可先保存草稿；执行记录随环境与企业隔离。</p>
    </section>
  )
}
