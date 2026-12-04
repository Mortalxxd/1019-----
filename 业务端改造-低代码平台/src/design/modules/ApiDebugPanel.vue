<script setup lang="ts">
/**
 * 调试面板：对应原型 ApiPanel 的「调试 · xxx」弹窗。
 * 本地服务模拟只返回模拟结果，不发送真实网络请求。
 */
import { ref } from 'vue'
import { Button, Checkbox, Select, Textarea } from '@jiaotongbang/ds-vue'
import type { ApiRecord } from '../data/apiManageData'

const props = defineProps<{ api: ApiRecord }>()
const emit = defineEmits<{ close: [] }>()

const env = ref<'test' | 'production'>('test')
const deployment = ref('dep-test-01')
const input = ref(props.api.input)
const output = ref('')
const error = ref('')
const status = ref('')
const cost = ref(0)
const confirmed = ref(false)
const busy = ref(false)

function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}

function resetResult() {
  status.value = ''
  output.value = ''
}

function pickEnv(next: string | string[]) {
  env.value = text(next) as 'test' | 'production'
  resetResult()
}

function pickDeployment(next: string | string[]) {
  deployment.value = text(next)
  resetResult()
}

function editInput(next: string) {
  input.value = next
  resetResult()
}

function runMock() {
  error.value = ''
  output.value = ''
  try {
    const parsed = JSON.parse(input.value) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请输入 JSON 对象。')
    if (props.api.enabled === false) throw new Error('该能力已停用，请先启用定义后再预览 Mock 响应。')
    const body = JSON.parse(props.api.output) as Record<string, unknown>
    output.value = JSON.stringify({ mode: 'local_mock', resource: props.api.key, request: parsed, response: body }, null, 2)
  } catch (reason) {
    error.value =
      reason instanceof SyntaxError
        ? '示例 JSON 语法无效，请检查请求与响应。'
        : reason instanceof Error
          ? reason.message
          : String(reason)
  }
}

function runDebug() {
  error.value = ''
  busy.value = true
  const started = performance.now()
  window.setTimeout(() => {
    if (!deployment.value) {
      error.value = '请先保存并部署包含此 API 的测试版本，再选择固定部署'
      busy.value = false
      return
    }
    if (props.api.method !== 'GET' && props.api.method !== 'QUERY' && (env.value !== 'test' || !confirmed.value)) {
      error.value = '写操作只能在测试环境执行，并需勾选确认。'
      busy.value = false
      return
    }
    status.value = env.value === 'test' ? 'success' : 'unknown'
    output.value = JSON.stringify(
      {
        status: env.value === 'test' ? 'success' : 'unknown',
        operationId: `op-${props.api.id}-${Date.now().toString(36)}`,
        contract: props.api.key,
        note: '本地服务模拟，未发送真实网络请求。',
      },
      null,
      2,
    )
    cost.value = Math.round(performance.now() - started)
    busy.value = false
  }, 400)
}
</script>

<template>
  <div class="ct-debug">
    <p class="ct-hint">
      Mock 预览只验证草稿示例；执行调试使用所选企业的固定部署及当前调用权限。本地服务模拟可真实改写测试数据，真实 HTTP 渠道另行联调。
    </p>
    <div class="ct-debug-grid">
      <label class="ct-field">
        <span class="ct-field-label">调试环境</span>
        <Select
          aria-label="调试环境"
          :options="[
            { label: '测试环境', value: 'test' },
            { label: '正式环境（仅只读）', value: 'production' },
          ]"
          :model-value="env"
          @update:model-value="pickEnv"
        />
      </label>
      <label class="ct-field">
        <span class="ct-field-label">固定部署</span>
        <Select
          aria-label="固定部署"
          :options="[
            { label: '请选择包含此 API 的部署', value: '' },
            { label: 'tenant-a · 1.0.0-test.1 · dep-test-01', value: 'dep-test-01' },
            { label: 'tenant-a · 0.9.0 · dep-prod-01', value: 'dep-prod-01' },
          ]"
          :model-value="deployment"
          @update:model-value="pickDeployment"
        />
      </label>
    </div>
    <p class="ct-hint">
      执行 {{ api.method }} {{ api.path }}；使用固定版本参数、认证与实现，未发布草稿变更不会带入。
      {{ api.method !== 'GET' && api.method !== 'QUERY' ? '写操作会修改测试数据。' : '只读操作。' }}
    </p>
    <label class="ct-field">
      <span class="ct-field-label">请求参数</span>
      <Textarea
        :rows="8"
        aria-label="请求参数"
        :read-only="status === 'unknown'"
        :model-value="input"
        @update:model-value="editInput"
      />
    </label>
    <Checkbox
      v-if="api.method !== 'GET' && api.method !== 'QUERY'"
      label="我确认仅执行所选企业测试环境的写操作，允许修改该测试数据。"
      :model-value="confirmed"
      :disabled="env !== 'test'"
      @update:model-value="(next: boolean) => (confirmed = next)"
    />
    <p v-if="status === 'unknown'" class="ct-hint">结果未知：查询原操作，不能修改参数后重新发送。</p>
    <p v-if="error" class="ct-error">{{ error }}</p>
    <p class="ct-debug-status">执行状态：{{ status || '未执行' }} · 耗时：{{ cost }} ms</p>
    <pre class="ct-code-block">{{ output || '尚未执行；Mock 预览不表示已经调用。' }}</pre>
    <div class="ct-debug-actions">
      <Button variant="tertiary" @click="emit('close')">关闭</Button>
      <Button variant="tertiary" :disabled="status === 'unknown'" @click="runMock">预览Mock响应</Button>
      <Button variant="primary" :loading="busy" :disabled="status === 'unknown'" @click="runDebug">
        {{ busy ? '正在执行' : '执行所选部署调试' }}
      </Button>
    </div>
  </div>
</template>

<style scoped>
.ct-debug {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-debug-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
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

.ct-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-debug-status {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
}

.ct-code-block {
  margin: 0;
  padding: var(--space-3);
  overflow: auto;
  color: var(--color-text-1);
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
  white-space: pre-wrap;
  background: var(--color-fill-1);
  border-radius: var(--radius-md);
}

.ct-debug-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
