<script setup lang="ts">
/**
 * 定时触发：对应原型 `资源/scheduled-api.js` 的 `window.ApiScheduleEditor`。
 * 三种触发方式（记录到期 / 固定周期 / 按计划周期派发流程）+ 参数来源映射 + 执行记录。
 */
import { computed } from 'vue'
import { Button, Checkbox, DataTable, Empty, Input, Select, Tag } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import type { StudioPage } from '../data/pageDesignData'
import { SCHEDULE_FREQUENCIES, SCHEDULE_MODES, SCHEDULE_RUNS } from '../data/apiManageData'
import type { ApiRecord, ApiSchedule, ScheduleMode, ScheduleParam, ScheduleRun } from '../data/apiManageData'

type RunRow = ScheduleRun

const props = defineProps<{ api: ApiRecord; pages: StudioPage[] }>()
const emit = defineEmits<{ 'update:api': [value: ApiRecord] }>()

const users = [
  { id: 'u-admin', name: '林悦' },
  { id: 'u-hrbp', name: '周敏' },
  { id: 'u-manager', name: '陈立' },
]

const runStatusLabel: Record<string, string> = {
  success: '成功',
  unknown: '结果待确认',
  failure: '失败',
  pending: '等待执行',
  skipped: '条件已变化',
}

const schedule = computed(() => props.api.schedule)
const candidates = computed(() => props.pages.filter((page) => page.type === 'form' || page.type === 'workflow'))
const sourcePage = computed(() => candidates.value.find((page) => page.id === schedule.value.sourcePageId))
const targetPage = computed(() => candidates.value.find((page) => page.id === schedule.value.targetWorkflowPageId))
const sourceFields = computed(() => sourcePage.value?.fields ?? [])

const periodOptions = computed(() => {
  const field = sourceFields.value.find((item) => item.key === schedule.value.periodFieldKey)
  return (field?.options ?? []).map((value) => ({ label: value, value }))
})

const runs = computed(() => SCHEDULE_RUNS.filter((run) => run.apiId === props.api.id))

const columns: DataColumn[] = [
  { key: 'dueAt', title: '计划时间', width: 150 },
  { key: 'startedAt', title: '实际执行', width: 150 },
  { key: 'sourceRecordId', title: '来源记录' },
  { key: 'status', title: '结果', ellipsis: false },
  { key: 'op', title: '处理', width: 110 },
]

function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}

function patch(next: Partial<ApiSchedule>) {
  emit('update:api', { ...props.api, schedule: { ...props.api.schedule, ...next } })
}

function mapping(name: string): ScheduleParam {
  return props.api.schedule.params.find((item) => item.name === name) ?? { name, source: 'literal', fieldKey: '', value: '' }
}

function setParam(name: string, next: Partial<ScheduleParam>) {
  const exists = props.api.schedule.params.some((item) => item.name === name)
  const list = exists
    ? props.api.schedule.params.map((item) => (item.name === name ? { ...item, ...next } : item))
    : [...props.api.schedule.params, { ...mapping(name), ...next }]
  patch({ params: list })
}

function fieldOptions(types: string[]) {
  return [
    { label: '请选择', value: '' },
    ...sourceFields.value
      .filter((field) => types.includes(field.type))
      .map((field) => ({ label: field.label, value: field.key })),
  ]
}

function resetSource(next: string) {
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

function pickMode(next: string | string[]) {
  const mode = text(next) as ScheduleMode
  patch({
    mode,
    params: [],
    ...(mode === 'periodic' ? { sourcePageId: '', timeFieldKey: '', filterFieldKey: '', filterValue: '' } : {}),
  })
}
</script>

<template>
  <section class="ct-schedule">
    <label class="ct-check-line">
      <Checkbox
        label="启用定时触发"
        :model-value="schedule.enabled"
        @update:model-value="(next: boolean) => patch({ enabled: next })"
      />
    </label>

    <div v-if="schedule.enabled" class="ct-api-grid">
      <label class="ct-field">
        <span class="ct-field-label">触发方式</span>
        <Select
          aria-label="触发方式"
          :options="SCHEDULE_MODES.map((item) => ({ label: item.label, value: item.key }))"
          :model-value="schedule.mode"
          @update:model-value="pickMode"
        />
      </label>
      <label class="ct-field">
        <span class="ct-field-label">执行账号</span>
        <Select
          aria-label="执行账号"
          :options="[{ label: '请选择', value: '' }, ...users.map((user) => ({ label: user.name, value: user.id }))]"
          :model-value="schedule.runAsUserId"
          @update:model-value="(next) => patch({ runAsUserId: text(next) })"
        />
      </label>

      <template v-if="schedule.mode === 'record-cycle'">
        <label class="ct-field">
          <span class="ct-field-label">计划来源页面</span>
          <Select
            aria-label="计划来源页面"
            :options="[
              { label: '请选择', value: '' },
              ...candidates.map((page) => ({ label: page.name, value: page.id })),
            ]"
            :model-value="schedule.sourcePageId"
            @update:model-value="(next) => resetSource(text(next))"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">计划生效时间</span>
          <Select
            aria-label="计划生效时间"
            :options="fieldOptions(['date', 'text'])"
            :model-value="schedule.timeFieldKey"
            @update:model-value="(next) => patch({ timeFieldKey: text(next) })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">计划有效终点</span>
          <Select
            aria-label="计划有效终点"
            :options="fieldOptions(['date', 'text'])"
            :model-value="schedule.endFieldKey"
            @update:model-value="(next) => patch({ endFieldKey: text(next) })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">周期字段</span>
          <Select
            aria-label="周期字段"
            :options="fieldOptions(['select', 'radio'])"
            :model-value="schedule.periodFieldKey"
            @update:model-value="(next) => patch({ periodFieldKey: text(next) })"
          />
        </label>
        <label v-for="item in [
          { key: 'day' as const, label: '每日对应选项' },
          { key: 'week' as const, label: '每周对应选项' },
          { key: 'month' as const, label: '每月对应选项' },
        ]" :key="item.key" class="ct-field">
          <span class="ct-field-label">{{ item.label }}</span>
          <Select
            :aria-label="item.label"
            :options="[{ label: '请选择', value: '' }, ...periodOptions]"
            :model-value="schedule.periodValues[item.key]"
            @update:model-value="(next) => patch({ periodValues: { ...schedule.periodValues, [item.key]: text(next) } })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">后续周期执行时点（北京时间）</span>
          <Input
            type="time"
            aria-label="后续周期执行时点"
            :model-value="schedule.time"
            @update:model-value="(next: string) => patch({ time: next })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">仅处理符合条件的计划</span>
          <Select
            aria-label="仅处理符合条件的计划"
            :options="[
              { label: '不增加条件', value: '' },
              ...sourceFields.map((field) => ({ label: field.label, value: field.key })),
            ]"
            :model-value="schedule.filterFieldKey"
            @update:model-value="(next) => patch({ filterFieldKey: text(next) })"
          />
        </label>
        <label v-if="schedule.filterFieldKey" class="ct-field">
          <span class="ct-field-label">字段等于</span>
          <Input
            aria-label="字段等于"
            :model-value="schedule.filterValue"
            @update:model-value="(next: string) => patch({ filterValue: next })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">派发流程页面</span>
          <Select
            aria-label="派发流程页面"
            :options="[
              { label: '请选择', value: '' },
              ...pages.filter((page) => page.type === 'workflow').map((page) => ({ label: page.name, value: page.id })),
            ]"
            :model-value="schedule.targetWorkflowPageId"
            @update:model-value="(next) => patch({ targetWorkflowPageId: text(next) })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">目标中关联计划的字段</span>
          <Select
            aria-label="目标中关联计划的字段"
            :options="[
              { label: '请选择', value: '' },
              ...(targetPage?.fields ?? [])
                .filter((field) => field.type === 'text' || field.type === 'select')
                .map((field) => ({ label: field.label, value: field.key })),
            ]"
            :model-value="schedule.targetLinkFieldKey"
            @update:model-value="(next) => patch({ targetLinkFieldKey: text(next) })"
          />
        </label>
        <p class="ct-hint is-full">
          首期从计划生效时刻开始，后续按选择的自然周期时点派发；本期截止为下期起点或计划有效终点中较早者。日期型有效终点包含所选日期。未完成的旧待办保留并标记逾期。
        </p>
      </template>

      <template v-if="schedule.mode === 'record'">
        <label class="ct-field">
          <span class="ct-field-label">来源页面</span>
          <Select
            aria-label="来源页面"
            :options="[
              { label: '请选择', value: '' },
              ...candidates.map((page) => ({ label: page.name, value: page.id })),
            ]"
            :model-value="schedule.sourcePageId"
            @update:model-value="(next) => resetSource(text(next))"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">到期时间字段</span>
          <Select
            aria-label="到期时间字段"
            :options="fieldOptions(['date', 'text'])"
            :model-value="schedule.timeFieldKey"
            @update:model-value="(next) => patch({ timeFieldKey: text(next) })"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">仅处理符合条件的记录</span>
          <Select
            aria-label="仅处理符合条件的记录"
            :options="[
              { label: '不增加条件', value: '' },
              ...sourceFields.map((field) => ({ label: field.label, value: field.key })),
            ]"
            :model-value="schedule.filterFieldKey"
            @update:model-value="(next) => patch({ filterFieldKey: text(next) })"
          />
        </label>
        <label v-if="schedule.filterFieldKey" class="ct-field">
          <span class="ct-field-label">字段等于</span>
          <Input
            aria-label="字段等于"
            :model-value="schedule.filterValue"
            @update:model-value="(next: string) => patch({ filterValue: next })"
          />
        </label>
      </template>

      <template v-if="schedule.mode === 'periodic'">
        <label class="ct-field">
          <span class="ct-field-label">执行周期</span>
          <Select
            aria-label="执行周期"
            :options="SCHEDULE_FREQUENCIES.map((item) => ({ label: item.label, value: item.key }))"
            :model-value="schedule.frequency"
            @update:model-value="(next) => patch({ frequency: text(next) })"
          />
        </label>
        <label v-if="schedule.frequency !== '5m' && schedule.frequency !== 'hour'" class="ct-field">
          <span class="ct-field-label">执行时点（北京时间）</span>
          <Input
            type="time"
            aria-label="执行时点"
            :model-value="schedule.time"
            @update:model-value="(next: string) => patch({ time: next })"
          />
        </label>
      </template>

      <div v-for="(field, index) in api.inputFields" :key="field.key || index" class="ct-field is-full">
        <span class="ct-field-label">{{ field.label || field.key }}{{ field.required ? ' *' : '' }}</span>
        <div class="ct-api-grid">
          <Select
            :aria-label="`参数来源${index + 1}`"
            :options="[
              { label: '固定值', value: 'literal' },
              { label: '本次计划时刻', value: 'dueAt' },
              ...(schedule.mode === 'record-cycle' ? [{ label: '本期截止时间', value: 'periodEnd' }] : []),
              ...(schedule.mode === 'record' || schedule.mode === 'record-cycle'
                ? [
                    { label: '来源记录编号', value: 'recordId' },
                    { label: '来源记录字段', value: 'field' },
                  ]
                : []),
            ]"
            :model-value="mapping(field.key).source"
            @update:model-value="(next) => setParam(field.key, { source: text(next) as ScheduleParam['source'] })"
          />
          <Select
            v-if="mapping(field.key).source === 'field'"
            :aria-label="`来源记录字段${index + 1}`"
            :options="[
              { label: '请选择', value: '' },
              ...sourceFields.map((item) => ({ label: item.label, value: item.key })),
            ]"
            :model-value="mapping(field.key).fieldKey"
            @update:model-value="(next) => setParam(field.key, { fieldKey: text(next) })"
          />
          <Input
            v-if="mapping(field.key).source === 'literal'"
            :aria-label="`参数值${index + 1}`"
            :model-value="mapping(field.key).value"
            @update:model-value="(next: string) => setParam(field.key, { value: next })"
          />
        </div>
      </div>

      <p class="ct-hint is-full">
        保存草稿不执行；发布后按对应环境和企业运行。执行账号须具有 API 及来源数据权限，业务接口仍检查当前状态。关闭业务页面不应停止定时任务。
      </p>
    </div>

    <div class="ct-schedule-head">
      <h4 class="ct-sub-title">执行记录</h4>
      <Tag tone="blue">{{ runs.length }} 条</Tag>
    </div>
    <DataTable
      v-if="runs.length"
      :columns="columns"
      :rows="runs as unknown as Record<string, unknown>[]"
      :row-key="(row) => String(row.id)"
      :page-size="10"
      :sticky-first="false"
    >
      <template #cell-startedAt="{ row }">
        {{ (row as unknown as RunRow).startedAt || '—' }}
      </template>
      <template #cell-sourceRecordId="{ row }">
        {{ (row as unknown as RunRow).sourceRecordId || '周期任务' }}
      </template>
      <template #cell-status="{ row }">
        <span class="ct-run-status">
          <Tag
            :tone="
              (row as unknown as RunRow).status === 'success'
                ? 'green'
                : (row as unknown as RunRow).status === 'failure'
                  ? 'red'
                  : 'blue'
            "
          >
            {{ runStatusLabel[(row as unknown as RunRow).status] ?? (row as unknown as RunRow).status }}
          </Tag>
          <small v-if="(row as unknown as RunRow).error">{{ (row as unknown as RunRow).error }}</small>
        </span>
      </template>
      <template #cell-op="{ row }">
        <Button v-if="(row as unknown as RunRow).status === 'failure'" variant="text" size="small">重试</Button>
        <span v-else class="ct-muted">—</span>
      </template>
    </DataTable>
    <Empty
      v-else
      title="暂无执行记录"
      description="启用定时触发并发布后，这里会显示每次执行的计划时间与结果。"
    />
    <p class="ct-hint">暂无已加载的执行记录时，可先保存草稿；执行记录随环境与企业隔离。</p>
  </section>
</template>

<style scoped>
.ct-schedule {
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

.ct-muted {
  color: var(--color-text-3);
}

.ct-sub-title {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-schedule-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.ct-api-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.ct-field.is-full,
.ct-hint.is-full {
  grid-column: 1 / -1;
}

.ct-run-status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-run-status small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}
</style>
