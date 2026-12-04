<script setup lang="ts">
/**
 * 发布操作（原型 `components/ReleaseOperationsDialog.vue` + `ReleasePanel.vue`）。
 * 4 个页签：部署测试 / 正式发布 / 环境与访问地址 / 配置检查，加顶部「草稿来源」。
 * 动作全部落到本交付件的 mock：成功提示 + 即时更新本页数据，不连后端。
 */
import { computed, ref } from 'vue'
import { Alert, Button, Empty, Input, Modal, Select, Tabs, Tag, Textarea, message } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ app: WsApp | null }>()
const emit = defineEmits<{ notice: [title: string, message: string] }>()

const TABS = [
  { key: 'test', label: '部署测试' },
  { key: 'production', label: '正式发布' },
  { key: 'addresses', label: '环境与访问地址' },
  { key: 'checks', label: '配置检查' },
]
const tab = ref('test')

const draftId = ref('draft-1')
const form = ref({ version: '', tenant: 'taizhou', description: '', testResult: 'incomplete', positiveEvidence: '', negativeEvidence: '', notes: '' })

const tenants = [
  { value: 'taizhou', label: '台州交通建设集团' },
  { value: 'wenzhou', label: '温州长运集团' },
]

const drafts = computed(() => props.app?.drafts ?? [])
const testRows = computed(() => (props.app?.deployments ?? []).filter((d) => d.env === 'test'))
const productionRows = computed(() => (props.app?.deployments ?? []).filter((d) => d.env === 'production'))
const testCount = computed(() => testRows.value.filter((d) => d.active).length)
const productionCount = computed(() => productionRows.value.length)

const evidenceTarget = ref('')
const checks = ref([
  { id: 'C-01', name: '页面已保存且可预览', level: '阻断', ok: true, detail: '—' },
  { id: 'C-02', name: '数据模型字段与页面绑定一致', level: '阻断', ok: true, detail: '—' },
  { id: 'C-03', name: '流程节点已配置处理人', level: '警告', ok: true, detail: '—' },
  { id: 'C-04', name: '权限范围已选择', level: '阻断', ok: false, detail: '「业务数据」页签尚未绑定资源范围' },
])
const checkedOnce = ref(false)
const blockedCount = computed(() => checks.value.filter((c) => c.level === '阻断' && !c.ok).length)

function runChecks() {
  checkedOnce.value = true
  message.success(blockedCount.value ? `存在 ${blockedCount.value} 项阻断` : '阻断项全部通过')
}

function deployTest() {
  if (!form.value.version.trim()) {
    message.warning('先填版本号')
    return
  }
  message.success(`已生成测试版本 ${form.value.version}，可在下方登记测试结果`)
  evidenceTarget.value = props.app?.id ?? ''
}

function registerResult() {
  message.success('测试结果已登记')
}

function publishBackend() {
  message.success('已确认发布到后端（本交付件为示意，不触发真实发布）')
}

function submitRequest() {
  message.success('发布申请已提交，等待审核')
}

function review(pass: boolean) {
  message.success(pass ? '已批准发布申请' : '已拒绝发布申请')
}
</script>

<template>
  <Modal v-model:open="open" :title="`${app?.name ?? '应用'} · 发布操作`" :width="1180" :footer="false">
    <div v-if="app" class="ct-ws-panel">
      <label class="ct-frm-row">
        <span>已保存工作草稿</span>
        <Select v-model="draftId" :options="drafts.map((d) => ({ value: d.id, label: d.name }))" />
      </label>

      <div class="ct-ws-env">
        <article><Tag tone="amber">开发</Tag><h4>当前设计草稿</h4></article>
        <article><Tag tone="blue">测试</Tag><h4>{{ testCount }} 个有效部署</h4></article>
        <article><Tag tone="green">正式</Tag><h4>{{ productionCount }} 个企业部署</h4></article>
      </div>

      <Tabs v-model="tab" :items="TABS" aria-label="发布页签" />

      <div class="ct-ws-panels">
      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'test' }">
        <div class="ct-ws-grid2">
          <label class="ct-frm-row"><span>版本号</span><Input v-model="form.version" placeholder="例如 1.4.0" /></label>
          <label class="ct-frm-row"><span>测试企业</span><Select v-model="form.tenant" :options="tenants" /></label>
          <label class="ct-frm-row"><span>更新说明</span><Input v-model="form.description" placeholder="本次改了什么" /></label>
        </div>
        <div class="ct-ws-panel-foot">
          <Button variant="primary" @click="deployTest">{{ app.category === '数据大屏' ? '生成大屏测试版本' : '生成测试版本并建表' }}</Button>
        </div>

        <h3>测试结果登记</h3>
        <div class="ct-ws-grid2">
          <label class="ct-frm-row">
            <span>测试结果</span>
            <Select
              v-model="form.testResult"
              :options="[
                { value: 'incomplete', label: '未完成' },
                { value: 'failed', label: '未通过' },
                { value: 'passed', label: '通过' },
              ]"
            />
          </label>
          <label class="ct-frm-row"><span>完整正向路径证据</span><Input v-model="form.positiveEvidence" placeholder="测试记录编号或可访问的证据链接" /></label>
          <label class="ct-frm-row"><span>必要反例证据</span><Input v-model="form.negativeEvidence" placeholder="测试记录编号或可访问的证据链接" /></label>
        </div>
        <label class="ct-frm-row">
          <span>实际测试结论</span>
          <Textarea v-model="form.notes" :rows="3" placeholder="记录试填、审批、权限和环境隔离检查结果" />
        </label>
        <div class="ct-ws-panel-foot">
          <Button variant="primary" @click="registerResult">登记此版本结果</Button>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'production' }">
        <div class="ct-ws-grid2">
          <label class="ct-frm-row"><span>固定测试版本</span><Select :options="testRows.map((d) => ({ value: d.id, label: `${d.version} · ${d.enterprise}` }))" /></label>
          <label class="ct-frm-row"><span>使用企业</span><Select :options="tenants" /></label>
          <label class="ct-frm-row"><span>发布说明</span><Input placeholder="给审核人看的一句话" /></label>
        </div>
        <div class="ct-ws-panel-foot">
          <Button @click="publishBackend">确认发布到后端</Button>
          <Button variant="primary" @click="submitRequest">提交发布申请</Button>
        </div>
        <label class="ct-frm-row"><span>审核意见</span><Input placeholder="批准或拒绝的理由" /></label>
        <div class="ct-ws-panel-foot">
          <Button @click="review(true)">批准</Button>
          <Button @click="review(false)">拒绝</Button>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'addresses' }">
        <div v-for="d in app.deployments" :key="d.id" class="ct-ws-row">
          <strong>{{ d.env === 'test' ? '测试' : '正式' }} · {{ d.enterprise }} · {{ d.version }}</strong>
          <Tag v-if="!d.active" tone="blue">历史</Tag>
          <span class="ct-ws-url">https://portal.example.com/{{ app.code }}/{{ d.env }}</span>
          <Button variant="text" @click="message.success('访问地址已复制')">复制地址</Button>
          <Button variant="text" @click="emit('notice', '页面地址', '页面级访问地址在「访问与体验」里按页面给出。')">页面地址</Button>
          <Button v-if="d.env === 'production' && d.active" variant="text" @click="emit('notice', '准备上架', '上架只复制已部署快照说明，不改动当前正式部署。')">
            准备上架
          </Button>
        </div>
        <Empty v-if="!app.deployments.length" title="尚未形成测试或正式部署" />
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab !== 'test' && tab !== 'production' && tab !== 'addresses' }">
        <div class="ct-ws-panel-foot">
          <Button @click="runChecks">重新执行检查</Button>
        </div>
        <Alert
          v-if="checkedOnce"
          :tone="blockedCount ? 'danger' : 'success'"
          :title="blockedCount ? `存在 ${blockedCount} 项阻断，不得生成固定候选` : '阻断项全部通过，可生成固定候选并部署测试'"
        />
        <div v-for="item in checks" :key="item.id" class="ct-ws-row">
          <Tag :tone="item.level === '阻断' ? 'red' : 'amber'">{{ item.level }}</Tag>
          <strong>{{ item.id }} {{ item.name }}</strong>
          <Tag :tone="item.ok ? 'green' : 'red'">{{ item.ok ? '通过' : '不通过' }}</Tag>
          <span class="ct-ws-hint">{{ item.detail }}</span>
        </div>
      </div>
      </div>
    </div>
    <Empty v-else title="先选择一个应用" />
  </Modal>
</template>
