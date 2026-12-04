<script setup lang="ts">
/**
 * 模拟接口：对应原型 `资源/mock-services.js` 的 `window.ApiMockEditor`。
 * 只操作当前企业环境的本地记录，不发送真实网络请求；页面记录仍按调用者的数据权限校验。
 */
import { computed } from 'vue'
import { Button, Checkbox, Input, Select, Textarea } from '@jiaotongbang/ds-vue'
import type { StudioField, StudioPage } from '../data/pageDesignData'
import { MOCK_BEHAVIORS, MOCK_OUTCOMES } from '../data/apiManageData'
import type {
  ApiMock,
  ApiRecord,
  MockBehavior,
  MockCondition,
  MockOutputMap,
  MockUpdate,
  ReadGrant,
  ServiceGrant,
} from '../data/apiManageData'
import { SETTINGS_ROLES } from '../data/portalSettingsData'

const props = defineProps<{ api: ApiRecord; pages: StudioPage[] }>()
const emit = defineEmits<{ 'update:api': [value: ApiRecord] }>()

const recordScopeOperators: { label: string; value: MockCondition['operator'] }[] = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'neq' },
  { label: '为空', value: 'empty' },
  { label: '不为空', value: 'notEmpty' },
]

const mock = computed(() => props.api.mock)
const candidates = computed(() => props.pages.filter((page) => page.type === 'form' || page.type === 'workflow'))
const target = computed(() => candidates.value.find((page) => page.id === mock.value.targetPageId))
const targetFields = computed(() =>
  (target.value?.fields ?? []).filter(
    (field) => field.type !== 'button' && field.type !== 'title' && !field.type.startsWith('visual'),
  ),
)
const inputs = computed(() => props.api.inputFields)
const outputs = computed(() => props.api.outputFields)

function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}

function texts(value: string | string[]) {
  return Array.isArray(value) ? [...value] : [value]
}

function patch(next: Partial<ApiMock>) {
  emit('update:api', { ...props.api, mock: { ...props.api.mock, ...next } })
}

function patchScope(next: Partial<ApiMock['operationScope']>) {
  patch({ operationScope: { ...props.api.mock.operationScope, ...next } })
}

function setGrant(index: number, next: Partial<ServiceGrant>) {
  patch({
    serviceGrants: props.api.mock.serviceGrants.map((item, i) => (i === index ? { ...item, ...next } : item)),
  })
}

function setReadGrant(index: number, next: Partial<ReadGrant>) {
  patch({
    serviceReadGrants: props.api.mock.serviceReadGrants.map((item, i) => (i === index ? { ...item, ...next } : item)),
  })
}

function setCondition(index: number, next: Partial<MockCondition>) {
  patch({ conditions: props.api.mock.conditions.map((item, i) => (i === index ? { ...item, ...next } : item)) })
}

function setUpdate(index: number, next: Partial<MockUpdate>) {
  patch({ updates: props.api.mock.updates.map((item, i) => (i === index ? { ...item, ...next } : item)) })
}

function setOutputMap(index: number, next: Partial<MockOutputMap>) {
  patch({ outputMap: props.api.mock.outputMap.map((item, i) => (i === index ? { ...item, ...next } : item)) })
}

function addCondition() {
  patch({
    conditions: [...props.api.mock.conditions, { fieldKey: '', operator: 'eq', source: 'literal', sourceKey: '', value: '' }],
  })
}

function addUpdate() {
  patch({ updates: [...props.api.mock.updates, { targetFieldKey: '', source: 'input', sourceKey: '', value: '' }] })
}

function addOutput() {
  patch({ outputMap: [...props.api.mock.outputMap, { fieldKey: '', targetKey: '' }] })
}

function fieldOptions(page: StudioPage | undefined) {
  return ((page?.fields ?? []) as StudioField[])
    .filter((field) => field.type !== 'button' && field.type !== 'title' && !field.type.startsWith('visual'))
    .map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))
}

const errors = computed(() => {
  const list: string[] = []
  const current = mock.value
  if (!current.enabled) return list
  if (current.behavior !== 'sample' && current.behavior !== 'script' && !current.targetPageId) list.push('需选择目标业务页面')
  if ((current.behavior === 'read' || current.behavior === 'update') && !current.recordIdInput)
    list.push('需指定记录编号来自哪个请求参数')
  if (current.behavior === 'script' && !current.script.trim()) list.push('代码服务需填写服务代码')
  return list
})
</script>

<template>
  <section class="ct-mock">
    <p class="ct-hint">模拟接口只操作当前企业环境的本地记录，不发送真实网络请求。页面记录仍按调用者的数据权限校验。</p>

    <label class="ct-check-line">
      <Checkbox
        label="启用本地模拟"
        :model-value="mock.enabled"
        @update:model-value="(next: boolean) => patch({ enabled: next })"
      />
    </label>

    <template v-if="mock.enabled">
      <label class="ct-field">
        <span class="ct-field-label">允许调用的应用角色</span>
        <Select
          multiple
          aria-label="允许调用的应用角色"
          placeholder="搜索并选择角色"
          :options="SETTINGS_ROLES.map((role) => ({ label: role.name, value: role.id }))"
          :model-value="mock.allowedRoles"
          @update:model-value="(next) => patch({ allowedRoles: texts(next) })"
        />
      </label>

      <label class="ct-field">
        <span class="ct-field-label">模拟服务行为</span>
        <Select
          aria-label="模拟服务行为"
          :options="MOCK_BEHAVIORS.map((item) => ({ label: item.label, value: item.key }))"
          :model-value="mock.behavior"
          @update:model-value="(next) => patch({ behavior: text(next) as MockBehavior })"
        />
      </label>

      <fieldset class="ct-api-fieldset">
        <legend>同一业务对象的操作约束</legend>
        <label class="ct-check-line">
          <Checkbox
            label="设置结果确认期间的操作互斥"
            :model-value="mock.operationScope.enabled"
            @update:model-value="(next: boolean) => patchScope({ enabled: next })"
          />
        </label>
        <div v-if="mock.operationScope.enabled" class="ct-api-grid">
          <label class="ct-field">
            <span class="ct-field-label">业务对象页面</span>
            <Select
              aria-label="业务对象页面"
              :options="[
                { label: '请选择', value: '' },
                ...candidates.map((page) => ({ label: page.name, value: page.id })),
              ]"
              :model-value="mock.operationScope.pageId"
              @update:model-value="(next) => patchScope({ pageId: text(next) })"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">对象记录编号来自</span>
            <Select
              aria-label="对象记录编号来自"
              :options="[
                { label: '请选择', value: '' },
                ...inputs
                  .filter((field) => field.type === 'string')
                  .map((field) => ({ label: field.label || field.key, value: field.key })),
              ]"
              :model-value="mock.operationScope.recordIdInput"
              @update:model-value="(next) => patchScope({ recordIdInput: text(next) })"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">互斥组</span>
            <Input
              placeholder="同一组的业务操作使用相同名称"
              :model-value="mock.operationScope.group"
              @update:model-value="(next: string) => patchScope({ group: next })"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">本操作的处理方式</span>
            <Select
              aria-label="本操作的处理方式"
              :options="[
                { label: '结果确认期间，阻止同组其他操作', value: 'exclusive' },
                { label: '例外操作，仍可执行（例如添加备注）', value: 'bypass' },
              ]"
              :model-value="mock.operationScope.mode"
              @update:model-value="(next) => patchScope({ mode: text(next) as 'exclusive' })"
            />
          </label>
          <p class="ct-hint is-full">按当前应用、环境、企业、业务对象与互斥组生效。重开页面、切换人员仍保留；明确成功或失败后解除。</p>
        </div>
      </fieldset>

      <template v-if="mock.behavior === 'script'">
        <label class="ct-field">
          <span class="ct-field-label">执行身份</span>
          <Select
            aria-label="执行身份"
            :options="[
              { label: '按调用人的业务权限', value: 'caller' },
              { label: '登记的业务服务授权', value: 'service' },
              { label: '仅由流程节点执行', value: 'workflow' },
            ]"
            :model-value="mock.execution"
            @update:model-value="(next) => patch({ execution: text(next) as 'caller' })"
          />
        </label>

        <template v-if="mock.execution !== 'caller'">
          <p class="ct-hint">
            业务服务仍限制调用角色和记录可见范围，写入只使用这里的授权。流程节点身份只能在流程到达时执行；业务服务身份可由按钮调用，但不能修改在办流程。
          </p>
          <article v-for="(grant, index) in mock.serviceGrants" :key="`grant-${index}`" class="ct-grant">
            <label class="ct-field">
              <span class="ct-field-label">允许写入的页面</span>
              <Select
                :aria-label="`允许写入的页面${index + 1}`"
                :options="[
                  { label: '请选择', value: '' },
                  ...candidates
                    .filter((page) => mock.writePageIds.includes(page.id))
                    .map((page) => ({ label: page.name, value: page.id })),
                ]"
                :model-value="grant.pageId"
                @update:model-value="(next) => setGrant(index, { pageId: text(next), fields: [] })"
              />
            </label>
            <div class="ct-grant-flags">
              <Checkbox
                label="允许创建"
                :model-value="grant.create"
                @update:model-value="(next: boolean) => setGrant(index, { create: next })"
              />
              <Checkbox
                label="允许更新"
                :model-value="grant.update"
                @update:model-value="(next: boolean) => setGrant(index, { update: next })"
              />
            </div>
            <label class="ct-field">
              <span class="ct-field-label">允许写入的字段</span>
              <Select
                multiple
                :aria-label="`允许写入的字段${index + 1}`"
                placeholder="搜索并选择字段"
                :options="fieldOptions(pages.find((page) => page.id === grant.pageId))"
                :model-value="grant.fields"
                @update:model-value="(next) => setGrant(index, { fields: texts(next) })"
              />
            </label>
            <Button
              variant="text"
              size="small"
              tone="danger"
              @click="patch({ serviceGrants: mock.serviceGrants.filter((_, i) => i !== index) })"
            >
              删除授权
            </Button>
          </article>
          <Button
            variant="tertiary"
            size="small"
            @click="patch({ serviceGrants: [...mock.serviceGrants, { pageId: '', create: false, update: false, fields: [] }] })"
          >
            添加服务写入授权
          </Button>

          <h4 class="ct-sub-title">服务后台读取授权</h4>
          <p class="ct-hint">仅服务代码读取，不授予调用人页面查看权；服务返回内容由 API 合同明确限制。</p>
          <article v-for="(grant, index) in mock.serviceReadGrants" :key="`read-grant-${index}`" class="ct-grant">
            <label class="ct-field">
              <span class="ct-field-label">读取页面</span>
              <Select
                :aria-label="`读取页面${index + 1}`"
                :options="[
                  { label: '请选择', value: '' },
                  ...candidates
                    .filter((page) => mock.readPageIds.includes(page.id))
                    .map((page) => ({ label: page.name, value: page.id })),
                ]"
                :model-value="grant.pageId"
                @update:model-value="(next) => setReadGrant(index, { pageId: text(next), fields: [] })"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">记录范围</span>
              <Select
                :aria-label="`记录范围${index + 1}`"
                :options="[
                  { label: '仅调用人创建的记录', value: 'own' },
                  { label: '当前企业环境的记录', value: 'company' },
                ]"
                :model-value="grant.scope"
                @update:model-value="(next) => setReadGrant(index, { scope: text(next) as 'own' })"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">可读取字段</span>
              <Select
                multiple
                :aria-label="`可读取字段${index + 1}`"
                placeholder="搜索并选择字段"
                :options="fieldOptions(pages.find((page) => page.id === grant.pageId))"
                :model-value="grant.fields"
                @update:model-value="(next) => setReadGrant(index, { fields: texts(next) })"
              />
            </label>
            <Button
              variant="text"
              size="small"
              tone="danger"
              @click="patch({ serviceReadGrants: mock.serviceReadGrants.filter((_, i) => i !== index) })"
            >
              删除读取授权
            </Button>
          </article>
          <Button
            variant="tertiary"
            size="small"
            @click="patch({ serviceReadGrants: [...mock.serviceReadGrants, { pageId: '', scope: 'own', fields: [] }] })"
          >
            添加后台读取授权
          </Button>
        </template>

        <label class="ct-field">
          <span class="ct-field-label">允许读取的页面</span>
          <Select
            multiple
            aria-label="允许读取的页面"
            placeholder="搜索并选择页面"
            :options="candidates.map((page) => ({ label: page.name, value: page.id }))"
            :model-value="mock.readPageIds"
            @update:model-value="(next) => patch({ readPageIds: texts(next) })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">允许写入的页面</span>
          <Select
            multiple
            aria-label="允许写入的页面"
            placeholder="搜索并选择页面"
            :options="candidates.map((page) => ({ label: page.name, value: page.id }))"
            :model-value="mock.writePageIds"
            @update:model-value="(next) => patch({ writePageIds: texts(next) })"
          />
        </label>

        <label class="ct-field">
          <span class="ct-field-label">可授权的文件响应路径</span>
          <div v-for="(path, index) in mock.filePaths" :key="`file-${index}`" class="ct-api-step">
            <Input
              placeholder="例如 chapters.*.file"
              :aria-label="`文件响应路径${index + 1}`"
              :model-value="path"
              @update:model-value="(next: string) => patch({ filePaths: mock.filePaths.map((item, i) => (i === index ? next : item)) })"
            />
            <Button variant="text" size="small" @click="patch({ filePaths: mock.filePaths.filter((_, i) => i !== index) })">
              移除文件路径
            </Button>
          </div>
          <Button variant="tertiary" size="small" @click="patch({ filePaths: [...mock.filePaths, ''] })">
            添加文件路径
          </Button>
        </label>

        <label class="ct-field">
          <span class="ct-field-label">服务代码</span>
          <Textarea
            :rows="18"
            aria-label="服务代码"
            :model-value="mock.script"
            @update:model-value="(next: string) => patch({ script: next })"
          />
        </label>
      </template>

      <template v-if="mock.behavior === 'read' || mock.behavior === 'update'">
        <label class="ct-field">
          <span class="ct-field-label">目标业务页面</span>
          <Select
            aria-label="目标业务页面"
            :options="[
              { label: '请选择', value: '' },
              ...candidates.map((page) => ({ label: page.name, value: page.id })),
            ]"
            :model-value="mock.targetPageId"
            @update:model-value="(next) => patch({ targetPageId: text(next), conditions: [], updates: [], outputMap: [] })"
          />
        </label>
        <div class="ct-api-grid">
          <label class="ct-field">
            <span class="ct-field-label">记录编号来自请求参数</span>
            <Select
              aria-label="记录编号来自请求参数"
              :options="[
                { label: '请选择', value: '' },
                ...inputs
                  .filter((field) => field.type === 'string')
                  .map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
              ]"
              :model-value="mock.recordIdInput"
              @update:model-value="(next) => patch({ recordIdInput: text(next) })"
            />
          </label>
          <label v-if="mock.behavior === 'update'" class="ct-field">
            <span class="ct-field-label">预期修订来自请求参数</span>
            <Select
              aria-label="预期修订来自请求参数"
              :options="[
                { label: '不使用请求修订号', value: '' },
                ...inputs
                  .filter((field) => field.type === 'integer')
                  .map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
              ]"
              :model-value="mock.revisionInput"
              @update:model-value="(next) => patch({ revisionInput: text(next) })"
            />
          </label>
        </div>

        <h4 class="ct-sub-title">操作前必须同时满足</h4>
        <article v-for="(row, index) in mock.conditions" :key="`cond-${index}`" class="ct-map-row">
          <Select
            aria-label="条件字段"
            :options="[
              { label: '选择字段', value: '' },
              ...targetFields.map((field) => ({ label: field.label, value: field.key })),
            ]"
            :model-value="row.fieldKey"
            @update:model-value="(next) => setCondition(index, { fieldKey: text(next), value: '' })"
          />
          <Select
            aria-label="条件运算符"
            :options="recordScopeOperators"
            :model-value="row.operator"
            @update:model-value="(next) => setCondition(index, { operator: text(next) as MockCondition['operator'] })"
          />
          <template v-if="row.operator === 'eq' || row.operator === 'neq'">
            <Select
              aria-label="条件比较值来源"
              :options="[
                { label: '固定值', value: 'literal' },
                { label: '请求参数', value: 'input' },
              ]"
              :model-value="row.source"
              @update:model-value="(next) => setCondition(index, { source: text(next) as 'literal', sourceKey: '' })"
            />
            <Select
              v-if="row.source === 'input'"
              aria-label="条件请求参数"
              :options="[
                { label: '选择请求参数', value: '' },
                ...inputs.map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
              ]"
              :model-value="row.sourceKey"
              @update:model-value="(next) => setCondition(index, { sourceKey: text(next) })"
            />
            <Input
              v-else
              aria-label="条件比较值"
              placeholder="比较值"
              :model-value="row.value"
              @update:model-value="(next: string) => setCondition(index, { value: next })"
            />
          </template>
          <Button variant="text" size="small" @click="patch({ conditions: mock.conditions.filter((_, i) => i !== index) })">
            移除
          </Button>
        </article>
        <Button variant="tertiary" size="small" @click="addCondition">添加前置条件</Button>

        <template v-if="mock.behavior === 'update'">
          <h4 class="ct-sub-title">更新字段</h4>
          <article v-for="(row, index) in mock.updates" :key="`upd-${index}`" class="ct-map-row">
            <Select
              aria-label="更新字段"
              :options="[
                { label: '选择字段', value: '' },
                ...targetFields.map((field) => ({ label: field.label, value: field.key })),
              ]"
              :model-value="row.targetFieldKey"
              @update:model-value="(next) => setUpdate(index, { targetFieldKey: text(next), value: '' })"
            />
            <Select
              aria-label="更新值来源"
              :options="[
                { label: '请求参数', value: 'input' },
                { label: '固定值', value: 'literal' },
                { label: '响应样例字段', value: 'response' },
              ]"
              :model-value="row.source"
              @update:model-value="(next) => setUpdate(index, { source: text(next) as 'input', sourceKey: '' })"
            />
            <Input
              v-if="row.source === 'literal'"
              aria-label="更新固定值"
              placeholder="固定值"
              :model-value="row.value"
              @update:model-value="(next: string) => setUpdate(index, { value: next })"
            />
            <Select
              v-else
              aria-label="来源参数"
              :options="[
                { label: '选择参数', value: '' },
                ...(row.source === 'input' ? inputs : outputs).map((field) => ({
                  label: `${field.label || field.key} · ${field.key}`,
                  value: field.key,
                })),
              ]"
              :model-value="row.sourceKey"
              @update:model-value="(next) => setUpdate(index, { sourceKey: text(next) })"
            />
            <Button variant="text" size="small" @click="patch({ updates: mock.updates.filter((_, i) => i !== index) })">
              移除
            </Button>
          </article>
          <Button variant="tertiary" size="small" @click="addUpdate">添加更新字段</Button>
        </template>

        <h4 class="ct-sub-title">记录字段返回到响应</h4>
        <article v-for="(row, index) in mock.outputMap" :key="`out-${index}`" class="ct-map-row">
          <Select
            aria-label="记录来源字段"
            :options="[
              { label: '选择记录字段', value: '' },
              { label: '记录编号', value: '$id' },
              { label: '记录修订号', value: '$revision' },
              ...targetFields.map((field) => ({ label: field.label, value: field.key })),
            ]"
            :model-value="row.fieldKey"
            @update:model-value="(next) => setOutputMap(index, { fieldKey: text(next) })"
          />
          <span class="ct-muted">→</span>
          <Select
            aria-label="响应目标参数"
            :options="[
              { label: '选择响应参数', value: '' },
              ...outputs.map((field) => ({ label: `${field.label || field.key} · ${field.key}`, value: field.key })),
            ]"
            :model-value="row.targetKey"
            @update:model-value="(next) => setOutputMap(index, { targetKey: text(next) })"
          />
          <Button variant="text" size="small" @click="patch({ outputMap: mock.outputMap.filter((_, i) => i !== index) })">
            移除
          </Button>
        </article>
        <Button variant="tertiary" size="small" @click="addOutput">添加响应映射</Button>
      </template>

      <div class="ct-api-grid">
        <label class="ct-field">
          <span class="ct-field-label">返回方式</span>
          <Select
            aria-label="返回方式"
            :options="MOCK_OUTCOMES.map((item) => ({ label: item.label, value: item.key }))"
            :model-value="mock.outcome"
            @update:model-value="(next) => patch({ outcome: text(next) as ApiMock['outcome'] })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">响应延时（毫秒）</span>
          <Input
            type="number"
            :min="0"
            :max="10000"
            :model-value="String(mock.delayMs)"
            @update:model-value="(next: string) => patch({ delayMs: Number(next) })"
          />
        </label>
      </div>

      <label v-if="mock.outcome.includes('failure')" class="ct-field">
        <span class="ct-field-label">失败原因</span>
        <Input
          :model-value="mock.failureMessage"
          @update:model-value="(next: string) => patch({ failureMessage: next })"
        />
      </label>

      <label class="ct-field">
        <span class="ct-field-label">响应样例</span>
        <Textarea
          :rows="6"
          aria-label="响应样例"
          :model-value="api.output"
          @update:model-value="(next: string) => emit('update:api', { ...api, output: next })"
        />
      </label>

      <p v-if="errors.length" class="ct-error">{{ errors.join('；') }}</p>
    </template>

    <p v-if="!mock.enabled" class="ct-hint">启用本地模拟后，可配置允许角色、模拟行为与响应合同。</p>
  </section>
</template>

<style scoped>
.ct-mock {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-check-line {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-hint.is-full {
  grid-column: 1 / -1;
}

.ct-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-muted {
  color: var(--color-text-3);
}

.ct-sub-title {
  margin: var(--space-2) 0 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-api-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.ct-api-fieldset {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  margin: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
}

.ct-api-fieldset legend {
  padding: 0 var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-api-step {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
}

.ct-grant {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--color-fill-1);
  border-radius: var(--radius-md);
}

.ct-grant-flags {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.ct-map-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  align-items: center;
  gap: var(--space-2);
}
</style>
