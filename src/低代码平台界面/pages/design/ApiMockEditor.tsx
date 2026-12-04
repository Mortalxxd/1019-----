import {
  Button,
  Checkbox,
  Input,
  Select,
  Textarea,
} from '../../../components/ds'
import type { StudioPage, StudioField } from '../../pageDesignData'
import {
  MOCK_BEHAVIORS,
  MOCK_OUTCOMES,
  type ApiRecord,
  type MockBehavior,
  type MockCondition,
  type MockOutputMap,
  type MockUpdate,
} from '../../apiManageData'
import { SETTINGS_ROLES } from '../../portalSettingsData'

const RECORD_SCOPE_OPERATORS: { label: string; value: MockCondition['operator'] }[] = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'neq' },
  { label: '为空', value: 'empty' },
  { label: '不为空', value: 'notEmpty' },
]

/**
 * 模拟接口：对应原型 `资源/mock-services.js` 的 `window.ApiMockEditor`。
 * 只操作当前企业环境的本地记录，不发送真实网络请求；页面记录仍按调用者的数据权限校验。
 */
export default function ApiMockEditor({
  api,
  pages,
  onChange,
}: {
  api: ApiRecord
  pages: StudioPage[]
  onChange: (next: ApiRecord) => void
}) {
  const mock = api.mock
  const candidates = pages.filter((page) => page.type === 'form' || page.type === 'workflow')
  const target = candidates.find((page) => page.id === mock.targetPageId)
  const targetFields = (target?.fields ?? []).filter(
    (field) => field.type !== 'button' && field.type !== 'title' && !field.type.startsWith('visual'),
  )
  const inputs = api.inputFields
  const outputs = api.outputFields

  const patch = (next: Partial<typeof mock>) => onChange({ ...api, mock: { ...mock, ...next } })

  const addCondition = () => {
    const row: MockCondition = { fieldKey: '', operator: 'eq', source: 'literal', sourceKey: '', value: '' }
    patch({ conditions: [...mock.conditions, row] })
  }
  const addUpdate = () => {
    const row: MockUpdate = { targetFieldKey: '', source: 'input', sourceKey: '', value: '' }
    patch({ updates: [...mock.updates, row] })
  }
  const addOutput = () => {
    const row: MockOutputMap = { fieldKey: '', targetKey: '' }
    patch({ outputMap: [...mock.outputMap, row] })
  }

  const errors: string[] = []
  if (mock.enabled) {
    if (mock.behavior !== 'sample' && mock.behavior !== 'script' && !mock.targetPageId) errors.push('需选择目标业务页面')
    if ((mock.behavior === 'read' || mock.behavior === 'update') && !mock.recordIdInput) errors.push('需指定记录编号来自哪个请求参数')
    if (mock.behavior === 'script' && !mock.script.trim()) errors.push('代码服务需填写服务代码')
  }

  return (
    <section className="st-mock">
      <p className="st-hint">
        模拟接口只操作当前企业环境的本地记录，不发送真实网络请求。页面记录仍按调用者的数据权限校验。
      </p>

      <label className="st-check-line">
        <Checkbox label="启用本地模拟" checked={mock.enabled} onChange={(next) => patch({ enabled: next })} />
      </label>

      {mock.enabled && (
        <>
          <label className="st-field">
            <span className="st-field-label">允许调用的应用角色</span>
            <Select
              multiple
              ariaLabel="允许调用的应用角色"
              placeholder="搜索并选择角色"
              options={SETTINGS_ROLES.map((role) => ({ label: role.name, value: role.id }))}
              value={mock.allowedRoles}
              onChange={(next) => patch({ allowedRoles: next })}
            />
          </label>

          <label className="st-field">
            <span className="st-field-label">模拟服务行为</span>
            <Select
              ariaLabel="模拟服务行为"
              options={MOCK_BEHAVIORS.map((item) => ({ label: item.label, value: item.key }))}
              value={mock.behavior}
              onChange={(next) => patch({ behavior: next as MockBehavior })}
            />
          </label>

          <fieldset className="st-api-fieldset">
            <legend>同一业务对象的操作约束</legend>
            <label className="st-check-line">
              <Checkbox
                label="设置结果确认期间的操作互斥"
                checked={mock.operationScope.enabled}
                onChange={(next) => patch({ operationScope: { ...mock.operationScope, enabled: next } })}
              />
            </label>
            {mock.operationScope.enabled && (
              <div className="st-api-grid">
                <label className="st-field">
                  <span className="st-field-label">业务对象页面</span>
                  <Select
                    ariaLabel="业务对象页面"
                    options={[{ label: '请选择', value: '' }, ...candidates.map((page) => ({ label: page.name, value: page.id }))]}
                    value={mock.operationScope.pageId}
                    onChange={(next) =>
                      patch({ operationScope: { ...mock.operationScope, pageId: next } })
                    }
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">对象记录编号来自</span>
                  <Select
                    ariaLabel="对象记录编号来自"
                    options={[
                      { label: '请选择', value: '' },
                      ...inputs.filter((field) => field.type === 'string').map((field) => ({
                        label: field.label || field.key,
                        value: field.key,
                      })),
                    ]}
                    value={mock.operationScope.recordIdInput}
                    onChange={(next) => patch({ operationScope: { ...mock.operationScope, recordIdInput: next } })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">互斥组</span>
                  <Input
                    placeholder="同一组的业务操作使用相同名称"
                    value={mock.operationScope.group}
                    onChange={(next) => patch({ operationScope: { ...mock.operationScope, group: next } })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">本操作的处理方式</span>
                  <Select
                    ariaLabel="本操作的处理方式"
                    options={[
                      { label: '结果确认期间，阻止同组其他操作', value: 'exclusive' },
                      { label: '例外操作，仍可执行（例如添加备注）', value: 'bypass' },
                    ]}
                    value={mock.operationScope.mode}
                    onChange={(next) =>
                      patch({ operationScope: { ...mock.operationScope, mode: next as 'exclusive' } })
                    }
                  />
                </label>
                <p className="st-hint is-full">
                  按当前应用、环境、企业、业务对象与互斥组生效。重开页面、切换人员仍保留；明确成功或失败后解除。
                </p>
              </div>
            )}
          </fieldset>

          {mock.behavior === 'script' && (
            <>
              <label className="st-field">
                <span className="st-field-label">执行身份</span>
                <Select
                  ariaLabel="执行身份"
                  options={[
                    { label: '按调用人的业务权限', value: 'caller' },
                    { label: '登记的业务服务授权', value: 'service' },
                    { label: '仅由流程节点执行', value: 'workflow' },
                  ]}
                  value={mock.execution}
                  onChange={(next) => patch({ execution: next as 'caller' })}
                />
              </label>

              {mock.execution !== 'caller' && (
                <>
                  <p className="st-hint">
                    业务服务仍限制调用角色和记录可见范围，写入只使用这里的授权。流程节点身份只能在流程到达时执行；业务服务身份可由按钮调用，但不能修改在办流程。
                  </p>
                  {mock.serviceGrants.map((grant, index) => (
                    <article className="st-grant" key={`grant-${index}`}>
                      <label className="st-field">
                        <span className="st-field-label">允许写入的页面</span>
                        <Select
                          ariaLabel={`允许写入的页面${index + 1}`}
                          options={[
                            { label: '请选择', value: '' },
                            ...candidates
                              .filter((page) => mock.writePageIds.includes(page.id))
                              .map((page) => ({ label: page.name, value: page.id })),
                          ]}
                          value={grant.pageId}
                          onChange={(next) =>
                            patch({
                              serviceGrants: mock.serviceGrants.map((item, i) =>
                                i === index ? { ...item, pageId: next, fields: [] } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <div className="st-grant-flags">
                        <Checkbox
                          label="允许创建"
                          checked={grant.create}
                          onChange={(next) =>
                            patch({
                              serviceGrants: mock.serviceGrants.map((item, i) =>
                                i === index ? { ...item, create: next } : item,
                              ),
                            })
                          }
                        />
                        <Checkbox
                          label="允许更新"
                          checked={grant.update}
                          onChange={(next) =>
                            patch({
                              serviceGrants: mock.serviceGrants.map((item, i) =>
                                i === index ? { ...item, update: next } : item,
                              ),
                            })
                          }
                        />
                      </div>
                      <label className="st-field">
                        <span className="st-field-label">允许写入的字段</span>
                        <Select
                          multiple
                          ariaLabel={`允许写入的字段${index + 1}`}
                          placeholder="搜索并选择字段"
                          options={fieldOptions(pages.find((page) => page.id === grant.pageId))}
                          value={grant.fields}
                          onChange={(next) =>
                            patch({
                              serviceGrants: mock.serviceGrants.map((item, i) =>
                                i === index ? { ...item, fields: next } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <Button
                        variant="text"
                        size="small"
                        tone="danger"
                        onClick={() => patch({ serviceGrants: mock.serviceGrants.filter((_, i) => i !== index) })}
                      >
                        删除授权
                      </Button>
                    </article>
                  ))}
                  <Button
                    variant="tertiary"
                    size="small"
                    onClick={() =>
                      patch({
                        serviceGrants: [...mock.serviceGrants, { pageId: '', create: false, update: false, fields: [] }],
                      })
                    }
                  >
                    添加服务写入授权
                  </Button>

                  <h4 className="st-sub-title">服务后台读取授权</h4>
                  <p className="st-hint">仅服务代码读取，不授予调用人页面查看权；服务返回内容由 API 合同明确限制。</p>
                  {mock.serviceReadGrants.map((grant, index) => (
                    <article className="st-grant" key={`read-grant-${index}`}>
                      <label className="st-field">
                        <span className="st-field-label">读取页面</span>
                        <Select
                          ariaLabel={`读取页面${index + 1}`}
                          options={[
                            { label: '请选择', value: '' },
                            ...candidates
                              .filter((page) => mock.readPageIds.includes(page.id))
                              .map((page) => ({ label: page.name, value: page.id })),
                          ]}
                          value={grant.pageId}
                          onChange={(next) =>
                            patch({
                              serviceReadGrants: mock.serviceReadGrants.map((item, i) =>
                                i === index ? { ...item, pageId: next, fields: [] } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <label className="st-field">
                        <span className="st-field-label">记录范围</span>
                        <Select
                          ariaLabel={`记录范围${index + 1}`}
                          options={[
                            { label: '仅调用人创建的记录', value: 'own' },
                            { label: '当前企业环境的记录', value: 'company' },
                          ]}
                          value={grant.scope}
                          onChange={(next) =>
                            patch({
                              serviceReadGrants: mock.serviceReadGrants.map((item, i) =>
                                i === index ? { ...item, scope: next as 'own' } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <label className="st-field">
                        <span className="st-field-label">可读取字段</span>
                        <Select
                          multiple
                          ariaLabel={`可读取字段${index + 1}`}
                          placeholder="搜索并选择字段"
                          options={fieldOptions(pages.find((page) => page.id === grant.pageId))}
                          value={grant.fields}
                          onChange={(next) =>
                            patch({
                              serviceReadGrants: mock.serviceReadGrants.map((item, i) =>
                                i === index ? { ...item, fields: next } : item,
                              ),
                            })
                          }
                        />
                      </label>
                      <Button
                        variant="text"
                        size="small"
                        tone="danger"
                        onClick={() =>
                          patch({ serviceReadGrants: mock.serviceReadGrants.filter((_, i) => i !== index) })
                        }
                      >
                        删除读取授权
                      </Button>
                    </article>
                  ))}
                  <Button
                    variant="tertiary"
                    size="small"
                    onClick={() =>
                      patch({
                        serviceReadGrants: [...mock.serviceReadGrants, { pageId: '', scope: 'own', fields: [] }],
                      })
                    }
                  >
                    添加后台读取授权
                  </Button>
                </>
              )}

              <label className="st-field">
                <span className="st-field-label">允许读取的页面</span>
                <Select
                  multiple
                  ariaLabel="允许读取的页面"
                  placeholder="搜索并选择页面"
                  options={candidates.map((page) => ({ label: page.name, value: page.id }))}
                  value={mock.readPageIds}
                  onChange={(next) => patch({ readPageIds: next })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">允许写入的页面</span>
                <Select
                  multiple
                  ariaLabel="允许写入的页面"
                  placeholder="搜索并选择页面"
                  options={candidates.map((page) => ({ label: page.name, value: page.id }))}
                  value={mock.writePageIds}
                  onChange={(next) => patch({ writePageIds: next })}
                />
              </label>

              <label className="st-field">
                <span className="st-field-label">可授权的文件响应路径</span>
                {mock.filePaths.map((path, index) => (
                  <div className="st-api-step" key={`file-${index}`}>
                    <Input
                      placeholder="例如 chapters.*.file"
                      ariaLabel={`文件响应路径${index + 1}`}
                      value={path}
                      onChange={(next) =>
                        patch({ filePaths: mock.filePaths.map((item, i) => (i === index ? next : item)) })
                      }
                    />
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => patch({ filePaths: mock.filePaths.filter((_, i) => i !== index) })}
                    >
                      移除文件路径
                    </Button>
                  </div>
                ))}
                <Button variant="tertiary" size="small" onClick={() => patch({ filePaths: [...mock.filePaths, ''] })}>
                  添加文件路径
                </Button>
              </label>

              <label className="st-field">
                <span className="st-field-label">服务代码</span>
                <Textarea
                  rows={18}
                  ariaLabel="服务代码"
                  value={mock.script}
                  onChange={(next) => patch({ script: next })}
                />
              </label>
            </>
          )}

          {(mock.behavior === 'read' || mock.behavior === 'update') && (
            <>
              <label className="st-field">
                <span className="st-field-label">目标业务页面</span>
                <Select
                  ariaLabel="目标业务页面"
                  options={[
                    { label: '请选择', value: '' },
                    ...candidates.map((page) => ({ label: page.name, value: page.id })),
                  ]}
                  value={mock.targetPageId}
                  onChange={(next) =>
                    patch({ targetPageId: next, conditions: [], updates: [], outputMap: [] })
                  }
                />
              </label>
              <div className="st-api-grid">
                <label className="st-field">
                  <span className="st-field-label">记录编号来自请求参数</span>
                  <Select
                    ariaLabel="记录编号来自请求参数"
                    options={[
                      { label: '请选择', value: '' },
                      ...inputs
                        .filter((field) => field.type === 'string')
                        .map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
                    ]}
                    value={mock.recordIdInput}
                    onChange={(next) => patch({ recordIdInput: next })}
                  />
                </label>
                {mock.behavior === 'update' && (
                  <label className="st-field">
                    <span className="st-field-label">预期修订来自请求参数</span>
                    <Select
                      ariaLabel="预期修订来自请求参数"
                      options={[
                        { label: '不使用请求修订号', value: '' },
                        ...inputs
                          .filter((field) => field.type === 'integer')
                          .map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
                      ]}
                      value={mock.revisionInput}
                      onChange={(next) => patch({ revisionInput: next })}
                    />
                  </label>
                )}
              </div>

              <h4 className="st-sub-title">操作前必须同时满足</h4>
              {mock.conditions.map((row, index) => (
                <article className="st-map-row" key={`cond-${index}`}>
                  <Select
                    ariaLabel="条件字段"
                    options={[
                      { label: '选择字段', value: '' },
                      ...targetFields.map((field) => ({ label: field.label, value: field.key })),
                    ]}
                    value={row.fieldKey}
                    onChange={(next) =>
                      patch({
                        conditions: mock.conditions.map((item, i) =>
                          i === index ? { ...item, fieldKey: next, value: '' } : item,
                        ),
                      })
                    }
                  />
                  <Select
                    ariaLabel="条件运算符"
                    options={RECORD_SCOPE_OPERATORS}
                    value={row.operator}
                    onChange={(next) =>
                      patch({
                        conditions: mock.conditions.map((item, i) =>
                          i === index ? { ...item, operator: next as MockCondition['operator'] } : item,
                        ),
                      })
                    }
                  />
                  {(row.operator === 'eq' || row.operator === 'neq') && (
                    <>
                      <Select
                        ariaLabel="条件比较值来源"
                        options={[
                          { label: '固定值', value: 'literal' },
                          { label: '请求参数', value: 'input' },
                        ]}
                        value={row.source}
                        onChange={(next) =>
                          patch({
                            conditions: mock.conditions.map((item, i) =>
                              i === index ? { ...item, source: next as 'literal', sourceKey: '' } : item,
                            ),
                          })
                        }
                      />
                      {row.source === 'input' ? (
                        <Select
                          ariaLabel="条件请求参数"
                          options={[
                            { label: '选择请求参数', value: '' },
                            ...inputs.map((field) => ({
                              label: `${field.label || field.key} · ${field.key}`,
                              value: field.key,
                            })),
                          ]}
                          value={row.sourceKey}
                          onChange={(next) =>
                            patch({
                              conditions: mock.conditions.map((item, i) =>
                                i === index ? { ...item, sourceKey: next } : item,
                              ),
                            })
                          }
                        />
                      ) : (
                        <Input
                          ariaLabel="条件比较值"
                          placeholder="比较值"
                          value={row.value}
                          onChange={(next) =>
                            patch({
                              conditions: mock.conditions.map((item, i) =>
                                i === index ? { ...item, value: next } : item,
                              ),
                            })
                          }
                        />
                      )}
                    </>
                  )}
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => patch({ conditions: mock.conditions.filter((_, i) => i !== index) })}
                  >
                    移除
                  </Button>
                </article>
              ))}
              <Button variant="tertiary" size="small" onClick={addCondition}>
                添加前置条件
              </Button>

              {mock.behavior === 'update' && (
                <>
                  <h4 className="st-sub-title">更新字段</h4>
                  {mock.updates.map((row, index) => (
                    <article className="st-map-row" key={`upd-${index}`}>
                      <Select
                        ariaLabel="更新字段"
                        options={[
                          { label: '选择字段', value: '' },
                          ...targetFields.map((field) => ({ label: field.label, value: field.key })),
                        ]}
                        value={row.targetFieldKey}
                        onChange={(next) =>
                          patch({
                            updates: mock.updates.map((item, i) =>
                              i === index ? { ...item, targetFieldKey: next, value: '' } : item,
                            ),
                          })
                        }
                      />
                      <Select
                        ariaLabel="更新值来源"
                        options={[
                          { label: '请求参数', value: 'input' },
                          { label: '固定值', value: 'literal' },
                          { label: '响应样例字段', value: 'response' },
                        ]}
                        value={row.source}
                        onChange={(next) =>
                          patch({
                            updates: mock.updates.map((item, i) =>
                              i === index ? { ...item, source: next as 'input', sourceKey: '' } : item,
                            ),
                          })
                        }
                      />
                      {row.source === 'literal' ? (
                        <Input
                          ariaLabel="更新固定值"
                          placeholder="固定值"
                          value={row.value}
                          onChange={(next) =>
                            patch({
                              updates: mock.updates.map((item, i) =>
                                i === index ? { ...item, value: next } : item,
                              ),
                            })
                          }
                        />
                      ) : (
                        <Select
                          ariaLabel="来源参数"
                          options={[
                            { label: '选择参数', value: '' },
                            ...(row.source === 'input' ? inputs : outputs).map((field) => ({
                              label: `${field.label || field.key} · ${field.key}`,
                              value: field.key,
                            })),
                          ]}
                          value={row.sourceKey}
                          onChange={(next) =>
                            patch({
                              updates: mock.updates.map((item, i) =>
                                i === index ? { ...item, sourceKey: next } : item,
                              ),
                            })
                          }
                        />
                      )}
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => patch({ updates: mock.updates.filter((_, i) => i !== index) })}
                      >
                        移除
                      </Button>
                    </article>
                  ))}
                  <Button variant="tertiary" size="small" onClick={addUpdate}>
                    添加更新字段
                  </Button>
                </>
              )}

              <h4 className="st-sub-title">记录字段返回到响应</h4>
              {mock.outputMap.map((row, index) => (
                <article className="st-map-row" key={`out-${index}`}>
                  <Select
                    ariaLabel="记录来源字段"
                    options={[
                      { label: '选择记录字段', value: '' },
                      { label: '记录编号', value: '$id' },
                      { label: '记录修订号', value: '$revision' },
                      ...targetFields.map((field) => ({ label: field.label, value: field.key })),
                    ]}
                    value={row.fieldKey}
                    onChange={(next) =>
                      patch({
                        outputMap: mock.outputMap.map((item, i) => (i === index ? { ...item, fieldKey: next } : item)),
                      })
                    }
                  />
                  <span className="st-muted">→</span>
                  <Select
                    ariaLabel="响应目标参数"
                    options={[
                      { label: '选择响应参数', value: '' },
                      ...outputs.map((field) => ({
                        label: `${field.label || field.key} · ${field.key}`,
                        value: field.key,
                      })),
                    ]}
                    value={row.targetKey}
                    onChange={(next) =>
                      patch({
                        outputMap: mock.outputMap.map((item, i) => (i === index ? { ...item, targetKey: next } : item)),
                      })
                    }
                  />
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => patch({ outputMap: mock.outputMap.filter((_, i) => i !== index) })}
                  >
                    移除
                  </Button>
                </article>
              ))}
              <Button variant="tertiary" size="small" onClick={addOutput}>
                添加响应映射
              </Button>
            </>
          )}

          <div className="st-api-grid">
            <label className="st-field">
              <span className="st-field-label">返回方式</span>
              <Select
                ariaLabel="返回方式"
                options={MOCK_OUTCOMES.map((item) => ({ label: item.label, value: item.key }))}
                value={mock.outcome}
                onChange={(next) => patch({ outcome: next as typeof mock.outcome })}
              />
            </label>
            <label className="st-field">
              <span className="st-field-label">响应延时（毫秒）</span>
              <Input
                type="number"
                min={0}
                max={10000}
                value={String(mock.delayMs)}
                onChange={(next) => patch({ delayMs: Number(next) })}
              />
            </label>
          </div>

          {mock.outcome.includes('failure') && (
            <label className="st-field">
              <span className="st-field-label">失败原因</span>
              <Input value={mock.failureMessage} onChange={(next) => patch({ failureMessage: next })} />
            </label>
          )}

          <label className="st-field">
            <span className="st-field-label">响应样例</span>
            <Textarea rows={6} ariaLabel="响应样例" value={api.output} onChange={(next) => onChange({ ...api, output: next })} />
          </label>

          {errors.length > 0 && <p className="st-error">{errors.join('；')}</p>}
        </>
      )}

      {!mock.enabled && <p className="st-hint">启用本地模拟后，可配置允许角色、模拟行为与响应合同。</p>}
    </section>
  )
}

function fieldOptions(page: StudioPage | undefined) {
  return ((page?.fields ?? []) as StudioField[])
    .filter((field) => field.type !== 'button' && field.type !== 'title' && !field.type.startsWith('visual'))
    .map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))
}
