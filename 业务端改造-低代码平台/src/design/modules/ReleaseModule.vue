<script setup lang="ts">
/**
 * 06-应用发布（Vue 版，对应 React `pages/design/ReleaseModule.tsx`）。
 *
 * 开发草稿 → 固定测试版本 → 审核发布 → 企业正式使用。
 *
 * 硬约束（原型原文，不得放宽）：
 * - 申请人不能自批；批准人不能执行同次正式部署；
 * - 申请、批准、部署三处都检查该固定测试版本的最新结论与两类证据；
 * - 四个动作按「应用管理 → 权限绑定 → 发布能力授权」的显式授权开放。
 */
import { computed, ref } from 'vue'
import { Button, DataTable, Input, Modal, Select, Tabs, Tag, Textarea, buttonClass, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { Icon } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import { ACCOUNTS } from '../data/data'
import {
  MANAGE_MEMBERS,
  MANAGE_TENANTS,
  RELEASE_CAPABILITY,
  memberIdOf,
  releaseCapabilitiesOf,
} from '../data/appManageData'
import {
  REQUEST_STATUS_LABEL,
  TEST_RESULT_LABEL,
  deploymentUrl,
  nowText,
  runChecks,
  tenantName,
  testEvidence,
  type CheckItem,
  type Deployment,
  type EnvKind,
} from '../data/releaseData'
import { setRelease, useAppState } from '../data/studioState'
import { STUDIO_PAGES, screenPageOf } from '../data/pageDesignData'

type Tab = 'test' | 'production' | 'addresses' | 'checks'
type TestResult = 'passed' | 'failed' | 'incomplete'

const props = defineProps<{ app: ProtoApp }>()
const emit = defineEmits<{ dirty: [] }>()

const TABS: { key: Tab; label: string }[] = [
  { key: 'test', label: '部署测试' },
  { key: 'production', label: '正式发布' },
  { key: 'addresses', label: '环境与访问地址' },
  { key: 'checks', label: '配置检查' },
]

const TENANT_OPTIONS = MANAGE_TENANTS.map((tenant) => ({ label: tenant.name, value: tenant.id }))

const TEST_RESULT_OPTIONS = [
  { label: '未完成', value: 'incomplete' },
  { label: '未通过', value: 'failed' },
  { label: '通过', value: 'passed' },
]

/** 当前账号与 React 版一致，取宿主账号列表第一位（林悦 · 应用管理员） */
const account = ACCOUNTS[0].name

/** 首次调用负责在 store 里建状态；第二次调用拿到的才是 store 里的响应式代理 */
const stateHandle = useAppState(props.app.id)
const state = useAppState(props.app.id)
void stateHandle

const manage = computed(() => state.manage)
const deployments = computed<Deployment[]>(() => state.deployments)
const requests = computed(() => state.requests)

/**
 * 演示口径：与「应用设置 → 发布能力授权」的默认授权对齐 —— 林悦有「测试部署与测试结论」「申请正式发布」。
 * 批准 / 执行不授给同一人，保证「申请人不能自批」「批准人不能执行同次部署」两条规则在演示里仍然成立。
 */
if (props.app.id && !Object.keys(state.manage.releaseMembers).length) {
  state.manage.releaseMembers = {
    [MANAGE_TENANTS[0].id]: { [memberIdOf(account)]: [RELEASE_CAPABILITY.test, RELEASE_CAPABILITY.request] },
  }
}

const tab = ref<Tab>('test')
const busy = ref(false)
const error = ref('')

const version = ref('1.0.0-test.1')
const tenant = ref<string>(MANAGE_TENANTS[0].id)
const description = ref('')

const evidenceTarget = ref('')
const testResult = ref<TestResult>('incomplete')
const positiveEvidence = ref('')
const negativeEvidence = ref('')
const notes = ref('')

const testId = ref('')
const productionTenant = ref<string>(MANAGE_TENANTS[0].id)
const productionDescription = ref('')
const requestReason = ref('')

const addressDeployment = ref<Deployment | null>(null)
const addressOpen = computed({
  get: () => Boolean(addressDeployment.value),
  set: (next: boolean) => {
    if (!next) addressDeployment.value = null
  },
})

const checks = ref<{ ok: boolean; items: CheckItem[] } | null>(null)

const memberId = memberIdOf(account)
const can = (capability: string, tenantId: string) => releaseCapabilitiesOf(manage.value, tenantId, memberId).includes(capability)
const canManage = computed(() => manage.value.admins.includes(memberId))

const tests = computed(() => deployments.value.filter((item) => item.env === 'test'))
const evidenceOf = (deployment: Deployment | undefined) => testEvidence(deployment)
const sourceOf = (deploymentId: string) => deployments.value.find((item) => item.id === deploymentId)
const operatorName = (id: string) => MANAGE_MEMBERS.find((member) => member.id === id)?.name ?? id
const isScreen = computed(() => props.app.tags[0] === '数据大屏')
const deployLabel = computed(() => (isScreen.value ? '生成大屏测试版本' : '生成测试版本并建表'))
const baseUrl = (deployment: Deployment, pageId?: string) => deploymentUrl(deployment, props.app.id, pageId)

/** 页面清单：与「页面管理」首屏口径一致（大屏应用只有大屏首页） */
const pages = computed<{ id: string; name: string }[]>(() =>
  props.app.tags[0] === '数据大屏'
    ? [{ id: screenPageOf('page-screen-home', '总览').id, name: '总览' }]
    : STUDIO_PAGES.map((page) => ({ id: page.id, name: page.name })),
)
const pageCount = computed(() => pages.value.length)
const flowReady = computed(() =>
  props.app.tags[0] === '数据大屏'
    ? true
    : STUDIO_PAGES.every((page) => page.type !== 'workflow' || page.nodes.length > 0),
)
const apiReady = true
const dictOk = true
const portalHomeReady = computed(() => pages.value.length > 0)

function run(action: () => string | null) {
  error.value = ''
  busy.value = true
  // 原型里这些动作要落库建表，演示中只保留极短的等待以体现「处理中」
  window.setTimeout(() => {
    const failure = action()
    busy.value = false
    if (failure) error.value = failure
  }, 260)
}

function deployTest() {
  run(() => {
    if (!can(RELEASE_CAPABILITY.test, tenant.value)) return '缺少本企业「测试部署与测试结论」发布能力'
    if (!version.value.trim()) return '请填写版本号'
    if (tests.value.some((item) => item.tenantId === tenant.value && item.version === version.value.trim())) {
      return '该企业已存在同名测试版本'
    }
    const created: Deployment = {
      id: `dep-test-${Date.now().toString(36)}`,
      env: 'test',
      tenantId: tenant.value,
      version: version.value.trim(),
      active: true,
      description: description.value.trim() || '测试部署',
      createdAt: nowText(),
      lastTestResult: null,
      testAccepted: false,
      legacyTestResult: null,
    }
    setRelease(props.app.id, { deployments: [created, ...deployments.value] })
    evidenceTarget.value = created.id
    message.success(`已在「${tenantName(tenant.value)}」生成测试版本 ${created.version}`)
    emit('dirty')
    return null
  })
}

function register() {
  run(() => {
    const target = deployments.value.find((item) => item.id === evidenceTarget.value)
    if (!target) return '请先在下方列表点击「选择此版本」'
    if (!can(RELEASE_CAPABILITY.test, target.tenantId)) return '缺少本企业「测试部署与测试结论」发布能力'
    if (testResult.value === 'passed' && (!positiveEvidence.value.trim() || !negativeEvidence.value.trim())) {
      return '登记「通过」须同时填写完整正向路径证据与必要反例证据'
    }
    if (!notes.value.trim()) return '请填写实际测试结论'
    const record = {
      result: testResult.value,
      positive: positiveEvidence.value.trim(),
      negative: negativeEvidence.value.trim(),
      notes: notes.value.trim(),
      by: memberId,
      at: nowText(),
    }
    setRelease(props.app.id, {
      deployments: deployments.value.map((item) =>
        item.id === target.id ? { ...item, lastTestResult: record, testAccepted: false } : item,
      ),
    })
    message.success(`已登记 ${target.version} 的测试结论`)
    emit('dirty')
    return null
  })
}

function requestRelease() {
  run(() => {
    const target = deployments.value.find((item) => item.id === testId.value)
    if (!target) return '请选择已通过测试的固定版本'
    if (!can(RELEASE_CAPABILITY.request, productionTenant.value)) return '缺少本企业「申请正式发布」发布能力'
    const evidence = evidenceOf(target)
    if (!evidence.ready) return `${target.version}：${evidence.reason}`
    const created = {
      id: `req-${Date.now().toString(36)}`,
      deploymentId: target.id,
      tenantId: productionTenant.value,
      version: target.version,
      status: 'pending' as const,
      requestedBy: memberId,
      requestedAt: nowText(),
      approvedBy: '',
      reason: productionDescription.value.trim(),
    }
    setRelease(props.app.id, { requests: [created, ...requests.value] })
    testId.value = ''
    productionDescription.value = ''
    message.success('发布申请已提交，等待审核')
    emit('dirty')
    return null
  })
}

function approve(requestId: string, ok: boolean) {
  run(() => {
    const request = requests.value.find((item) => item.id === requestId)
    if (!request) return '发布申请不存在'
    if (request.requestedBy === memberId) return '申请人不能自批'
    if (!can(RELEASE_CAPABILITY.approve, request.tenantId)) return '缺少本企业「批准正式发布」发布能力'
    if (!requestReason.value.trim()) return '请填写审核意见'
    setRelease(props.app.id, {
      requests: requests.value.map((item) =>
        item.id === requestId
          ? { ...item, status: ok ? 'approved' : 'rejected', approvedBy: memberId, reason: requestReason.value.trim() }
          : item,
      ),
    })
    requestReason.value = ''
    message.success(ok ? '已批准发布申请' : '已拒绝发布申请')
    emit('dirty')
    return null
  })
}

function publish(requestId: string) {
  run(() => {
    const request = requests.value.find((item) => item.id === requestId)
    if (!request) return '发布申请不存在'
    if (request.status !== 'approved') return '只有已批准的申请可以部署正式环境'
    if (request.approvedBy === memberId) return '批准人不能执行同次正式部署'
    if (!can(RELEASE_CAPABILITY.execute, request.tenantId)) return '缺少本企业「执行正式发布」发布能力'
    const source = sourceOf(request.deploymentId)
    const evidence = evidenceOf(source)
    if (!evidence.ready) return `${request.version}：${evidence.reason}`
    const created: Deployment = {
      id: `dep-prod-${Date.now().toString(36)}`,
      env: 'production',
      tenantId: request.tenantId,
      version: request.version,
      active: true,
      description: request.reason || '正式发布',
      createdAt: nowText(),
      lastTestResult: source?.lastTestResult ?? null,
      testAccepted: false,
      legacyTestResult: null,
    }
    // 同企业的旧正式部署转为历史，与原型「当前正式版本」语义一致
    const next = deployments.value.map((item) =>
      item.env === 'production' && item.tenantId === request.tenantId ? { ...item, active: false } : item,
    )
    setRelease(props.app.id, {
      deployments: [created, ...next],
      requests: requests.value.map((item) => (item.id === requestId ? { ...item, status: 'deployed' } : item)),
    })
    message.success(`已在「${tenantName(request.tenantId)}」部署正式环境 ${request.version}`)
    emit('dirty')
    return null
  })
}

function openSelf(url: string) {
  window.open(url, '_self')
}

async function copyAddress(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    message.success('访问地址已复制')
  } catch {
    message.warning('浏览器未允许写入剪贴板，请手动复制访问地址')
  }
}

function startEvidence(deployment: Deployment) {
  evidenceTarget.value = deployment.id
  testResult.value = deployment.lastTestResult?.result ?? 'incomplete'
  positiveEvidence.value = deployment.lastTestResult?.positive ?? ''
  negativeEvidence.value = deployment.lastTestResult?.negative ?? ''
  notes.value = deployment.lastTestResult?.notes ?? ''
}

function runCheck() {
  tab.value = 'checks'
  checks.value = runChecks({
    pages: pageCount.value,
    flowReady: flowReady.value,
    apiReady,
    dictOk,
    portalHomeReady: portalHomeReady.value,
    testsReady: tests.value.some((item) => evidenceOf(item).ready),
    rolesBound: Object.values(manage.value.memberRoles).some((roles) => roles.length > 0),
  })
}

function pickTab(next: string) {
  if (next === 'checks') {
    runCheck()
    return
  }
  tab.value = next as Tab
}

const envText = (env: EnvKind) => (env === 'production' ? '正式' : '测试')

function statusLabelOf(row: Record<string, unknown>) {
  return REQUEST_STATUS_LABEL[String(row.status) as keyof typeof REQUEST_STATUS_LABEL]
}

function requestEvidence(row: Record<string, unknown>) {
  return evidenceOf(sourceOf(String(row.deploymentId)))
}

function requestSource(row: Record<string, unknown>) {
  return sourceOf(String(row.deploymentId))
}

function canRegisterSource(row: Record<string, unknown>) {
  const source = requestSource(row)
  return Boolean(source && can(RELEASE_CAPABILITY.test, source.tenantId))
}

function startEvidenceOf(row: Record<string, unknown>) {
  const source = requestSource(row)
  if (source) startEvidence(source)
}

const blockedCount = computed(
  () => checks.value?.items.filter((item) => item.level === '阻断' && item.messages.length).length ?? 0,
)
const warningCount = computed(
  () => checks.value?.items.filter((item) => item.level === '警告' && item.messages.length).length ?? 0,
)

const TEST_COLUMNS: DataColumn[] = [
  { key: 'version', title: '测试版本', width: 160, kind: 'stat' },
  { key: 'tenant', title: '企业', width: 170 },
  { key: 'state', title: '测试状态', ellipsis: false },
  { key: 'actions', title: '操作', width: 250, ellipsis: false },
]

const REQUEST_COLUMNS: DataColumn[] = [
  { key: 'version', title: '版本 / 企业', width: 210 },
  { key: 'requestedBy', title: '申请人', width: 110 },
  { key: 'status', title: '状态', ellipsis: false },
  { key: 'actions', title: '操作', width: 210, ellipsis: false },
]

const ADDRESS_COLUMNS: DataColumn[] = [
  { key: 'env', title: '环境 / 企业', width: 220 },
  { key: 'version', title: '版本', width: 150, kind: 'stat' },
  { key: 'url', title: '访问地址', ellipsis: false },
  { key: 'actions', title: '操作', width: 320, ellipsis: false },
]

const CHECK_COLUMNS: DataColumn[] = [
  { key: 'id', title: '检查项', width: 300 },
  { key: 'level', title: '级别', width: 100 },
  { key: 'result', title: '结果', width: 100 },
  { key: 'detail', title: '明细', ellipsis: false },
]

const checkRows = computed(() => (checks.value?.items ?? []) as unknown as Record<string, unknown>[])
</script>

<template>
  <section class="ct-release">
    <header class="ct-portal-head">
      <div>
        <h2>应用发布</h2>
        <p>开发草稿 → 固定测试版本 → 审核发布 → 企业正式使用</p>
      </div>
    </header>

    <div class="ct-release-summary">
      <article>
        <Tag>开发</Tag>
        <h3>当前设计草稿</h3>
        <p>保存页面与模型元数据；预览不写入测试、正式数据。</p>
      </article>
      <article>
        <Tag tone="blue">测试</Tag>
        <h3>{{ deployments.filter((item) => item.env === 'test' && item.active).length }} 个有效部署</h3>
        <p>{{ isScreen ? '固化大屏配置，验证取数与访问范围。' : '按企业建立测试表，完整试填与审批。' }}</p>
      </article>
      <article>
        <Tag tone="green">正式</Tag>
        <h3>{{ deployments.filter((item) => item.env === 'production' && item.active).length }} 个企业部署</h3>
        <p>使用获批固定版本，数据与测试环境隔离。</p>
      </article>
    </div>

    <div class="ct-release-tabs">
      <Tabs aria-label="发布分区" :items="TABS" :model-value="tab" @update:model-value="pickTab" />
    </div>

    <p v-if="error" class="ct-error" role="alert">{{ error }}</p>
    <p class="ct-hint">
      操作按本应用、目标企业的显式发布授权开放。未获权时请具本应用授权管理权的管理员在「应用管理 → 权限绑定 → 发布能力授权」分配权限。
    </p>

    <div class="ct-release-panels">
      <div class="ct-release-panel" :class="{ 'is-active': tab === 'test' }">
        <div class="ct-portal-card">
          <div class="ct-api-grid">
            <label class="ct-field">
              <span class="ct-field-label">版本号</span>
              <Input :model-value="version" @update:model-value="(next: string) => (version = next)" />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">测试企业</span>
              <Select aria-label="测试企业" :options="TENANT_OPTIONS" :model-value="tenant" @update:model-value="(next) => (tenant = String(next))" />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">更新说明</span>
              <Input :model-value="description" @update:model-value="(next: string) => (description = next)" />
            </label>
            <div class="ct-field">
              <span class="ct-field-label">部署</span>
              <div>
                <Button variant="primary" :disabled="busy || !can(RELEASE_CAPABILITY.test, tenant)" @click="deployTest">
                  {{ busy ? '正在处理…' : deployLabel }}
                </Button>
              </div>
              <p v-if="!can(RELEASE_CAPABILITY.test, tenant)" class="ct-release-blocked" role="alert">
                缺少本企业「测试部署与测试结论」发布能力，请应用管理员在「应用管理 → 权限绑定 → 发布能力授权」中分配
              </p>
            </div>
          </div>
        </div>

        <h3 class="ct-release-h3">测试结果登记</h3>
        <p v-if="evidenceTarget" class="ct-hint">
          登记对象：{{ deployments.find((item) => item.id === evidenceTarget)?.version }} ·
          {{ tenantName(deployments.find((item) => item.id === evidenceTarget)?.tenantId ?? '') }}。证据只提交到此固定版本；切换版本时分别保留本次输入。
        </p>
        <p class="ct-hint">
          申请、批准和执行正式发布前均检查该固定版本的最新结论与两类证据。旧部署及发布历史保留；补证不会改变固定内容。
        </p>
        <p v-if="!evidenceTarget" class="ct-hint">先在下方列表点击“选择此版本”，再填写结论与证据。</p>

        <div class="ct-release-evidence">
          <label class="ct-field">
            <span class="ct-field-label">测试结果</span>
            <Select
              aria-label="测试结果"
              :options="TEST_RESULT_OPTIONS"
              :model-value="testResult"
              :disabled="!evidenceTarget"
              @update:model-value="(next) => (testResult = String(next) as TestResult)"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">完整正向路径证据</span>
            <Input
              :model-value="positiveEvidence"
              :max-length="1000"
              placeholder="测试记录编号或可访问的证据链接"
              :disabled="!evidenceTarget"
              @update:model-value="(next: string) => (positiveEvidence = next)"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">必要反例证据</span>
            <Input
              :model-value="negativeEvidence"
              :max-length="1000"
              placeholder="测试记录编号或可访问的证据链接"
              :disabled="!evidenceTarget"
              @update:model-value="(next: string) => (negativeEvidence = next)"
            />
          </label>
          <label class="ct-field">
            <span class="ct-field-label">实际测试结论</span>
            <Textarea
              :model-value="notes"
              :rows="3"
              placeholder="记录试填、审批、权限和环境隔离检查结果"
              @update:model-value="(next: string) => (notes = next)"
            />
          </label>
          <div>
            <Button variant="primary" :disabled="!evidenceTarget || busy" @click="register">登记此版本结果</Button>
          </div>
        </div>

        <DataTable
          class="ct-release-table"
          :columns="TEST_COLUMNS"
          :rows="tests as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.id)"
          :sticky-last="false"
        >
          <template #empty>
            <span class="ct-hint">尚无测试版本。填好版本号与企业后先生成测试版本。</span>
          </template>
          <template #cell-version="{ row }">
            <span class="ct-mono">{{ row.version }}</span>
          </template>
          <template #cell-tenant="{ row }">
            {{ tenantName(String(row.tenantId)) }}
          </template>
          <template #cell-state="{ row }">
            <div class="ct-release-state">
              <span>
                {{
                  (row as unknown as Deployment).lastTestResult
                    ? TEST_RESULT_LABEL[(row as unknown as Deployment).lastTestResult!.result]
                    : (row as unknown as Deployment).testAccepted
                      ? '历史测试说明'
                      : '待测试'
                }}
              </span>
              <small>{{ evidenceOf(row as unknown as Deployment).reason }}</small>
              <details v-if="(row as unknown as Deployment).lastTestResult">
                <summary>结论与证据</summary>
                <p>{{ (row as unknown as Deployment).lastTestResult!.notes }}</p>
                <p>正向：{{ (row as unknown as Deployment).lastTestResult!.positive || '未登记' }}</p>
                <p>反例：{{ (row as unknown as Deployment).lastTestResult!.negative || '未登记' }}</p>
                <small>
                  登记人：{{ operatorName((row as unknown as Deployment).lastTestResult!.by) }} ·
                  {{ (row as unknown as Deployment).lastTestResult!.at }}；证据绑定此固定版本。
                </small>
              </details>
            </div>
          </template>
          <template #cell-actions="{ row }">
            <div class="ct-release-actions">
              <a :class="buttonClass({ variant: 'text', size: 'small' })" :href="baseUrl(row as unknown as Deployment)" target="_blank" rel="noopener">
                访问测试
              </a>
              <Button variant="text" size="small" @click="openSelf(baseUrl(row as unknown as Deployment))">
                当前窗口打开
              </Button>
              <Button
                variant="text"
                size="small"
                :disabled="busy || !can(RELEASE_CAPABILITY.test, (row as unknown as Deployment).tenantId)"
                @click="startEvidence(row as unknown as Deployment)"
              >
                {{ evidenceTarget === row.id ? '正在登记' : '选择此版本' }}
              </Button>
            </div>
          </template>
        </DataTable>
      </div>

      <div class="ct-release-panel" :class="{ 'is-active': tab === 'production' }">
        <div class="ct-portal-card">
          <h3 class="ct-release-h3">申请正式发布</h3>
          <p v-for="item in tests.filter((test) => !evidenceOf(test).ready)" :key="item.id" class="ct-hint">
            {{ item.version }} · {{ tenantName(item.tenantId) }}：{{ evidenceOf(item).reason }}。
            <Button
              v-if="can(RELEASE_CAPABILITY.test, item.tenantId)"
              variant="text"
              size="small"
              @click="startEvidence(item)"
            >
              去登记测试结果
            </Button>
            <span v-else>请具有该测试企业测试部署权限的人员补登记。</span>
          </p>
          <div class="ct-api-grid">
            <label class="ct-field">
              <span class="ct-field-label">固定测试版本</span>
              <Select
                aria-label="固定测试版本"
                placeholder="选择已通过测试的版本"
                :model-value="testId"
                :options="
                  tests.map((item) => ({
                    label: `${item.version} · ${tenantName(item.tenantId)}`,
                    value: item.id,
                    disabled: !evidenceOf(item).ready,
                  }))
                "
                @update:model-value="(next) => (testId = String(next))"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">使用企业</span>
              <Select
                aria-label="使用企业"
                :options="TENANT_OPTIONS"
                :model-value="productionTenant"
                @update:model-value="(next) => (productionTenant = String(next))"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">发布说明</span>
              <Input :model-value="productionDescription" @update:model-value="(next: string) => (productionDescription = next)" />
            </label>
            <div class="ct-field">
              <span class="ct-field-label">提交审核</span>
              <div>
                <Button
                  variant="primary"
                  :disabled="busy || !can(RELEASE_CAPABILITY.request, productionTenant)"
                  @click="requestRelease"
                >
                  提交发布申请
                </Button>
              </div>
              <p v-if="!can(RELEASE_CAPABILITY.request, productionTenant)" class="ct-release-blocked" role="alert">
                缺少本企业「申请正式发布」发布能力，请应用管理员在「应用管理 → 权限绑定 → 发布能力授权」中分配
              </p>
            </div>
          </div>
        </div>

        <div class="ct-portal-card">
          <label class="ct-field">
            <span class="ct-field-label">审核意见</span>
            <Input :model-value="requestReason" @update:model-value="(next: string) => (requestReason = next)" />
          </label>
          <DataTable
            class="ct-release-table"
            :columns="REQUEST_COLUMNS"
            :rows="requests as unknown as Record<string, unknown>[]"
            :row-key="(row) => String(row.id)"
            :sticky-last="false"
          >
            <template #empty>
              <span class="ct-hint">尚无发布申请。</span>
            </template>
            <template #cell-version="{ row }">
              <span>{{ row.version }} / {{ tenantName(String(row.tenantId)) }}</span>
            </template>
            <template #cell-requestedBy="{ row }">
              {{ operatorName(String(row.requestedBy)) }}
            </template>
            <template #cell-status="{ row }">
              <div class="ct-release-state">
                <span>{{ statusLabelOf(row) }}</span>
                <small v-if="['pending', 'approved'].includes(String(row.status)) && !requestEvidence(row).ready">
                  {{ requestEvidence(row).reason }}
                  <Button v-if="canRegisterSource(row)" variant="text" size="small" @click="startEvidenceOf(row)">
                    补登记该版本
                  </Button>
                </small>
              </div>
            </template>
            <template #cell-actions="{ row }">
              <div class="ct-release-actions">
                <template v-if="row.status === 'pending'">
                  <Button
                    variant="text"
                    size="small"
                    :disabled="busy || row.requestedBy === memberId || !can(RELEASE_CAPABILITY.approve, String(row.tenantId))"
                    @click="approve(String(row.id), true)"
                  >
                    批准
                  </Button>
                  <Button
                    variant="text"
                    size="small"
                    :disabled="busy || row.requestedBy === memberId || !can(RELEASE_CAPABILITY.approve, String(row.tenantId))"
                    @click="approve(String(row.id), false)"
                  >
                    拒绝
                  </Button>
                </template>
                <Button
                  v-if="row.status === 'approved'"
                  variant="primary"
                  size="small"
                  :disabled="busy || row.approvedBy === memberId || !can(RELEASE_CAPABILITY.execute, String(row.tenantId))"
                  @click="publish(String(row.id))"
                >
                  部署正式环境
                </Button>
              </div>
            </template>
          </DataTable>
          <p class="ct-hint">申请人不能自批；批准人不能执行同次正式部署。审核对象始终是固定测试版本。</p>
        </div>
      </div>

      <div class="ct-release-panel" :class="{ 'is-active': tab === 'addresses' }">
        <div class="ct-portal-card">
          <DataTable
            class="ct-release-table"
            :columns="ADDRESS_COLUMNS"
            :rows="deployments as unknown as Record<string, unknown>[]"
            :row-key="(row) => String(row.id)"
            :sticky-last="false"
          >
            <template #empty>
              <span class="ct-hint">尚未部署。生成测试版本或完成正式发布后，这里显示访问地址。</span>
            </template>
            <template #cell-env="{ row }">
              <span>
                {{ envText((row as unknown as Deployment).env) }} · {{ tenantName(String(row.tenantId)) }}
                <Tag v-if="!row.active">历史</Tag>
              </span>
            </template>
            <template #cell-version="{ row }">
              <span class="ct-mono">{{ row.version }}</span>
            </template>
            <template #cell-url="{ row }">
              <a :href="baseUrl(row as unknown as Deployment)" target="_blank" rel="noopener">
                {{ baseUrl(row as unknown as Deployment) }}
              </a>
            </template>
            <template #cell-actions="{ row }">
              <div class="ct-release-actions">
                <a
                  :class="buttonClass({ variant: 'text', size: 'small' })"
                  :href="baseUrl(row as unknown as Deployment)"
                  target="_blank"
                  rel="noopener"
                >
                  访问应用
                </a>
                <Button variant="text" size="small" @click="message.info('业务数据管理端未在本演示中恢复')">管理端</Button>
                <Button variant="text" size="small" @click="copyAddress(baseUrl(row as unknown as Deployment))">复制地址</Button>
                <Button
                  v-if="row.active"
                  variant="text"
                  size="small"
                  @click="addressDeployment = row as unknown as Deployment"
                >
                  页面地址
                </Button>
                <Button
                  v-if="row.env === 'production' && row.active && canManage"
                  variant="text"
                  size="small"
                  @click="message.info('上架与运营配置未在本演示中恢复')"
                >
                  准备上架
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </div>

      <div class="ct-release-panel" :class="{ 'is-active': tab === 'checks' }">
        <div class="ct-portal-card">
          <p v-if="!checks" class="ct-hint">点击「配置检查」重新执行。检查项与严重级别按需求 §6.2.1 表19（CHK-01～CHK-10）。</p>
          <template v-else>
            <p :class="checks.ok ? 'ct-release-good' : 'ct-release-bad'">
              {{
                checks.ok
                  ? '阻断项全部通过，可生成固定候选并部署测试。'
                  : `存在 ${blockedCount} 项阻断，不得生成固定候选、不得部署测试或正式发布。`
              }}
              <span v-if="warningCount">另有 {{ warningCount }} 项警告，不阻断发布但须逐项确认。</span>
            </p>
            <DataTable
              class="ct-release-table"
              :columns="CHECK_COLUMNS"
              :rows="checkRows"
              :row-key="(row) => String(row.id)"
              :sticky-last="false"
            >
              <template #cell-id="{ row }">{{ row.id }} {{ row.name }}</template>
              <template #cell-level="{ row }">
                <Tag :tone="row.level === '阻断' ? 'red' : 'amber'">{{ row.level }}</Tag>
              </template>
              <template #cell-result="{ row }">
                <Tag
                  :tone="
                    (row as unknown as CheckItem).messages.length
                      ? row.level === '阻断'
                        ? 'red'
                        : 'blue'
                      : 'green'
                  "
                >
                  {{ (row as unknown as CheckItem).messages.length ? '不通过' : '通过' }}
                </Tag>
              </template>
              <template #cell-detail="{ row }">
                <span v-if="(row as unknown as CheckItem).messages.length" class="ct-release-detail">
                  <em v-for="text in (row as unknown as CheckItem).messages" :key="text">{{ text }}</em>
                </span>
                <span v-else class="ct-hint">—</span>
              </template>
            </DataTable>
            <p class="ct-hint">检查结果按检查项 ID 返回；阻断项不得放行，警告项须在结果中列出。修改配置后重新执行。</p>
          </template>
        </div>
      </div>
    </div>

    <Modal v-model:open="addressOpen" size="lg" title="页面访问地址" :footer="false">
      <div v-if="addressDeployment" class="ct-release-pages">
        <p class="ct-hint">
          {{ tenantName(addressDeployment.tenantId) }} · {{ envText(addressDeployment.env) }}环境 ·
          {{ addressDeployment.version }}
        </p>
        <div v-for="page in [{ id: '', name: '应用门户首页' }, ...pages]" :key="page.id || 'home'" class="ct-release-page">
          <span>{{ page.name }}</span>
          <a :href="baseUrl(addressDeployment, page.id || undefined)" target="_blank" rel="noopener">
            <Icon name="link" :size="14" />
            打开
          </a>
          <Button variant="text" size="small" @click="copyAddress(baseUrl(addressDeployment, page.id || undefined))">
            复制
          </Button>
        </div>
      </div>
    </Modal>
  </section>
</template>

<style scoped>
.ct-release {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-portal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-portal-head h2 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
}

.ct-portal-head p {
  margin: var(--space-1) 0 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-release-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.ct-release-summary article {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-release-summary h3 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-release-summary p {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-release-tabs {
  display: flex;
  padding: 0 var(--space-1);
}

.ct-release-panels {
  display: grid;
  min-height: 0;
}

.ct-release-panel {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-release-panels > .ct-release-panel:not(.is-active) {
  visibility: hidden;
}

.ct-portal-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-api-grid {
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

.ct-release-h3 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-release-evidence {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-fill-1);
}

.ct-release-state {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-release-state small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-release-state p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-release-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
}

.ct-release-blocked {
  margin: var(--space-1) 0 0;
  color: var(--color-warning-text);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-release-good {
  margin: 0;
  color: var(--color-success-text);
  font-size: var(--font-size-body);
}

.ct-release-bad {
  margin: 0;
  color: var(--color-danger-text);
  font-size: var(--font-size-body);
}

.ct-release-bad span {
  display: block;
  color: var(--color-warning-text);
  font-size: var(--font-size-caption);
}

.ct-release-detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: var(--font-size-caption);
}

.ct-release-detail em {
  font-style: normal;
  color: var(--color-danger-text);
}

.ct-release-pages {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ct-release-page {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
}

.ct-release-page span {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
}

.ct-release-page a {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-primary-text);
  font-size: var(--font-size-caption);
  text-decoration: none;
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-error {
  margin: 0;
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-mono {
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
}

.ct-release-table {
  min-width: 0;
}
</style>
