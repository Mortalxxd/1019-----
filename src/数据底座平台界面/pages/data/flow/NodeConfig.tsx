import { Button, CheckboxGroup, Input, Select, Switch, Textarea } from '../../../../components/ds'
import { Field } from '../../../components/ui'
import { COMPARE_OPS } from '../../../data/flowMeta'
import type { Catalog, Source } from '../../../data/types'
import type { FlowNode } from '../../../data/types'

type Cfg = Record<string, unknown>

interface Props {
  node: FlowNode
  draft: Cfg
  fields: string[]
  readOnly: boolean
  sources: Source[]
  catalog: Catalog
  onChange: (patch: Cfg) => void
}

const toOptions = (list: string[]) => list.map((f) => ({ label: f, value: f }))

function MultiFields({
  label,
  value,
  options,
  disabled,
  onChange,
  required,
}: {
  label: string
  value: string[]
  options: string[]
  disabled?: boolean
  onChange: (next: string[]) => void
  required?: boolean
}) {
  if (!options.length) {
    return (
      <Field label={label} required={required}>
        <span className="dp-muted">先连接上游节点以取得可用字段</span>
      </Field>
    )
  }
  return (
    <Field label={label} required={required}>
      <div className={disabled ? 'dp-disabled-block' : undefined}>
        <CheckboxGroup options={toOptions(options)} value={value} onChange={onChange} direction="horizontal" />
      </div>
    </Field>
  )
}

function RepeatRows({
  rows,
  disabled,
  onChange,
  render,
  addLabel,
  emptyText,
  seed,
}: {
  rows: Array<Record<string, unknown>>
  disabled: boolean
  onChange: (rows: Array<Record<string, unknown>>) => void
  render: (row: Record<string, unknown>, update: (patch: Record<string, unknown>) => void, index: number) => React.ReactNode
  addLabel: string
  emptyText: string
  seed?: Record<string, unknown>
}) {
  return (
    <div className="dp-repeat">
      {rows.length === 0 ? <div className="dp-muted dp-repeat-empty">{emptyText}</div> : null}
      {rows.map((row, index) => (
        <div className="dp-repeat-row" key={index}>
          <div className="dp-repeat-body">
            {render(
              row,
              (patch) => onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r))),
              index,
            )}
          </div>
          <Button
            size="small"
            variant="tertiary"
            disabled={disabled}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            移除
          </Button>
        </div>
      ))}
      <Button size="small" disabled={disabled} onClick={() => onChange([...rows, { ...(seed ?? {}) }])}>
        {addLabel}
      </Button>
    </div>
  )
}

export default function NodeConfig({ node, draft, fields, readOnly, sources, catalog, onChange }: Props) {
  const set = (patch: Cfg) => onChange(patch)
  const disabled = readOnly
  const sourceKindOptions = [
    { label: '外部数据库', value: 'EXTERNAL' },
    { label: 'HTTP API', value: 'API' },
    { label: '标准数据集', value: 'ASSET' },
  ]

  const renderConditions = (rows: Array<Record<string, unknown>>) => {
    return (
      <RepeatRows
        rows={rows}
        disabled={disabled}
        onChange={(next) => set({ conditions: next })}
        addLabel="添加条件"
        emptyText="尚未添加条件"
        render={(row, update, index) => (
          <>
            <Field label={`第 ${index + 1} 行字段`}>
              <Select
                value={String(row.field ?? '')}
                disabled={disabled}
                options={toOptions(fields)}
                onChange={(v) => update({ field: v })}
              />
            </Field>
            <Field label="比较符">
              <Select
                value={String(row.op ?? '=')}
                disabled={disabled}
                options={COMPARE_OPS.map((op) => ({ label: op, value: op }))}
                onChange={(v) => update({ op: v })}
              />
            </Field>
            <Field label="比较值">
              <Input
                value={String(row.value ?? '')}
                disabled={disabled || ['IS NULL', 'IS NOT NULL'].includes(String(row.op))}
                onChange={(v) => update({ value: v })}
              />
            </Field>
          </>
        )}
      />
    )
  }

  switch (node.type) {
    case 'source': {
      const sourceId = String(draft.sourceId ?? '')
      const kind = String(draft.sourceKind178 ?? 'EXTERNAL')
      const candidates = sources.filter((s) => {
        if (kind === 'ASSET') return s.id.startsWith('MANAGED:')
        if (s.id.startsWith('MANAGED:')) return false
        if (kind === 'API') return s.t === 'HTTP API'
        return s.t !== 'HTTP API' && s.t !== '协议投影'
      })
      const source = sources.find((s) => s.id === sourceId)
      const object = source?.objects.find((o) => o.id === String(draft.object ?? ''))
      return (
        <>
          <Field label="来源类别" required>
            <Select
              value={kind}
              disabled={disabled}
              options={sourceKindOptions}
              onChange={(v) => set({ sourceKind178: v, sourceId: '', object: '', fields: [] })}
            />
          </Field>
          <Field label={kind === 'ASSET' ? '标准数据集' : '数据源'} required>
            <Select
              value={sourceId}
              disabled={disabled}
              placeholder="请选择"
              options={candidates.map((s) => ({
                label: `${s.n}${s.st === '已停用' ? '（已停用）' : s.st === '待测试' ? '（待测试）' : ''}`,
                value: s.id,
              }))}
              onChange={(v) => set({ sourceId: v, object: '', fields: [] })}
            />
          </Field>
          <Field label="来源表" required>
            <Select
              value={String(draft.object ?? '')}
              disabled={disabled || !source}
              placeholder="请选择"
              options={(source?.objects ?? []).map((o) => ({ label: o.n, value: o.id }))}
              onChange={(v) => {
                const obj = source?.objects.find((o) => o.id === v)
                set({ object: v, fields: obj?.cols ?? [] })
              }}
            />
          </Field>
          <MultiFields
            label="读取字段"
            required
            value={(draft.fields as string[]) ?? []}
            options={object?.cols ?? []}
            disabled={disabled}
            onChange={(next) => set({ fields: next })}
          />
          <div className="dp-field">
            <span className="dp-field-label">来源行条件（选填）</span>
            <Select
              value={String(draft.logic ?? 'AND')}
              disabled={disabled}
              options={[
                { label: '全部满足', value: 'AND' },
                { label: '任一满足', value: 'OR' },
              ]}
              onChange={(v) => set({ logic: v })}
            />
            {renderConditions((draft.conditions as Array<Record<string, unknown>>) ?? [])}
          </div>
          <div className="dp-muted dp-mono">{source ? `${source.host}${source.port ? `:${source.port}` : ''}` : '—'}</div>
          <Field label="读取方式" required>
            <Select
              value={String(draft.readMode ?? 'snapshot')}
              disabled={disabled}
              options={[
                { label: '全量读取', value: 'snapshot' },
                { label: '按增量字段读取', value: 'watermark' },
              ]}
              onChange={(v) => set({ readMode: v })}
            />
          </Field>
        </>
      )
    }

    case 'rename': {
      const rows = (draft.mapping as Array<Record<string, unknown>>) ?? []
      return (
        <>
          <Field label="输出范围">
            <Select
              value={String(draft.mappingMode ?? 'selected')}
              disabled={disabled}
              options={[
                { label: '保留其他字段，仅修改映射列', value: 'preserve' },
                { label: '仅输出已映射字段', value: 'selected' },
              ]}
              onChange={(v) => set({ mappingMode: v })}
            />
          </Field>
          <RepeatRows
            rows={rows}
            disabled={disabled}
            onChange={(next) => set({ mapping: next })}
            addLabel="添加映射"
            emptyText="仅填写需要改名或复制的字段"
            render={(row, update, index) => (
              <>
                <Field label={`第 ${index + 1} 行来源字段`}>
                  <Select
                    value={String(row.from ?? '')}
                    disabled={disabled}
                    options={toOptions(fields)}
                    onChange={(v) => update({ from: v })}
                  />
                </Field>
                <Field label={`第 ${index + 1} 行输出列名`}>
                  <Input
                    value={String(row.to ?? '')}
                    disabled={disabled}
                    onChange={(v) => update({ to: v })}
                  />
                </Field>
              </>
            )}
          />
        </>
      )
    }

    case 'replace':
    case 'dictionary': {
      const isReplace = node.type === 'replace'
      const transform = String(draft.transform ?? 'mapping')
      return (
        <>
          <Field label="目标字段">
            <Select
              value={String(draft.field ?? '')}
              disabled={disabled}
              options={toOptions(fields)}
              onChange={(v) => set({ field: v })}
            />
          </Field>
          {isReplace ? (
            <>
              <Field label="处理方式">
                <Select
                  value={transform}
                  disabled={disabled}
                  options={[
                    { label: '去首尾空格', value: 'TRIM(value)' },
                    { label: '大写', value: 'UPPER(value)' },
                    { label: '小写', value: 'LOWER(value)' },
                    { label: '去空格并大写', value: 'UPPER(TRIM(value))' },
                    { label: '手工映射', value: 'mapping' },
                    { label: '类型转换', value: 'convert' },
                  ]}
                  onChange={(v) => set({ transform: v })}
                />
              </Field>
              {transform === 'convert' ? (
                <>
                  <Field label="目标类型">
                    <Select
                      value={String(draft.targetType ?? '')}
                      disabled={disabled}
                      options={['string', 'number', 'date', 'datetime', 'boolean'].map((t) => ({
                        label: t,
                        value: t,
                      }))}
                      onChange={(v) => set({ targetType: v })}
                    />
                  </Field>
                  <Field label="转换失败时">
                    <Select
                      value={String(draft.convertFailure ?? 'block')}
                      disabled={disabled}
                      options={[
                        { label: '阻断本批', value: 'block' },
                        { label: '隔离错误行', value: 'isolate' },
                      ]}
                      onChange={(v) => set({ convertFailure: v })}
                    />
                  </Field>
                </>
              ) : null}
            </>
          ) : (
            <Field label="映射来源">
              <Select
                value={String(draft.dictionaryMode ?? 'manual')}
                disabled={disabled}
                options={[
                  { label: '手工映射', value: 'manual' },
                  { label: '使用标准字典', value: 'standard' },
                ]}
                onChange={(v) => set({ dictionaryMode: v })}
              />
            </Field>
          )}
          {(!isReplace || transform === 'mapping') ? (
            <>
              <RepeatRows
                rows={(draft.pairs as Array<Record<string, unknown>>) ?? []}
                disabled={disabled}
                onChange={(next) => set({ pairs: next })}
                addLabel="添加映射"
                emptyText="尚未添加原值与新值的对应关系"
                render={(row, update) => (
                  <>
                    <Field label="原值">
                      <Input
                        value={String(row.from ?? '')}
                        disabled={disabled}
                        onChange={(v) => update({ from: v })}
                      />
                    </Field>
                    <Field label="新值">
                      <Input value={String(row.to ?? '')} disabled={disabled} onChange={(v) => update({ to: v })} />
                    </Field>
                  </>
                )}
              />
              <Field label="未命中处理">
                <Select
                  value={String(draft.miss ?? 'keep')}
                  disabled={disabled}
                  options={[
                    { label: '保留原值', value: 'keep' },
                    { label: '隔离', value: 'isolate' },
                  ]}
                  onChange={(v) => set({ miss: v })}
                />
              </Field>
            </>
          ) : null}
        </>
      )
    }

    case 'unit':
      return (
        <>
          <Field label="字段">
            <Select
              value={String(draft.field ?? '')}
              disabled={disabled}
              options={toOptions(fields)}
              onChange={(v) => set({ field: v })}
            />
          </Field>
          <Field label="输入单位">
            <Input value={String(draft.fromUnit ?? '')} disabled={disabled} onChange={(v) => set({ fromUnit: v })} />
          </Field>
          <Field label="输出单位">
            <Input value={String(draft.toUnit ?? '')} disabled={disabled} onChange={(v) => set({ toUnit: v })} />
          </Field>
          <Field label="倍率">
            <Input
              type="number"
              value={String(draft.factor ?? '1')}
              disabled={disabled}
              onChange={(v) => set({ factor: v })}
            />
          </Field>
          <Field label="新列名称（保留原字段）">
            <Input value={String(draft.output ?? '')} disabled={disabled} onChange={(v) => set({ output: v })} />
          </Field>
          <Field label="保留小数位（0—6）">
            <Input
              type="number"
              value={String(draft.precision ?? '2')}
              disabled={disabled}
              onChange={(v) => set({ precision: v })}
            />
          </Field>
        </>
      )

    case 'calculate':
      return (
        <>
          <Field label="新增列名">
            <Input value={String(draft.output ?? '')} disabled={disabled} onChange={(v) => set({ output: v })} />
          </Field>
          <Field
            label="表达式"
            required
            hint="支持 + − × ÷、括号、TRIM、UPPER、LOWER、ABS、ROUND、COALESCE、TO_NUMBER、TO_DATE。示例：gross_mass / 1000"
            full
          >
            <Textarea
              rows={4}
              value={String(draft.expression ?? '')}
              disabled={disabled}
              onChange={(v) => set({ expression: v })}
              ariaLabel="条件表达式"
            />
          </Field>
        </>
      )

    case 'filter':
      return (
        <>
          <Field label="条件关系">
            <Select
              value={String(draft.logic ?? 'AND')}
              disabled={disabled}
              options={[
                { label: '全部满足', value: 'AND' },
                { label: '任一满足', value: 'OR' },
              ]}
              onChange={(v) => set({ logic: v })}
            />
          </Field>
          {renderConditions((draft.conditions as Array<Record<string, unknown>>) ?? [])}
        </>
      )

    case 'dedup':
    case 'merge':
      return (
        <>
          <MultiFields
            label="业务键"
            value={(draft.keys as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ keys: next })}
          />
          <Field label="空键处理">
            <Select
              value={String(draft.nullKey ?? 'isolate')}
              disabled={disabled}
              options={[
                { label: '隔离', value: 'isolate' },
                { label: '分别保留', value: 'keep' },
              ]}
              onChange={(v) => set({ nullKey: v })}
            />
          </Field>
          {node.type === 'merge' ? (
            <>
              <Field label="来源标记字段">
                <Select
                  value={String(draft.sourceField ?? '')}
                  disabled={disabled}
                  options={toOptions(fields)}
                  onChange={(v) => set({ sourceField: v })}
                />
              </Field>
              <MultiFields
                label="缺值时允许回退的字段"
                value={(draft.fallback as string[]) ?? []}
                options={fields}
                disabled={disabled}
                onChange={(next) => set({ fallback: next })}
              />
            </>
          ) : null}
        </>
      )

    case 'sort': {
      return (
        <RepeatRows
          rows={(draft.sort as Array<Record<string, unknown>>) ?? []}
          disabled={disabled}
          onChange={(next) => set({ sort: next })}
          addLabel="添加排序字段"
          emptyText="尚未设置排序字段"
          render={(row, update, index) => (
            <>
              <Field label={`第 ${index + 1} 排序字段`}>
                <Select
                  value={String(row.field ?? '')}
                  disabled={disabled}
                  options={toOptions(fields)}
                  onChange={(v) => update({ field: v })}
                />
              </Field>
              <Field label="方向">
                <Select
                  value={String(row.dir ?? 'asc')}
                  disabled={disabled}
                  options={[
                    { label: '升序（小→大）', value: 'asc' },
                    { label: '降序（大→小）', value: 'desc' },
                  ]}
                  onChange={(v) => update({ dir: v })}
                />
              </Field>
              <Field label="空值位置">
                <Select
                  value={String(row.nulls ?? 'last')}
                  disabled={disabled}
                  options={[
                    { label: '末尾', value: 'last' },
                    { label: '开头', value: 'first' },
                  ]}
                  onChange={(v) => update({ nulls: v })}
                />
              </Field>
            </>
          )}
        />
      )
    }

    case 'aggregate': {
      return (
        <>
          <MultiFields
            label="分组字段"
            value={(draft.group as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ group: next })}
          />
          <RepeatRows
            rows={(draft.measures as Array<Record<string, unknown>>) ?? []}
            disabled={disabled}
            onChange={(next) => set({ measures: next })}
            addLabel="添加度量"
            emptyText="尚未添加度量"
            render={(row, update) => (
              <>
                <Field label="度量字段">
                  <Select
                    value={String(row.field ?? '')}
                    disabled={disabled}
                    options={toOptions(fields)}
                    onChange={(v) => update({ field: v })}
                  />
                </Field>
                <Field label="聚合方式">
                  <Select
                    value={String(row.aggregation ?? 'SUM')}
                    disabled={disabled}
                    options={[
                      { label: '求和', value: 'SUM' },
                      { label: '平均', value: 'AVG' },
                      { label: '计数', value: 'COUNT' },
                      { label: '去重计数', value: 'COUNT_DISTINCT' },
                      { label: '最大', value: 'MAX' },
                      { label: '最小', value: 'MIN' },
                    ]}
                    onChange={(v) => update({ aggregation: v })}
                  />
                </Field>
                <Field label="输出列名">
                  <Input
                    value={String(row.output ?? '')}
                    disabled={disabled}
                    onChange={(v) => update({ output: v })}
                  />
                </Field>
              </>
            )}
          />
        </>
      )
    }

    case 'null':
      return (
        <>
          <div className="dp-field">
            <span className="dp-field-label">空串处理</span>
            <Switch
              label=""
              checked={Boolean(draft.emptyString)}
              disabled={disabled}
              onChange={(next) => set({ emptyString: next })}
            />
            <span className="dp-field-hint">同时处理空字符串（不包含空白串、0、false）</span>
          </div>
          <MultiFields
            label="空值字段（同类型）"
            value={(draft.fields as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ fields: next })}
          />
          <Field label="替代值">
            <Input value={String(draft.value ?? '')} disabled={disabled} onChange={(v) => set({ value: v })} />
          </Field>
        </>
      )

    case 'concat':
      return (
        <>
          <MultiFields
            label="合并列"
            value={(draft.fields as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ fields: next })}
          />
          <Field label="输出列">
            <Input value={String(draft.output ?? '')} disabled={disabled} onChange={(v) => set({ output: v })} />
          </Field>
          <Field label="分隔符">
            <Input
              value={String(draft.separator ?? '-')}
              disabled={disabled}
              onChange={(v) => set({ separator: v })}
            />
          </Field>
          <Field label="空值策略">
            <Select
              value={String(draft.nullMode ?? 'skip')}
              disabled={disabled}
              options={[
                { label: '跳过空列', value: 'skip' },
                { label: '空列按空串', value: 'empty' },
                { label: '使用占位符', value: 'placeholder' },
                { label: '任一为空则结果为空', value: 'propagate' },
              ]}
              onChange={(v) => set({ nullMode: v })}
            />
          </Field>
        </>
      )

    case 'quality': {
      return (
        <>
          <Field label="错误级规则不通过时">
            <Select
              value={String(draft.failure ?? 'isolate')}
              disabled={disabled}
              options={[
                { label: '隔离坏行，好行继续', value: 'isolate' },
                { label: '阻断本批', value: 'block' },
              ]}
              onChange={(v) => set({ failure: v })}
            />
          </Field>
          <RepeatRows
            rows={(draft.rules as Array<Record<string, unknown>>) ?? []}
            disabled={disabled}
            onChange={(next) => set({ rules: next })}
            addLabel="添加规则"
            emptyText="尚未添加校验规则"
            render={(row, update) => (
              <>
                <Field label="字段">
                  <Select
                    value={String(row.field ?? '')}
                    disabled={disabled}
                    options={toOptions(fields)}
                    onChange={(v) => update({ field: v })}
                  />
                </Field>
                <Field label="规则">
                  <Select
                    value={String(row.kind ?? 'notNull')}
                    disabled={disabled}
                    options={[
                      { label: '非空', value: 'notNull' },
                      { label: '同企业内唯一', value: 'unique' },
                      { label: '数值范围', value: 'range' },
                      { label: '枚举', value: 'enum' },
                      { label: '比较条件', value: 'condition' },
                    ]}
                    onChange={(v) => update({ kind: v })}
                  />
                </Field>
                <Field label="严重性">
                  <Select
                    value={String(row.severity ?? 'error')}
                    disabled={disabled}
                    options={[
                      { label: '错误（执行失败处置）', value: 'error' },
                      { label: '警告（记录并保留数据）', value: 'warning' },
                    ]}
                    onChange={(v) => update({ severity: v })}
                  />
                </Field>
                {row.kind === 'range' ? (
                  <>
                    <Field label="最小值">
                      <Input
                        type="number"
                        value={String(row.min ?? '')}
                        disabled={disabled}
                        onChange={(v) => update({ min: v })}
                      />
                    </Field>
                    <Field label="最大值">
                      <Input
                        type="number"
                        value={String(row.max ?? '')}
                        disabled={disabled}
                        onChange={(v) => update({ max: v })}
                      />
                    </Field>
                  </>
                ) : null}
                {row.kind === 'enum' ? (
                  <Field label="允许值（逗号分隔）">
                    <Input
                      value={String(row.values ?? '')}
                      disabled={disabled}
                      onChange={(v) => update({ values: v })}
                    />
                  </Field>
                ) : null}
                {row.kind === 'condition' ? (
                  <>
                    <Field label="比较符">
                      <Select
                        value={String(row.op ?? '=')}
                        disabled={disabled}
                        options={COMPARE_OPS.map((op) => ({ label: op, value: op }))}
                        onChange={(v) => update({ op: v })}
                      />
                    </Field>
                    <Field label="比较值">
                      <Input
                        value={String(row.value ?? '')}
                        disabled={disabled}
                        onChange={(v) => update({ value: v })}
                      />
                    </Field>
                  </>
                ) : null}
              </>
            )}
          />
        </>
      )
    }

    case 'union': {
      return (
        <>
          <RepeatRows
            rows={(draft.columns as Array<Record<string, unknown>>) ?? []}
            disabled={disabled}
            onChange={(next) => set({ columns: next })}
            addLabel="添加输出字段"
            emptyText="尚未声明输出字段"
            render={(row, update, index) => (
              <>
                <Field label={`第 ${index + 1} 输出字段名`}>
                  <Input
                    value={String(row.name ?? '')}
                    disabled={disabled}
                    onChange={(v) => update({ name: v })}
                  />
                </Field>
                <Field label="类型">
                  <Select
                    value={String(row.type ?? 'VARCHAR')}
                    disabled={disabled}
                    options={['VARCHAR', 'DECIMAL', 'DATE', 'TIMESTAMP', 'BOOLEAN'].map((t) => ({
                      label: t,
                      value: t,
                    }))}
                    onChange={(v) => update({ type: v })}
                  />
                </Field>
              </>
            )}
          />
          <Field label="输入缺列时">
            <Select
              value={String(draft.missingPolicy ?? 'null')}
              disabled={disabled}
              options={[
                { label: '补 NULL（仅可空字段）', value: 'null' },
                { label: '拒绝本批次', value: 'reject' },
              ]}
              onChange={(v) => set({ missingPolicy: v })}
            />
          </Field>
          <div className="dp-field">
            <span className="dp-field-label">保留来源</span>
            <Switch
              label=""
              checked={Boolean(draft.tag)}
              disabled={disabled}
              onChange={(next) => set({ tag: next })}
            />
            <span className="dp-field-hint">保留来源标记（归并时按来源名称选择）</span>
          </div>
        </>
      )
    }

    case 'join':
      return (
        <>
          <Field label="连接方式">
            <Select
              value={String(draft.how ?? 'left')}
              disabled={disabled}
              options={[
                { label: '左连接', value: 'left' },
                { label: '内连接', value: 'inner' },
                { label: '右连接', value: 'right' },
              ]}
              onChange={(v) => set({ how: v })}
            />
          </Field>
          <MultiFields
            label="关联键（左表字段）"
            value={(draft.keyPairs as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ keyPairs: next })}
          />
        </>
      )

    case 'output': {
      const group = catalog.groups.find((g) => g.id === String(draft.datasetId ?? ''))
      return (
        <>
          <Field label="归属数据集">
            <Select
              value={String(draft.datasetId ?? '')}
              disabled={disabled}
              placeholder="请选择"
              options={catalog.groups.map((g) => ({ label: `${g.n}（${g.st}）`, value: g.id }))}
              onChange={(v) => set({ datasetId: v })}
            />
          </Field>
          <Field label="成员表名">
            <Input value={String(draft.table ?? '')} disabled={disabled} onChange={(v) => set({ table: v })} />
          </Field>
          <MultiFields
            label="稳定业务键"
            value={(draft.keyFields as string[]) ?? []}
            options={fields}
            disabled={disabled}
            onChange={(next) => set({ keyFields: next })}
          />
          <Field label="写入方式">
            <Select
              value={String(draft.write ?? 'replace')}
              disabled={disabled}
              options={[
                { label: '完整批次暂存后替换', value: 'replace' },
                { label: '按业务键更新', value: 'upsert' },
                { label: '按业务键与修订追加历史', value: 'append' },
              ]}
              onChange={(v) => set({ write: v })}
            />
          </Field>
          {group ? <div className="dp-muted">目标分类：{group.layer} · 当前状态 {group.st}</div> : null}
        </>
      )
    }

    default:
      return <div className="dp-muted">该节点类型暂无配置项</div>
  }
}
