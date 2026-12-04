import { useMemo } from 'react'
import Icon from '../../../低代码平台/icons'
import { Checkbox, Input, Radio, Switch, Tabs, Textarea, Select, Button } from '../../../components/ds'
import {
  OPERATORS,
  STUDIO_APIS,
  STUDIO_DEPARTMENTS,
  STUDIO_MEMBERS,
  STUDIO_ROLES,
  SYSTEM_FIELDS,
  emptyRule,
  specOf,
  type ActorSpec,
  type ConditionSpec,
  type FlowNode,
  type FlowPageRef,
} from '../../flowDesignData'

/**
 * 节点配置面板（原型 `window.FlowNodeConfigurator`）：
 * 节点设置 / 字段权限 / 高级设置 三个页签，按节点类型渲染不同配置块。
 * 人员来源、条件规则、API 参数与写回均按原型字段名落到 node.config 上。
 */

/** 原型 `apiTimeoutLimit`：接口未声明超时上限时默认 15 秒 */
const API_TIMEOUT_LIMIT = 15

const BUTTON_LABELS: [keyof FlowNode['config']['buttons'], string][] = [
  ['approve', '同意'],
  ['reject', '拒绝'],
  ['save', '保存'],
  ['transfer', '转交'],
  ['addBefore', '前加签'],
  ['addAfter', '后加签'],
  ['return', '退回'],
  ['recall', '收回'],
]

const ACTOR_SOURCES: { value: ActorSpec['source']; label: string }[] = [  { value: 'role', label: '指定角色' },
  { value: 'member', label: '指定成员' },
  { value: 'configuration', label: '按接收人配置' },
  { value: 'manager', label: '部门负责人' },
  { value: 'department', label: '指定部门成员' },
  { value: 'initiator', label: '发起人本人' },
  { value: 'selfselect', label: '发起人自选' },
  { value: 'invitation', label: '当前受邀人员' },
]

function valueTypeOf(type: string) {
  if (['number', 'rating'].includes(type)) return 'number'
  if (type === 'checkbox') return 'array'
  if (type === 'date') return 'date'
  if (type === 'boolean') return 'boolean'
  return 'text'
}

function compareOptions(valueType: string) {
  if (valueType === 'array') return OPERATORS.filter(([key]) => key === 'contains')
  if (['date', 'datetime', 'year', 'month'].includes(valueType)) {
    return OPERATORS.filter(([key]) => !['contains', 'belongs', 'notbelongs'].includes(key))
  }
  return OPERATORS.filter(([key]) =>
    ['belongs', 'notbelongs'].includes(key)
      ? false
      : ['gt', 'gte', 'lt', 'lte'].includes(key)
        ? ['number', 'integer', 'decimal', 'date'].includes(valueType)
        : true,
  )
}

/* ------------------------------------------------------------- 人员来源 */

function ActorFields({
  actor,
  onChange,
  allowSelf = true,
  showMode = true,
}: {
  actor: ActorSpec
  onChange: (next: ActorSpec) => void
  allowSelf?: boolean
  showMode?: boolean
}) {
  const patch = (next: Partial<ActorSpec>) => onChange({ ...actor, ...next })
  return (
    <>
      <label className="st-field">
        <span className="st-field-label">人员来源</span>
        <Select value={actor.source} onChange={(nextValue) => {
            const source = nextValue as ActorSpec['source']
            patch({
              source,
              members: [],
              roles: [],
              departments: [],
              scopeIds: [],
              memberMode: 'fixed',
              fieldKey: '',
            })
          }} options={[...ACTOR_SOURCES.filter((item) => allowSelf || item.value !== 'selfselect').map((item) => ({ label: item.label, value: item.value }))]} />
      </label>

      {showMode && (
        <label className="st-field">
          <span className="st-field-label">多人办理方式</span>
          <Select value={actor.mode} onChange={(nextValue) => patch({ mode: nextValue as ActorSpec['mode'] })} options={[{ label: '会签 · 全部通过', value: 'all' }, { label: '或签 · 任一人通过', value: 'any' }, { label: '依次办理', value: 'sequential' }]} />
        </label>
      )}

      {showMode && actor.mode === 'sequential' && !['member', 'invitation'].includes(actor.source) && (
        <label className="st-field">
          <span className="st-field-label">依次办理顺序</span>
          <Select value={actor.orderBy} onChange={(nextValue) => patch({ orderBy: nextValue as ActorSpec['orderBy'] })} options={[{ label: '姓名顺序，同名按人员编号', value: 'name' }, { label: '人员编号顺序', value: 'id' }]} />
        </label>
      )}

      {actor.source === 'invitation' && (
        <p className="st-inspector-note">
          仅当前流程邀请的人员办理，须先完成预登记信息匹配和手机验证码验证；不要求系统账号登录。
        </p>
      )}

      {actor.source === 'configuration' && (
        <p className="st-inspector-note">接收人配置在「应用管理 → 权限绑定 → 接收人配置」维护，本工作区暂未接入选择器。</p>
      )}

      {actor.source === 'member' && (
        <>
          <label className="st-field">
            <span className="st-field-label">成员来源</span>
            <Select value={actor.memberMode} onChange={(nextValue) => patch({ memberMode: nextValue as ActorSpec['memberMode'], members: [], fieldKey: '' })} options={[{ label: '固定成员', value: 'fixed' }, { label: '表单人员字段', value: 'field' }]} />
          </label>
          {actor.memberMode === 'field' ? (
            <label className="st-field">
              <span className="st-field-label">人员字段</span>
              <Select value={actor.fieldKey} onChange={(nextValue) => patch({ fieldKey: nextValue })} options={[{ label: '选择人员组件', value: '' }, { label: '发起人', value: 'initiatorId' }]} />
            </label>
          ) : (
            <div className="st-field">
              <span className="st-field-label">指定成员</span>
              <div className="st-chip-group">
                {STUDIO_MEMBERS.map((member) => (
                  <Checkbox
                    key={member.id}
                    label={member.name}
                    checked={actor.members.includes(member.id)}
                    onChange={(next) =>
                      patch({
                        members: next
                          ? [...actor.members, member.id]
                          : actor.members.filter((id) => id !== member.id),
                      })
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {actor.source === 'role' && (
        <div className="st-field">
          <span className="st-field-label">选择角色</span>
          <div className="st-chip-group">
            {STUDIO_ROLES.map((role) => (
              <Checkbox
                key={role.id}
                label={role.name}
                checked={actor.roles.includes(role.id)}
                onChange={(next) =>
                  patch({
                    roles: next ? [...actor.roles, role.id] : actor.roles.filter((id) => id !== role.id),
                  })
                }
              />
            ))}
          </div>
        </div>
      )}

      {['department', 'manager'].includes(actor.source) && (
        <div className="st-field">
          <span className="st-field-label">
            {actor.source === 'manager' ? '负责人所在部门（未指定时采用发起人部门）' : '选择部门'}
          </span>
          <div className="st-chip-group">
            {STUDIO_DEPARTMENTS.map((department) => (
              <Checkbox
                key={department.id}
                label={department.name}
                checked={actor.departments.includes(department.id)}
                onChange={(next) =>
                  patch({
                    departments: next
                      ? [...actor.departments, department.id]
                      : actor.departments.filter((id) => id !== department.id),
                  })
                }
              />
            ))}
          </div>
        </div>
      )}

      {actor.source === 'manager' && (
        <>
          <label className="st-field">
            <span className="st-field-label">第几级负责人</span>
            <Input
              type="number"
              min={1}
              max={20}
              value={String(actor.level)}
              onChange={(nextValue) => patch({ level: Number(nextValue) || 1 })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">部门过滤</span>
            <Select value={actor.departmentFilter} onChange={(nextValue) => patch({ departmentFilter: nextValue as ActorSpec['departmentFilter'] })} options={[{ label: '所有部门', value: 'all' }, { label: '跳过无负责人的部门', value: 'skip' }]} />
          </label>
          <label className="st-field">
            <span className="st-field-label">未找到负责人</span>
            <Select value={actor.fallback} onChange={(nextValue) => patch({ fallback: nextValue as ActorSpec['fallback'] })} options={[{ label: '逐级向上找最近负责人', value: 'upward' }, { label: '按空处理人规则处理', value: 'stop' }]} />
          </label>
        </>
      )}

      {actor.source === 'selfselect' && (
        <>
          <label className="st-field">
            <span className="st-field-label">发起人可选范围</span>
            <Select value={actor.selfScope} onChange={(nextValue) => patch({ selfScope: nextValue as ActorSpec['selfScope'], scopeIds: [] })} options={[{ label: '全公司', value: 'company' }, { label: '指定成员', value: 'member' }, { label: '指定角色', value: 'role' }, { label: '指定部门', value: 'department' }]} />
          </label>
          {actor.selfScope !== 'company' && (
            <p className="st-inspector-note">可选范围暂只记录配置项，人员选择器由「应用设置」的组织架构数据提供。</p>
          )}
        </>
      )}
    </>
  )
}

/* --------------------------------------------------------------- 条件 */

function ConditionFields({
  value,
  page,
  hideMode = false,
  forceApi = false,
  onChange,
}: {
  value: ConditionSpec
  page: FlowPageRef
  hideMode?: boolean
  forceApi?: boolean
  onChange: (next: ConditionSpec) => void
}) {
  const formFields = page.fields || []
  const api = STUDIO_APIS.find((item) => item.id === value.apiId)
  return (
    <div className="st-flow-condition">
      {!hideMode && (
        <label className="st-field">
          <span className="st-field-label">条件判断方式</span>
          <Select value={value.mode} onChange={(nextValue) => onChange({ ...value, mode: nextValue as ConditionSpec['mode'] })} options={[{ label: '条件规则组', value: 'rules' }, { label: '公式', value: 'formula' }, { label: 'API 返回字段', value: 'api' }]} />
        </label>
      )}

      {(value.mode === 'rules' || hideMode) && (
        <>
          <div className="st-flow-inline">
            <label>
              满足{' '}
              <Select value={value.logic} onChange={(nextValue) => onChange({ ...value, logic: nextValue as ConditionSpec['logic'] })} options={[{ label: '全部条件', value: 'all' }, { label: '任一条件', value: 'any' }]} />
            </label>
            <Button
              type="button"
              variant="tertiary" size="small"
              onClick={() => onChange({ ...value, rules: [...value.rules, emptyRule()] })}
            >
              <Icon name="plus" size={13} />添加条件
            </Button>
          </div>
          {value.rules.map((rule, index) => {
            const options = rule.source === 'form' ? formFields : SYSTEM_FIELDS
            return (
              <div className="st-flow-rule" key={index}>
                <Select value={rule.source} ariaLabel={'条件来源'} onChange={(nextValue) =>
                    onChange({
                      ...value,
                      rules: value.rules.map((item, i) =>
                        i === index
                          ? { ...item, source: nextValue as 'form' | 'system', field: '', value: '' }
                          : item,
                      ),
                    })} options={[{ label: '当前表单', value: 'form' }, { label: '系统变量', value: 'system' }]} />
                <Select value={rule.field} ariaLabel={'条件字段'} onChange={(nextValue) => {
                    const field = options.find((item) => item.key === nextValue)
                    onChange({
                      ...value,
                      rules: value.rules.map((item, i) =>
                        i === index
                          ? { ...item, field: nextValue, valueType: valueTypeOf(field?.type || 'text'), value: '' }
                          : item,
                      ),
                    })
                  }} options={[{ label: '选择字段', value: '' }, ...options.map((field) => ({ label: field.label, value: field.key }))]} />
                <Select value={rule.operator} ariaLabel={'比较方式'} onChange={(nextValue) =>
                    onChange({
                      ...value,
                      rules: value.rules.map((item, i) => (i === index ? { ...item, operator: nextValue } : item)),
                    })} options={[...compareOptions(rule.valueType).map(([key, label]) => ({ label: label, value: key }))]} />
                <Input
                  ariaLabel="比较值"
                  placeholder={['in', 'notin'].includes(rule.operator) ? '多个值以英文逗号分隔' : '比较值'}
                  value={rule.value}
                  onChange={(nextValue) =>
                    onChange({
                      ...value,
                      rules: value.rules.map((item, i) => (i === index ? { ...item, value: nextValue } : item)),
                    })
                  }
                />
                <button
                  type="button"
                  className="st-flow-icon"
                  aria-label="删除条件"
                  disabled={value.rules.length === 1}
                  onClick={() => onChange({ ...value, rules: value.rules.filter((_, i) => i !== index) })}
                >
                  <Icon name="x" size={14} strokeWidth={2.4} />
                </button>
              </div>
            )
          })}
        </>
      )}

      {value.mode === 'formula' && !hideMode && (
        <>
          <div className="st-flow-inline">
            <Select value={''} ariaLabel={'插入变量'} onChange={(nextValue) => {
                if (nextValue) onChange({ ...value, formula: `${value.formula}[${nextValue}]` })
              }} options={[{ label: '插入表单或系统变量', value: '' }, ...formFields.map((field) => ({ label: field.label, value: `form.${field.key}` })), ...SYSTEM_FIELDS.map((field) => ({ label: field.label, value: `system.${field.key}` }))]} />
          </div>
          <Textarea
            className="st-flow-code"
            rows={4}
            placeholder={'例如：[form.hours] >= 2 && [form.passed] == true'}
            value={value.formula}
            onChange={(nextValue) => onChange({ ...value, formula: nextValue })}
          />
          <p className="st-inspector-note">公式应返回 true 或 false。支持算术、比较、逻辑、日期、集合与文本函数。</p>
        </>
      )}

      {(value.mode === 'api' || forceApi) && (
        <>
          <label className="st-field">
            <span className="st-field-label">选择 API</span>
            <Select value={value.apiId} onChange={(nextValue) => onChange({ ...value, apiId: nextValue, apiField: '', apiValue: '', apiInput: [] })} options={[{ label: '请选择', value: '' }, ...STUDIO_APIS.map((item) => ({ label: item.name, value: item.id }))]} />
          </label>
          <label className="st-field">
            <span className="st-field-label">返回字段</span>
            <Select value={value.apiField} onChange={(nextValue) => onChange({ ...value, apiField: nextValue })} options={[{ label: '请选择', value: '' }, ...(api?.outputs || []).map((field) => ({ label: field.label, value: field.key }))]} />
          </label>
          {api && !api.outputs.length && (
            <p className="st-inspector-note">「{api.name}」尚未声明返回字段，本工作区没有可选的响应字段。</p>
          )}
          <div className="st-flow-two">
            <Select value={value.apiOperator} ariaLabel={'API 比较方式'} onChange={(nextValue) => onChange({ ...value, apiOperator: nextValue })} options={[...compareOptions(value.apiValueType).filter(([key]) => !['contains'].includes(key)).map(([key, label]) => ({ label: label, value: key }))]} />
            <Input
              ariaLabel="API 比较值"
              placeholder="比较值"
              value={value.apiValue}
              onChange={(nextValue) => onChange({ ...value, apiValue: nextValue })}
            />
          </div>
          <p className="st-inspector-note">
            {forceApi
              ? '只有接口成功且比较通过才能同意或完成；保存和拒绝不调用此接口。'
              : '调用失败或返回缺少字段时暂停判断，不自动进入默认出口。'}
          </p>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------- 主面板 */

export default function FlowNodePanel({
  node,
  nodes,
  page,
  tab,
  branchId,
  onTabChange,
  onChange,
  onBranchSelect,
  onBranchAdd,
  onBranchDelete,
}: {
  node: FlowNode
  nodes: FlowNode[]
  page: FlowPageRef
  tab: 'settings' | 'permissions' | 'advanced'
  branchId: string
  onTabChange: (tab: 'settings' | 'permissions' | 'advanced') => void
  onChange: (next: FlowNode) => void
  onBranchSelect: (id: string) => void
  onBranchAdd: () => void
  onBranchDelete: (id: string) => void
}) {
  const config = node.config
  const human = ['approval', 'execute', 'copy'].includes(node.type)
  const spec = specOf(node)
  /** 服务节点：选中接口的响应契约字段，供「API 返回字段」下拉使用（接口未登记契约时为空） */
  const selectedApi = STUDIO_APIS.find((item) => item.id === config.api?.apiId)
  const apiFields = selectedApi?.outputs ?? []
  const activeBranch = useMemo(
    () => spec?.branches?.find((item) => item.id === branchId) || spec?.branches?.[0],
    [spec, branchId],
  )
  const patch = (next: Partial<FlowNode['config']>) => onChange({ ...node, config: { ...config, ...next } })
  const tabs = [
    { key: 'settings', label: '节点设置' },
    ...(human ? [{ key: 'permissions', label: '字段权限' }] : []),
    ...(['approval', 'execute'].includes(node.type) ? [{ key: 'advanced', label: '高级设置' }] : []),
  ]

  return (
    <div className="st-flow-config">
      <label className="st-field">
        <span className="st-field-label is-required">节点名称</span>
        <Input
          maxLength={60}
          value={node.name}
          onChange={(nextValue) => onChange({ ...node, name: nextValue })}
        />
      </label>

      <Tabs
        ariaLabel="节点配置"
        value={tab}
        onChange={(key) => onTabChange(key as 'settings' | 'permissions' | 'advanced')}
        items={tabs}
      />

      {tab === 'settings' && (
        <div className="st-flow-panel-body">
          {['start', 'approval', 'execute', 'end'].includes(node.type) && (
            <section className="st-flow-section">
              <h4>业务状态联动</h4>
              <Checkbox
                label="进入此节点时更新本表状态"
                checked={config.stateBinding.enabled}
                onChange={(next) => patch({ stateBinding: { ...config.stateBinding, enabled: next } })}
              />
              {config.stateBinding.enabled && (
                <>
                  <label className="st-field">
                    <span className="st-field-label">状态字段</span>
                    <Select value={config.stateBinding.fieldKey} onChange={(nextValue) =>
                        patch({ stateBinding: { ...config.stateBinding, fieldKey: nextValue, value: '' } })} options={[{ label: '请选择本表字段', value: '' }, ...page.fields.map((field) => ({ label: field.label, value: field.key }))]} />
                  </label>
                  <label className="st-field">
                    <span className="st-field-label">目标状态</span>
                    <Input
                      maxLength={200}
                      value={config.stateBinding.value}
                      onChange={(nextValue) => patch({ stateBinding: { ...config.stateBinding, value: nextValue } })}
                    />
                  </label>
                  <p className="st-inspector-note">
                    正常进入和退回进入均执行；与本次流转一起保存。字段须在页面及办理节点中设为只读或隐藏。
                  </p>
                </>
              )}
            </section>
          )}

          {human && (
            <>
              <ActorFields
                actor={config.actor}
                allowSelf={node.type !== 'copy'}
                showMode={node.type !== 'copy' && config.actor.source !== 'invitation'}
                onChange={(actor) => patch({ actor })}
              />

              {node.type !== 'copy' && (
                <section className="st-flow-section">
                  <h4>办理按钮</h4>
                  <div className="st-flow-buttons">
                    {BUTTON_LABELS.map(([key, label]) => (
                      <div className="st-flow-button-row" key={key}>
                        <span>{key === 'approve' && node.type === 'execute' ? '完成' : label}</span>
                        <Switch
                          size="sm"
                          label={label}
                          checked={Boolean(config.buttons[key])}
                          onChange={(next) => patch({ buttons: { ...config.buttons, [key]: next } })}
                        />
                      </div>
                    ))}
                  </div>
                  {config.buttons.return && (
                    <>
                      <label className="st-field">
                        <span className="st-field-label">退回后审批方式</span>
                        <Select value={config.buttons.returnMode} onChange={(nextValue) =>
                            patch({
                              buttons: {
                                ...config.buttons,
                                returnMode: nextValue as FlowNode['config']['buttons']['returnMode'],
                              },
                            })} options={[{ label: '原始发起人补正方式', value: 'restart' }, { label: '当前办理人所在节点重新办理', value: 'current' }, { label: '指定办理人重新办理', value: 'operator' }, { label: '直接退回指定节点', value: 'direct' }, { label: '办理人选择直接退回目标', value: 'directSelect' }]} />
                      </label>
                      {config.buttons.returnMode === 'direct' && (
                        <label className="st-field">
                          <span className="st-field-label">直接退回目标</span>
                          <Select value={config.buttons.returnTarget} onChange={(nextValue) =>
                              patch({ buttons: { ...config.buttons, returnTarget: nextValue } })} options={[{ label: '请选择前序节点', value: '' }, ...directReturnTargets(nodes, node).map((item) => ({ label: item.name, value: item.id }))]} />
                        </label>
                      )}
                      {['direct', 'directSelect'].includes(config.buttons.returnMode) && (
                        <p className="st-inspector-note">
                          选择前序人工节点或直接通往人工节点的 API；运行时只允许该实例历史上实际完成的合法目标。
                        </p>
                      )}
                    </>
                  )}
                </section>
              )}
            </>
          )}

          {node.type === 'message' && (
            <>
              <section className="st-flow-section">
                <h4>通知渠道</h4>
                <div className="st-chip-group">
                  {[
                    ['inbox', '站内信'],
                    ['sms', '短信'],
                  ].map(([value, label]) => (
                    <Checkbox
                      key={value}
                      label={label}
                      checked={config.notification.channels.includes(value)}
                      onChange={(next) =>
                        patch({
                          notification: {
                            ...config.notification,
                            channels: next
                              ? [...config.notification.channels, value]
                              : config.notification.channels.filter((item) => item !== value),
                          },
                        })
                      }
                    />
                  ))}
                </div>
              </section>
              <ActorFields
                actor={config.notification.recipient}
                showMode={false}
                allowSelf={false}
                onChange={(recipient) => patch({ notification: { ...config.notification, recipient } })}
              />
              <label className="st-field">
                <span className="st-field-label">通知内容</span>
                <Textarea
                  rows={5}
                  placeholder="例如：您好，您的材料已通过审核。"
                  value={config.notification.content}
                  onChange={(nextValue) => patch({ notification: { ...config.notification, content: nextValue } })}
                />
              </label>
              <div className="st-flow-inline">
                <Select value={''} ariaLabel={'插入变量'} onChange={(nextValue) => {
                    if (!nextValue) return
                    patch({
                      notification: {
                        ...config.notification,
                        content: `${config.notification.content}{{${nextValue}}}`,
                      },
                    })
                  }} options={[{ label: '插入变量', value: '' }, ...page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` }))]} />
              </div>
            </>
          )}

          {['condition', 'parallel'].includes(node.type) && spec && (
            <>
              <p className="st-inspector-note">
                {node.type === 'condition'
                  ? '按顺序判断各条件，只进入首个满足的分支；其他情况进入末尾默认分支。'
                  : '所有进入的分支完成后汇合，继续后续节点。'}
              </p>
              {node.type === 'parallel' && (
                <label className="st-field">
                  <span className="st-field-label">进入分支的方式</span>
                  <Select value={spec.mode} onChange={(nextValue) => {
                      const mode = nextValue as ConditionSpec['mode']
                      onChange({
                        ...node,
                        config: {
                          ...config,
                          parallel: {
                            ...spec,
                            mode,
                            branches: (spec.branches || []).map((item) => ({
                              ...item,
                              condition: item.condition ? { ...item.condition, mode } : item.condition,
                            })),
                          },
                        },
                      })
                    }} options={[{ label: '按条件规则进入', value: 'rules' }, { label: '按公式进入', value: 'formula' }, { label: '所有数据均可进入', value: 'all' }]} />
                </label>
              )}
              <div className="st-flow-branch-tabs">
                {(spec.branches || []).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={activeBranch?.id === item.id ? 'is-active' : ''}
                    onClick={() => onBranchSelect(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
                <button type="button" onClick={onBranchAdd}>
                  <Icon name="plus" size={13} />增加分支
                </button>
              </div>
              {activeBranch && (
                <>
                  <label className="st-field">
                    <span className="st-field-label">分支名称</span>
                    <Input
                      value={activeBranch.name}
                      onChange={(nextValue) => {
                        const branches = (spec.branches || []).map((item) =>
                          item.id === activeBranch.id ? { ...item, name: nextValue } : item,
                        )
                        patch(node.type === 'condition' ? { condition: { ...spec, branches } } : { parallel: { ...spec, branches } })
                      }}
                    />
                  </label>
                  {activeBranch.isDefault ? (
                    <p className="st-flow-note">
                      {node.type === 'condition'
                        ? '其他分支均不满足时进入本分支，不需要设置判断条件。'
                        : spec.mode === 'all'
                          ? '所有数据都进入本分支。'
                          : '仅当其他分支全部未命中时进入本分支。'}
                    </p>
                  ) : (
                    <ConditionFields
                      value={activeBranch.condition || { ...spec, branches: undefined }}
                      page={page}
                      hideMode={node.type === 'parallel'}
                      onChange={(next) => {
                        const branches = (spec.branches || []).map((item) =>
                          item.id === activeBranch.id ? { ...item, condition: next } : item,
                        )
                        patch(node.type === 'condition' ? { condition: { ...spec, branches } } : { parallel: { ...spec, branches } })
                      }}
                    />
                  )}
                  <div className="st-flow-branch-actions">
                    <Button
                      type="button"
                      variant="text"
                      disabled={node.type !== 'condition' || activeBranch.isDefault}
                      onClick={() => {
                        const branches = [...(spec.branches || [])]
                        const index = branches.findIndex((item) => item.id === activeBranch.id)
                        if (index <= 0) return
                        const [moved] = branches.splice(index, 1)
                        branches.splice(index - 1, 0, moved)
                        patch(node.type === 'condition' ? { condition: { ...spec, branches } } : { parallel: { ...spec, branches } })
                      }}
                    >
                      条件前移
                    </Button>
                    <Button
                      type="button"
                      variant="text"
                      disabled={node.type !== 'condition' || activeBranch.isDefault}
                      onClick={() => {
                        const branches = [...(spec.branches || [])]
                        const index = branches.findIndex((item) => item.id === activeBranch.id)
                        if (index < 0 || index >= branches.length - 2) return
                        const [moved] = branches.splice(index, 1)
                        branches.splice(index + 1, 0, moved)
                        patch(node.type === 'condition' ? { condition: { ...spec, branches } } : { parallel: { ...spec, branches } })
                      }}
                    >
                      条件后移
                    </Button>
                    <Button
                      type="button"
                      variant="text" tone="danger"
                      disabled={(spec.branches || []).length <= 2 || activeBranch.isDefault}
                      onClick={() => onBranchDelete(activeBranch.id)}
                    >
                      删除该分支
                    </Button>
                  </div>
                </>
              )}
              <p className="st-inspector-note">在画布各分支的＋添加节点。汇合位置自动随分支编排更新。</p>
            </>
          )}

          {node.type === 'service' && (
            <>
              <label className="st-field">
                <span className="st-field-label is-required">调用 API</span>
                <Select value={config.api.apiId} onChange={(nextValue) =>
                    patch({
                      api: {
                        ...config.api,
                        apiId: nextValue,
                        input: [],
                        outputs: [],
                      },
                    })} options={[{ label: '请选择', value: '' }, ...STUDIO_APIS.map((item) => ({ label: item.name, value: item.id }))]} />
              </label>
              <label className="st-field">
                <span className="st-field-label">退回后再次到达此节点</span>
                <Select value={config.api.unknown} onChange={(nextValue) => patch({ api: { ...config.api, unknown: nextValue } })} options={[{ label: '同一流程实例只执行一次', value: 'once' }, { label: '每轮重新办理', value: 'round' }]} />
              </label>
              <p className="st-inspector-note">
                只执行一次：沿用本节点已成功的原结果；输入变化时暂停处理。每轮重新办理：产生新一轮操作，原结果保留。
              </p>

              <section className="st-flow-section">
                <div className="st-flow-inline">
                  <h4>请求参数</h4>
                  <Button
                    type="button"
                    variant="tertiary" size="small"
                    onClick={() => patch({ api: { ...config.api, input: [...config.api.input, { key: '', value: '', type: 'text' }] } })}
                  >
                    <Icon name="plus" size={13} /> 参数
                  </Button>
                </div>
                {!config.api.input.length && <p className="st-inspector-note">尚未配置请求参数。</p>}
                {config.api.input.map((item, index) => {
                  const patchInput = (next: { key: string; value: string }) =>
                    patch({
                      api: {
                        ...config.api,
                        input: config.api.input.map((row, i) => (i === index ? { ...row, ...next } : row)),
                      },
                    })
                  const isLiteral =
                    item.value.startsWith('literal:') ||
                    (item.value !== '' && !item.value.startsWith('form.'))
                  const literalValue = item.value.startsWith('literal:') ? item.value.slice(8) : isLiteral ? item.value : ''
                  return (
                    <div className="st-flow-map" key={index}>
                      <div className="st-flow-two">
                        <Input
                          ariaLabel="API 参数名"
                          placeholder="API 参数名"
                          value={item.key}
                          onChange={(nextValue) => patchInput({ key: nextValue, value: item.value })}
                        />
                        <div className="st-flow-inline">
                          <Select
                            ariaLabel="值来源"
                            value={isLiteral ? 'literal' : item.value}
                            onChange={(nextValue) =>
                              patchInput({
                                key: item.key,
                                value: nextValue === 'literal' ? `literal:${literalValue}` : nextValue,
                              })
                            }
                            options={[
                              { label: '选择值来源', value: '' },
                              ...page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` })),
                              { label: '固定值', value: 'literal' },
                            ]}
                          />
                          <button
                            type="button"
                            className="st-flow-icon"
                            aria-label="删除参数"
                            onClick={() =>
                              patch({ api: { ...config.api, input: config.api.input.filter((_, i) => i !== index) } })
                            }
                          >
                            <Icon name="x" size={14} strokeWidth={2.4} />
                          </button>
                        </div>
                      </div>
                      {isLiteral && (
                        <Input
                          ariaLabel="固定值"
                          placeholder="固定值"
                          value={literalValue}
                          onChange={(nextValue) => patchInput({ key: item.key, value: `literal:${nextValue}` })}
                        />
                      )}
                    </div>
                  )
                })}
              </section>

              <section className="st-flow-section">
                <div className="st-flow-inline">
                  <h4>响应写回表单</h4>
                  <Button
                    type="button"
                    variant="tertiary" size="small"
                    onClick={() => patch({ api: { ...config.api, outputs: [...config.api.outputs, { from: '', to: '' }] } })}
                  >
                    <Icon name="plus" size={13} /> 映射
                  </Button>
                </div>
                {!config.api.outputs.length && <p className="st-inspector-note">尚未配置写回映射。</p>}
                {config.api.outputs.map((item, index) => {
                  const patchOutput = (next: { from: string; to: string }) =>
                    patch({
                      api: {
                        ...config.api,
                        outputs: config.api.outputs.map((row, i) => (i === index ? { ...row, ...next } : row)),
                      },
                    })
                  const fromOptions = [
                    { label: 'API 返回字段', value: '' },
                    ...apiFields.map((field) => ({
                      label: `${field.label || field.key} · ${field.type}`,
                      value: field.key,
                    })),
                  ]
                  // API 契约里没有的旧值仍然保留成可选项，避免切换接口后静默丢配置
                  if (item.from && !apiFields.some((field) => field.key === item.from)) {
                    fromOptions.push({ label: item.from, value: item.from })
                  }
                  return (
                    <div className="st-flow-three" key={index}>
                      <Select
                        ariaLabel="API 返回字段"
                        value={item.from}
                        onChange={(nextValue) => patchOutput({ from: nextValue, to: item.to })}
                        options={fromOptions}
                      />
                      <Select
                        ariaLabel="写入表单字段"
                        value={item.to}
                        onChange={(nextValue) => patchOutput({ from: item.from, to: nextValue })}
                        options={[{ label: '写入表单字段', value: '' }, ...page.fields.map((field) => ({ label: field.label, value: field.key }))]}
                      />
                      <Button
                        type="button"
                        variant="tertiary"
                        long
                        onClick={() =>
                          patch({ api: { ...config.api, outputs: config.api.outputs.filter((_, i) => i !== index) } })
                        }
                      >
                        移除
                      </Button>
                    </div>
                  )
                })}
              </section>

              <div className="st-flow-two">
                <label className="st-field">
                  <span className="st-field-label">超时时间（秒，上限 {API_TIMEOUT_LIMIT}）</span>
                  <Input
                    type="number"
                    min={1}
                    max={API_TIMEOUT_LIMIT}
                    value={String(config.api.timeoutSeconds)}
                    onChange={(nextValue) =>
                      patch({
                        api: {
                          ...config.api,
                          timeoutSeconds: Math.min(API_TIMEOUT_LIMIT, Math.max(1, Number(nextValue) || 1)),
                        },
                      })
                    }
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">明确失败时</span>
                  <Select value={config.api.failure} onChange={(nextValue) =>
                      patch({ api: { ...config.api, failure: nextValue as 'pause' | 'retry' } })} options={[{ label: '暂停，由管理员处理', value: 'pause' }, { label: '按接口幂等约定重试', value: 'retry' }]} />
                </label>
              </div>
              <label className="st-field">
                <span className="st-field-label">请求业务幂等键</span>
                <Select
                  ariaLabel="请求业务幂等键"
                  value={config.api.businessKey}
                  onChange={(nextValue) => patch({ api: { ...config.api, businessKey: nextValue } })}
                  options={[
                    { label: '未设置', value: '' },
                    ...page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` })),
                    { label: '流程实例 ID', value: 'system.instanceId' },
                  ]}
                />
              </label>
              <p className="st-inspector-note">超时且结果未知时先查询原请求状态，未确认结果不得再次写入。</p>
            </>
          )}

          {node.type === 'start' && (
            <>
              <label className="st-field">
                <span className="st-field-label">发起页面</span>
                <Input value={page.name} readOnly />
              </label>
              <p className="st-inspector-note">发起权限继承绑定页面及触发组件的权限。流程运行仍校验当前企业资格与数据范围。</p>
            </>
          )}

          <label className="st-field">
            <span className="st-field-label">节点说明</span>
            <Textarea
              rows={2}
              placeholder="填写办理说明"
              value={config.description}
              onChange={(nextValue) => patch({ description: nextValue })}
            />
          </label>
        </div>
      )}

      {tab === 'permissions' && (
        <div className="st-flow-panel-body">
          <p className="st-inspector-note">当前节点只在权限允许的字段范围内读写；隐藏字段不向办理人返回。</p>
          <div className="table-wrap">
            <table className="ds-table is-mini">
              <thead>
                <tr>
                  <th>表单字段</th>
                  {node.type !== 'copy' && <th>可编辑</th>}
                  <th>只读</th>
                  <th>隐藏</th>
                  {node.type !== 'copy' && <th>当前节点必填</th>}
                </tr>
              </thead>
              <tbody>
                {page.fields.map((field) => {
                  const current = config.fieldPermissions[field.key] ?? 'readonly'
                  return (
                    <tr key={field.key}>
                      <td>{field.label}</td>
                      {node.type !== 'copy' && (
                        <td>
                          <Radio
                            ariaLabel={`${field.label}可编辑`}
                            name={`perm-${field.key}`}
                            checked={current === 'editable'}
                            onChange={() =>
                              patch({ fieldPermissions: { ...config.fieldPermissions, [field.key]: 'editable' } })
                            }
                          />
                        </td>
                      )}
                      <td>
                        <Radio
                          ariaLabel={`${field.label}只读`}
                          name={`perm-${field.key}`}
                          checked={current === 'readonly'}
                          onChange={() =>
                            patch({ fieldPermissions: { ...config.fieldPermissions, [field.key]: 'readonly' } })
                          }
                        />
                      </td>
                      <td>
                        <Radio
                          ariaLabel={`${field.label}隐藏`}
                          name={`perm-${field.key}`}
                          checked={current === 'hidden'}
                          onChange={() =>
                            patch({ fieldPermissions: { ...config.fieldPermissions, [field.key]: 'hidden' } })
                          }
                        />
                      </td>
                      {node.type !== 'copy' && (
                        <td>
                          <Checkbox
                            ariaLabel={`${field.label}必填`}
                            disabled={current !== 'editable' && !config.requiredFields.includes(field.key)}
                            checked={config.requiredFields.includes(field.key)}
                            onChange={(next) =>
                              patch({
                                requiredFields: next
                                  ? [...config.requiredFields, field.key]
                                  : config.requiredFields.filter((key) => key !== field.key),
                              })
                            }
                          />
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'advanced' && (
        <div className="st-flow-panel-body">
          <section className="st-flow-section">
            <h4>办理前校验</h4>
            <Checkbox
              label="同意或完成前调用校验接口"
              checked={config.precheck.enabled}
              onChange={(next) => patch({ precheck: { ...config.precheck, enabled: next } })}
            />
            {config.precheck.enabled && (
              <>
                <Checkbox
                  label="退回前也执行校验"
                  checked={Boolean(config.precheck.onReturn)}
                  onChange={(next) => patch({ precheck: { ...config.precheck, onReturn: next } })}
                />
                <ConditionFields
                  value={{ ...config.precheck, mode: 'api', logic: 'all', rules: [emptyRule()], formula: '', apiInput: [] }}
                  page={page}
                  hideMode
                  forceApi
                  onChange={(next) => patch({ precheck: { ...config.precheck, ...next } })}
                />
              </>
            )}
          </section>

          <section className="st-flow-section">
            <h4>自动审批</h4>
            <Checkbox
              label="办理人为发起人时自动通过"
              checked={config.advanced.initiatorAuto}
              onChange={(next) => patch({ advanced: { ...config.advanced, initiatorAuto: next } })}
            />
            <Checkbox
              label="相邻节点同一办理人自动通过"
              checked={config.advanced.adjacentAuto}
              onChange={(next) => patch({ advanced: { ...config.advanced, adjacentAuto: next } })}
            />
            <label className="st-field">
              <span className="st-field-label">办理人为空时</span>
              <Select value={config.advanced.emptyActor} onChange={(nextValue) =>
                  patch({
                    advanced: { ...config.advanced, emptyActor: nextValue as 'skip' | 'admin' | 'pause' },
                  })} options={[{ label: '自动跳过节点', value: 'skip' }, { label: '转交应用管理员', value: 'admin' }, { label: '流程暂停', value: 'pause' }]} />
            </label>
            <label className="st-field">
              <span className="st-field-label">超时通知（小时，0 表示关闭）</span>
              <Input
                type="number"
                min={0}
                value={String(config.advanced.timeoutHours)}
                onChange={(nextValue) => patch({ advanced: { ...config.advanced, timeoutHours: Number(nextValue) || 0 } })}
              />
            </label>
            {config.advanced.timeoutHours > 0 && (
              <p className="st-inspector-note">超时通知人员选择器依赖组织架构数据，本工作区暂以角色「应用管理员」为默认接收人。</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

/** 原型 directReturnCandidates 的简化版：当前节点之前的人工节点（审批 / 执行） */
function directReturnTargets(nodes: FlowNode[], node: FlowNode) {
  const index = nodes.findIndex((item) => item.id === node.id)
  return nodes.filter((item, i) => i < index && ['approval', 'execute'].includes(item.type))
}

export { directReturnTargets }
