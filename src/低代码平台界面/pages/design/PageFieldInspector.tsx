import { useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Icon from '../../../低代码平台/icons'
import { Button, Checkbox, Collapse, Input, Select, Switch, Tabs, Textarea, message } from '../../../components/ds'
import type { StudioField, StudioPage } from '../../pageDesignData'
import { FIELD_TYPE_LABEL } from '../../pageDesignData'
import { API_SEED } from '../../apiManageData'
import { STUDIO_MODELS } from '../../modelDesignData'
import { settingsSeed } from '../../portalSettingsData'
import {
  OPTION_SOURCES,
  RULE_OPERATORS,
  asBool,
  asCondition,
  asEvents,
  asNum,
  asStr,
  defaultModes,
  fieldEvents,
  hasDefaultSection,
  hasLayoutSection,
  hasOptionsSection,
  hasTrait,
  hasValidationSection,
  specItems,
  type FieldEventConfig,
  type SpecItem,
  type StudioCondition,
  type StudioFieldConfig,
  type StudioFieldState,
  type StudioOptionSource,
  type StudioRule,
} from '../../pageFieldSchema'

/**
 * 页面设计 · 右侧属性面板。
 *
 * 口径来自原型的两层脚本：
 * - `form-controls.js` 的 `FormPropertyEditor` 给了分节与控件（基础设置 / 选项 / 默认值 /
 *   组件能力 / 布局样式 / 校验 + 条件编辑器 FormConditionEditor）；
 * - `inspector220.js` 是只改呈现的补丁：页签改叫「组件设置 / 数据与交互」、面板 392 宽、
 *   顶部加组件头（标题 + 类型 · 字段标识）与分组跳转条、默认值改默认折叠、组件能力加标题、
 *   排列与标题位置从顶部挪到业务配置之后。
 * 两层的叠加结果才是原型真实长相，改这一栏时不能只看 form-controls.js。
 *
 * 控件全部换成中台组件；复制 / 移除只走画布上的组件工具条。
 */

interface PageFieldInspectorProps {
  field: StudioField | null
  page: StudioPage
  width?: number
  onPatch: (patch: Partial<StudioField>) => void
  onPatchConfig: (patch: StudioFieldConfig) => void
}

type PanelTab = 'props' | 'advanced'
type ConditionKey = 'visibleWhen' | 'requiredWhen' | 'defaultWhen'

const DICTIONARIES = settingsSeed().dictionaries

/** 动作可引用的能力：本应用已启用的 API */
const CAPABILITY_OPTIONS = API_SEED.filter((api) => api.enabled).map((api) => ({ label: api.name, value: api.id }))

const OPERATOR_OPTIONS = RULE_OPERATORS.map((item) => ({ label: item.label, value: item.value }))

export default function PageFieldInspector({ field, page, width, onPatch, onPatchConfig }: PageFieldInspectorProps) {
  const [tab, setTab] = useState<PanelTab>('props')
  const [openKeys, setOpenKeys] = useState<string[]>(['basic', 'ability', 'validation'])
  /** 正在给哪个事件追加动作 */
  const [actionTarget, setActionTarget] = useState<string | null>(null)
  const [actionApi, setActionApi] = useState(CAPABILITY_OPTIONS[0]?.value ?? '')
  const scrollRef = useRef<HTMLDivElement>(null)

  const typeLabel = field ? FIELD_TYPE_LABEL[field.type] ?? field.type : ''
  const config = field?.config ?? {}
  const events = asEvents(config.events)

  const modelFields = useMemo(() => {
    const model = STUDIO_MODELS.find((item) => item.id === page.modelId)
    return model?.fields ?? []
  }, [page.modelId])

  if (!field) {
    return (
      <aside className="st-props" aria-label="组件属性" style={width ? { width } : undefined}>
        <div className="st-prop-empty">
          <p>选择画布中的字段</p>
          <small>配置属性与交互</small>
        </div>
      </aside>
    )
  }

  const isVisual = field.type.startsWith('visual:')
  const isButton = field.type === 'button'
  const isList = field.type === 'list'
  const setState = (state: StudioFieldState) => onPatch({ state, config: { ...config, state } })
  const patchEvents = (next: Record<string, FieldEventConfig>) => onPatchConfig({ events: next })

  const toggleKey = (key: string, next: string[]) =>
    setOpenKeys((current) =>
      next.includes(key) ? [...current.filter((item) => item !== key), key] : current.filter((item) => item !== key),
    )

  /** 分组跳转：先展开目标分节，再把它滚到可视区（原型 jumpInspector220） */
  const jumpTo = (key: string) => {
    setOpenKeys((current) => (current.includes(key) ? current : [...current, key]))
    requestAnimationFrame(() => {
      const host = scrollRef.current
      const target = host?.querySelector<HTMLElement>(`[data-st-jump="${key}"]`)
      if (!host || !target) return
      host.scrollTo({
        top: host.scrollTop + target.getBoundingClientRect().top - host.getBoundingClientRect().top - 8,
      })
    })
  }

  /** 一个可跳转、可折叠的分节 */
  const section = (key: string, title: string, children: ReactNode) => (
    <div className="st-prop-section" data-st-jump={key} key={key}>
      <Collapse
        ghost
        compact
        ariaLabel={title}
        value={openKeys.includes(key) ? [key] : []}
        onChange={(next) => toggleKey(key, next)}
        items={[{ key, title, children }]}
      />
    </div>
  )

  /* ------------------------------------------------------------ 条件编辑器 */

  const setCondition = (key: ConditionKey, next: StudioCondition | null) => onPatchConfig({ [key]: next })

  const patchCondition = (key: ConditionKey, cond: StudioCondition, rules: StudioRule[], match = cond.match) =>
    setCondition(key, { match, rules })

  const otherFieldOptions = page.fields
    .filter((item) => item.id !== field.id)
    .map((item) => ({ label: item.label, value: item.key }))

  const conditionEditor = (key: ConditionKey, label: string) => {
    const cond = asCondition(config[key])
    return (
      <div className="st-prop-group">
        <div className="st-switch-row">
          <span>{label}</span>
          <Switch
            label={label}
            size="sm"
            checked={Boolean(cond)}
            onChange={(next) =>
              setCondition(key, next ? { match: 'all', rules: [{ field: '', operator: 'equals', value: '' }] } : null)
            }
          />
        </div>
        {cond && (
          <div className="st-condition">
            <label className="st-field">
              <span className="st-field-label">条件关系</span>
              <Select
                ariaLabel="条件关系"
                value={cond.match}
                options={[
                  { label: '全部满足（并且）', value: 'all' },
                  { label: '任一满足（或者）', value: 'any' },
                ]}
                onChange={(value) => patchCondition(key, cond, cond.rules, value as StudioCondition['match'])}
              />
            </label>
            {cond.rules.map((rule, index) => (
              <div className="st-condition-rule" key={`${key}-${String(index)}`}>
                <Select
                  ariaLabel="判断字段"
                  placeholder="请选择本页字段"
                  value={rule.field || undefined}
                  options={otherFieldOptions}
                  onChange={(value) =>
                    patchCondition(
                      key,
                      cond,
                      cond.rules.map((item, i) => (i === index ? { ...item, field: value } : item)),
                    )
                  }
                />
                <Select
                  ariaLabel="满足条件"
                  value={rule.operator}
                  options={OPERATOR_OPTIONS}
                  onChange={(value) =>
                    patchCondition(
                      key,
                      cond,
                      cond.rules.map((item, i) =>
                        i === index ? { ...item, operator: value as StudioRule['operator'] } : item,
                      ),
                    )
                  }
                />
                {rule.operator !== 'isEmpty' && rule.operator !== 'isNotEmpty' && (
                  <Input
                    ariaLabel="比较值"
                    placeholder="比较值"
                    value={rule.value}
                    onChange={(value) =>
                      patchCondition(
                        key,
                        cond,
                        cond.rules.map((item, i) => (i === index ? { ...item, value } : item)),
                      )
                    }
                  />
                )}
                <Button
                  type="button"
                  variant="text"
                  size="small"
                  tone="danger"
                  disabled={cond.rules.length <= 1}
                  onClick={() =>
                    patchCondition(
                      key,
                      cond,
                      cond.rules.filter((_, i) => i !== index),
                    )
                  }
                >
                  移除
                </Button>
              </div>
            ))}
            <div className="st-prop-actions">
              <Button
                type="button"
                variant="tertiary"
                size="small"
                onClick={() =>
                  patchCondition(key, cond, [...cond.rules, { field: '', operator: 'equals', value: '' }])
                }
              >
                ＋ 添加条件
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  /* ------------------------------------------------------------ 分节内容 */

  const specControl = (item: SpecItem) => {
    if (item.kind === 'boolean') {
      return (
        <Checkbox
          key={item.key}
          label={item.label}
          checked={asBool(
            config[item.key],
            item.key === 'allowActions' || item.key === 'allowDetail' || item.key === 'multiple',
          )}
          onChange={(next) => onPatchConfig({ [item.key]: next })}
        />
      )
    }
    if (item.kind === 'select') {
      return (
        <label className="st-field" key={item.key}>
          <span className="st-field-label">{item.label}</span>
          <Select
            ariaLabel={item.label}
            value={asStr(config[item.key], item.options?.[0]?.value ?? '')}
            options={item.options ?? []}
            onChange={(value) => onPatchConfig({ [item.key]: value })}
          />
        </label>
      )
    }
    return (
      <label className="st-field" key={item.key}>
        <span className="st-field-label">{item.label}</span>
        <Input
          type={item.kind === 'number' ? 'number' : 'text'}
          ariaLabel={item.label}
          value={item.kind === 'number' ? String(asNum(config[item.key], 0)) : asStr(config[item.key])}
          onChange={(value) => onPatchConfig({ [item.key]: item.kind === 'number' ? Number(value) : value })}
        />
      </label>
    )
  }

  /** 基础设置：标题 / 输入提示 / 描述 / 状态 / 按条件显示 */
  const basicSection = (
    <div className="st-prop-group">
      {hasTrait(field.type, 'title') && (
        <label className="st-field">
          <span className="st-field-label is-required">标题</span>
          <Input value={field.label} maxLength={100} onChange={(value) => onPatch({ label: value })} />
        </label>
      )}
      {hasTrait(field.type, 'hint') && (
        <label className="st-field">
          <span className="st-field-label">输入提示</span>
          <Input
            value={asStr(config.hint, field.placeholder ?? '')}
            maxLength={200}
            placeholder={`请输入${field.label}`}
            onChange={(value) => onPatchConfig({ hint: value })}
          />
        </label>
      )}
      {hasTrait(field.type, 'description') && (
        <>
          <label className="st-field">
            <span className="st-field-label">描述</span>
            <Textarea
              rows={2}
              value={field.description ?? ''}
              maxLength={1000}
              onChange={(value) => onPatch({ description: value })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">描述位置</span>
            <Select
              ariaLabel="描述位置"
              value={asStr(config.descriptionPosition, 'bottom')}
              options={[
                { label: '顶部', value: 'top' },
                { label: '底部', value: 'bottom' },
              ]}
              onChange={(value) => onPatchConfig({ descriptionPosition: value as 'top' | 'bottom' })}
            />
          </label>
        </>
      )}
      {hasTrait(field.type, 'state') && (
        <div className="st-field">
          <span className="st-field-label">状态</span>
          <Tabs
            variant="segment"
            size="sm"
            ariaLabel="字段状态"
            value={field.state ?? 'normal'}
            onChange={(key) => setState(key as StudioFieldState)}
            items={[
              { key: 'normal', label: '普通' },
              { key: 'disabled', label: '禁用' },
              { key: 'readonly', label: '只读' },
              { key: 'hidden', label: '隐藏' },
            ]}
          />
        </div>
      )}
      {conditionEditor('visibleWhen', '按条件显示')}
    </div>
  )

  /** 默认值：来源 + 取值（直接输入 / 系统变量 / 表单联动 / 公式 / 条件） */
  const defaultSection = (
    <div className="st-prop-group">
      <label className="st-field">
        <span className="st-field-label">默认值来源</span>
        <Select
          ariaLabel="默认值来源"
          value={asStr(config.defaultMode, 'literal')}
          options={defaultModes(field.type).map((item) => ({
            label: item.value === 'literal' && field.type === 'date' ? '自定义日期' : item.label,
            value: item.value,
          }))}
          onChange={(value) => onPatchConfig({ defaultMode: value as StudioFieldConfig['defaultMode'] })}
        />
      </label>
      {asStr(config.defaultMode, 'literal') === 'literal' && (
        <label className="st-field">
          <span className="st-field-label">默认值</span>
          <Input
            ariaLabel="默认值"
            value={asStr(config.defaultValue)}
            placeholder={`默认${field.label}`}
            onChange={(value) => onPatchConfig({ defaultValue: value })}
          />
        </label>
      )}
      {asStr(config.defaultMode, 'literal') === 'system' && (
        <label className="st-field">
          <span className="st-field-label">系统变量</span>
          <Input
            ariaLabel="系统变量"
            value={asStr(config.systemVariable)}
            placeholder="如 [system.currentUser]"
            onChange={(value) => onPatchConfig({ systemVariable: value })}
          />
          <small>取当前登录人、当前时间等系统值，运行时按实际上下文填充。</small>
        </label>
      )}
      {asStr(config.defaultMode, 'literal') === 'form' && (
        <label className="st-field">
          <span className="st-field-label">联动来源字段</span>
          <Select
            ariaLabel="联动来源字段"
            value={asStr(config.formSource)}
            options={otherFieldOptions}
            onChange={(value) => onPatchConfig({ formSource: value })}
          />
        </label>
      )}
      {asStr(config.defaultMode, 'literal') === 'formula' && (
        <label className="st-field">
          <span className="st-field-label">公式</span>
          <Textarea
            rows={3}
            value={asStr(config.formulaSource)}
            placeholder="如 SUM([字段标识])"
            onChange={(value) => onPatchConfig({ formulaSource: value })}
          />
          <small>公式在提交时按当前表单值计算，本轮只保存定义。</small>
        </label>
      )}
      {asStr(config.defaultMode, 'literal') === 'conditional' && (
        <>
          <p className="st-prop-note">从上到下使用首个满足条件的默认值；未匹配时留空。只读当前可读字段，不代替业务校验。</p>
          {conditionEditor('defaultWhen', '按条件给默认值')}
        </>
      )}
    </div>
  )

  /** 选项：6 档来源，自定义时逐项维护 */
  const optionsSection = (
    <div className="st-prop-group">
      <h4>选项</h4>
      <label className="st-field">
        <span className="st-field-label">选项类型</span>
        <Select
          ariaLabel="选项类型"
          value={asStr(config.optionSource, 'manual')}
          options={OPTION_SOURCES.map((item) => ({ label: item.label, value: item.value }))}
          onChange={(value) => onPatchConfig({ optionSource: value as StudioOptionSource })}
        />
      </label>
      {asStr(config.optionSource, 'manual') === 'manual' && (
        <label className="st-field">
          <span className="st-field-label">选项（每行一项）</span>
          <Textarea
            rows={4}
            value={(field.options ?? []).join('\n')}
            onChange={(value) => onPatch({ options: value.split('\n').filter(Boolean) })}
          />
          <small>填写选项名称，选项会自动保存为应用字典，可在「应用设置 → 数据字典」统一维护。</small>
        </label>
      )}
      {asStr(config.optionSource) === 'dictionary' && (
        <label className="st-field">
          <span className="st-field-label">选择字典</span>
          <Select
            ariaLabel="选择字典"
            value={asStr(config.dictionaryId)}
            options={DICTIONARIES.map((item) => ({ label: item.name, value: item.id }))}
            onChange={(value) => {
              const dictionary = DICTIONARIES.find((item) => item.id === value)
              onPatchConfig({ dictionaryId: value })
              onPatch({
                options: (dictionary?.items ?? []).filter((item) => item.enabled).map((item) => item.label),
              })
            }}
          />
        </label>
      )}
      {['form', 'linked'].includes(asStr(config.optionSource)) && (
        <p className="st-prop-note">
          关联来源在「数据模型」与「API 管理」中维护；这里只登记取值方式，不复制来源数据。
        </p>
      )}
      {asStr(config.optionSource) === 'api' && (
        <p className="st-prop-note">从 API 获取的选项按接口返回实时解析，失败时下拉置空并提示。</p>
      )}
      {asStr(config.optionSource) === 'standard' && (
        <p className="st-prop-note">
          只读取当前应用获权的标准数据行列；不把标准数据复制为本地业务表或授予写回权限。
        </p>
      )}
    </div>
  )

  /** 组件能力：按组件类型给的能力项（specItems 内联过滤联动项） */
  const abilityItems = specItems(field.type, config)
  const abilitySection = abilityItems.length ? (
    <div className="st-prop-group">{abilityItems.map((item) => specControl(item))}</div>
  ) : (
    <p className="st-prop-note">该类组件暂无额外能力项，按默认形态呈现。</p>
  )

  /** 布局样式：仅布局组件 */
  const layoutSection = (
    <div className="st-prop-group">
      {(
        [
          { key: 'width', label: '宽', type: 'text' },
          { key: 'height', label: '高', type: 'text' },
          { key: 'marginTop', label: '上间距(px)', type: 'number' },
          { key: 'marginBottom', label: '下间距(px)', type: 'number' },
          { key: 'marginLeft', label: '左间距(px)', type: 'number' },
          { key: 'marginRight', label: '右间距(px)', type: 'number' },
          { key: 'padding', label: '内边距 padding(px)', type: 'number' },
        ] as { key: string; label: string; type: 'text' | 'number' }[]
      ).map((item) => (
        <label className="st-field" key={item.key}>
          <span className="st-field-label">{item.label}</span>
          <Input
            type={item.type}
            ariaLabel={item.label}
            value={asStr(config[item.key])}
            onChange={(value) => onPatchConfig({ [item.key]: value })}
          />
        </label>
      ))}
    </div>
  )

  /** 校验：文本类型 / 必填 / 按条件必填 / 长度 / 计数器 */
  const validationSection = (
    <div className="st-prop-group">
      {field.type === 'text' && (
        <>
          <label className="st-field">
            <span className="st-field-label">文本类型</span>
            <Select
              ariaLabel="文本类型"
              value={asStr(config.textFormat, 'plain')}
              options={[
                { label: '普通文本', value: 'plain' },
                { label: '中国大陆手机号', value: 'mobileCN' },
                { label: '居民身份证（18位）', value: 'identityCN18' },
                { label: '电子邮箱', value: 'email' },
              ]}
              onChange={(value) => onPatchConfig({ textFormat: value })}
            />
          </label>
          {asStr(config.textFormat, 'plain') !== 'plain' && (
            <p className="st-prop-note">格式校验不验证手机号、邮箱的归属或身份证的真实性。</p>
          )}
        </>
      )}
      {hasTrait(field.type, 'required') && (
        <Checkbox label="必填" checked={Boolean(field.required)} onChange={(next) => onPatch({ required: next })} />
      )}
      {hasTrait(field.type, 'required') && conditionEditor('requiredWhen', '按条件必填')}
      {hasTrait(field.type, 'length') && (
        <>
          <label className="st-field">
            <span className="st-field-label">{field.type === 'number' ? '最少数字位数' : '最小长度'}</span>
            <Input
              type="number"
              ariaLabel="最小长度"
              value={String(asNum(config.minLength, 0))}
              onChange={(value) => onPatchConfig({ minLength: Number(value) })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">{field.type === 'number' ? '最多数字位数' : '最大长度 / 字数上限'}</span>
            <Input
              type="number"
              ariaLabel="最大长度"
              value={String(
                asNum(config.maxLength, field.type === 'text' ? 200 : field.type === 'textarea' ? 2000 : 0),
              )}
              onChange={(value) => onPatchConfig({ maxLength: Number(value) })}
            />
          </label>
        </>
      )}
      {hasTrait(field.type, 'counter') && (
        <Checkbox
          label="显示文本计数器"
          checked={asBool(config.counter)}
          onChange={(next) => onPatchConfig({ counter: next })}
        />
      )}
    </div>
  )

  /** 排列与标题位置：原型补丁把它放在业务配置之后（最末） */
  const placementSection = (
    <div className="st-prop-group">
      <label className="st-field">
        <span className="st-field-label">控件宽度（当前栏）</span>
        <Select
          ariaLabel="控件宽度"
          value={field.width ?? 'full'}
          options={[
            { label: '填满当前栏', value: 'full' },
            { label: '当前栏的一半', value: 'half' },
          ]}
          onChange={(value) => onPatch({ width: value as 'full' | 'half' })}
        />
      </label>
      <label className="st-field">
        <span className="st-field-label">标题位置</span>
        <Select
          ariaLabel="标题位置"
          value={field.labelPosition ?? 'top'}
          options={[
            { label: '顶部', value: 'top' },
            { label: '左侧', value: 'left' },
          ]}
          onChange={(value) => onPatch({ labelPosition: value === 'left' ? 'left' : undefined })}
        />
      </label>
      <p className="st-prop-note">移动端自动填满当前栏，标题置顶。</p>
    </div>
  )

  /* ------------------------------------------------------------ 动作设置 */

  const addAction = (eventKey: string, eventLabel: string) => {
    if (!actionApi) {
      message.warning('请先选择要引用的能力')
      return
    }
    const api = API_SEED.find((item) => item.id === actionApi)
    const current = events[eventKey] ?? { enabled: true, actions: [] }
    patchEvents({
      ...events,
      [eventKey]: {
        enabled: true,
        actions: [...current.actions, { apiId: actionApi, label: api?.name ?? actionApi }],
      },
    })
    setActionTarget(null)
    message.success(`已为「${eventLabel}」添加动作`)
  }

  const removeAction = (eventKey: string, index: number) => {
    const current = events[eventKey]
    if (!current) return
    const actions = current.actions.filter((_, i) => i !== index)
    const next = { ...events }
    if (actions.length) next[eventKey] = { ...current, actions }
    else delete next[eventKey]
    patchEvents(next)
  }

  const removeEvent = (eventKey: string) => {
    const next = { ...events }
    delete next[eventKey]
    patchEvents(next)
  }

  /** 事件卡：标题 + 状态 + 添加/编辑/移除（原型 `.fc-event-card`） */
  const eventCard = (key: string, label: string) => {
    const current = events[key]
    return (
      <article className="st-event-card" key={key}>
        <header>
          <strong>{label}</strong>
          <Button
            type="button"
            variant="tertiary"
            size="small"
            onClick={() => setActionTarget(actionTarget === key ? null : key)}
          >
            {current ? '编辑动作' : '＋ 添加动作'}
          </Button>
        </header>
        <small>{current ? `${current.actions.length} 个动作按顺序执行` : '尚未绑定后续操作'}</small>
        {current && (
          <ul className="st-event-actions">
            {current.actions.map((action, index) => (
              <li key={`${action.apiId}-${String(index)}`}>
                <Icon name="bolt" size={13} />
                <span>{action.label}</span>
                <Button type="button" variant="text" size="small" onClick={() => removeAction(key, index)}>
                  移除
                </Button>
              </li>
            ))}
          </ul>
        )}
        {actionTarget === key && (
          <div className="st-event-editor">
            <label className="st-field">
              <span className="st-field-label">引用能力</span>
              <Select ariaLabel="引用能力" value={actionApi} options={CAPABILITY_OPTIONS} onChange={setActionApi} />
            </label>
            <div className="st-prop-actions">
              <Button type="button" variant="tertiary" size="small" onClick={() => setActionTarget(null)}>
                取消
              </Button>
              <Button type="button" variant="primary" size="small" onClick={() => addAction(key, label)}>
                添加
              </Button>
            </div>
          </div>
        )}
        {current && (
          <Button type="button" variant="text" size="small" tone="danger" onClick={() => removeEvent(key)}>
            移除事件
          </Button>
        )}
      </article>
    )
  }

  /** 列表组件：显示字段 / 可选字段 / 筛选字段（原型 `.fc-checkset`） */
  const listFieldsSection = () => {
    if (field.type !== 'list') return null
    const groups: { key: string; title: string }[] = [
      { key: 'columns', title: '显示字段' },
      { key: 'optionalColumns', title: '可选字段' },
      { key: 'filterFields', title: '筛选字段' },
      ...(asBool(config.allowStatistics) ? [{ key: 'metrics', title: '核心指标' }] : []),
    ]
    return (
      <div className="st-prop-group" data-st-jump="list-fields">
        {groups.map((group) => {
          const picked = (asStr(config[group.key]) || '').split(',').filter(Boolean)
          return (
            <div className="st-checkset" key={group.key}>
              <strong>{group.title}</strong>
              {modelFields.map((item) => (
                <Checkbox
                  key={item.key}
                  label={item.label}
                  checked={picked.includes(item.key)}
                  onChange={(next) =>
                    onPatchConfig({
                      [group.key]: (next ? [...picked, item.key] : picked.filter((key) => key !== item.key)).join(','),
                    })
                  }
                />
              ))}
              {modelFields.length === 0 && <p className="st-prop-note">先为页面选择数据模型。</p>}
            </div>
          )
        })}
      </div>
    )
  }

  /* ------------------------------------------------------------ 分组跳转 */

  const jumps: { key: string; label: string }[] = isVisual
    ? []
    : [
        { key: 'basic', label: '基础设置' },
        ...(hasOptionsSection(field.type) ? [{ key: 'options', label: '选项' }] : []),
        ...(hasDefaultSection(field.type) ? [{ key: 'default', label: '默认值' }] : []),
        { key: 'ability', label: '组件能力' },
        ...(hasValidationSection(field.type) ? [{ key: 'validation', label: '校验' }] : []),
      ]

  return (
    <aside className="st-props" aria-label="组件属性" style={width ? { width } : undefined}>
      <div className="st-prop-tabs">
        <Tabs
          size="sm"
          variant="segment"
          ariaLabel="组件属性分区"
          value={tab}
          onChange={(key) => setTab(key as PanelTab)}
          items={[
            { key: 'props', label: '组件设置' },
            { key: 'advanced', label: '数据与交互' },
          ]}
        />
      </div>

      <div className="st-prop-heading">
        <strong>{field.label || typeLabel || '未命名组件'}</strong>
        <small>
          {typeLabel}
          {field.key ? ` · ${field.key}` : ''}
        </small>
      </div>
      {tab === 'props' && jumps.length > 0 && (
        <nav className="st-prop-jumps" aria-label="组件设置分组">
          {jumps.map((item) => (
            <button type="button" key={item.key} onClick={() => jumpTo(item.key)}>
              {item.label}
            </button>
          ))}
        </nav>
      )}

      <div className="st-prop-scroll" ref={scrollRef}>
        {tab === 'props' ? (
          isVisual ? (
            <div className="st-prop-group">
              <h4>{typeLabel}</h4>
              <p className="st-prop-note">数据展示类组件的取值与交互在「数据与交互」中配置。</p>
              {section('ability', '组件能力', abilitySection)}
              {hasLayoutSection(field.type) && section('placement', '排列与标题位置', placementSection)}
            </div>
          ) : (
            <div className="st-prop-group">
              {section('basic', '基础设置', basicSection)}
              {hasOptionsSection(field.type) && (
                <div className="st-prop-section" data-st-jump="options">
                  {optionsSection}
                </div>
              )}
              {hasDefaultSection(field.type) && section('default', '默认值', defaultSection)}
              {section('ability', '组件能力', abilitySection)}
              {field.type === 'layout' && section('layout', '布局样式', layoutSection)}
              {listFieldsSection()}
              {hasValidationSection(field.type) && section('validation', '校验', validationSection)}
              {hasLayoutSection(field.type) && section('placement', '排列与标题位置', placementSection)}
            </div>
          )
        ) : (
          <div className="st-prop-group">
            {isList ? (
              <p className="st-prop-note">关联数据和自定义操作在属性中配置。</p>
            ) : isButton ? (
              <p className="st-prop-note">按钮的事件动作在「页面设置 → 页面操作」中维护；此处只登记数据绑定。</p>
            ) : field.type === 'layout' ? (
              <>
                <h4>显示设备</h4>
                {[
                  { key: 'pc', label: 'PC' },
                  { key: 'mobile', label: '移动端' },
                ].map((item) => {
                  const devices = (asStr(config.devices) || 'pc,mobile').split(',').filter(Boolean)
                  return (
                    <Checkbox
                      key={item.key}
                      label={item.label}
                      checked={devices.includes(item.key)}
                      onChange={(next) =>
                        onPatchConfig({
                          devices: (next ? [...devices, item.key] : devices.filter((key) => key !== item.key)).join(','),
                        })
                      }
                    />
                  )
                })}
              </>
            ) : (
              <>
                {!isVisual && (
                  <>
                    <h4>数据绑定</h4>
                    <label className="st-field">
                      <span className="st-field-label">绑定的数据源字段</span>
                      <Select
                        ariaLabel="绑定数据源字段"
                        placeholder="选择数据源字段"
                        value={asStr(config.boundField) || undefined}
                        disabled={!modelFields.length}
                        options={modelFields.map((item) => ({ label: item.label, value: item.key }))}
                        onChange={(value) => onPatchConfig({ boundField: value })}
                      />
                    </label>
                    {!modelFields.length && <p className="st-prop-note">先为页面选择数据模型。</p>}
                  </>
                )}
                <h4>动作设置</h4>
                {fieldEvents(field.type).map((item) => eventCard(item.key, item.label))}
                {fieldEvents(field.type).length === 0 && (
                  <p className="st-prop-note">该类组件没有可登记的事件。</p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
