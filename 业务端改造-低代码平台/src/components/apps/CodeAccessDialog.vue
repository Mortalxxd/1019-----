<script setup lang="ts">
/**
 * 代码扩展与独立应用接入（原型 `components/CodeAccessDialog.vue`，1260px 宽）。
 * 4 个页签：页面与代码的关系 / 逻辑扩展 / 统一应用交付声明 / 接入检查。
 * 原型的「执行本地试算」是前端沙箱；本交付件只回显输入，不执行用户代码。
 */
import { ref } from 'vue'
import { Button, CheckboxGroup, Empty, Icon, Input, Modal, Select, Tabs, Tag, Textarea, message } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ app: WsApp | null }>()
const emit = defineEmits<{ release: [app: WsApp] }>()

const TABS = [
  { key: 'page', label: '页面与代码' },
  { key: 'logic', label: '逻辑扩展' },
  { key: 'manifest', label: '交付声明' },
  { key: 'check', label: '接入检查' },
]
const tab = ref('page')

const isCode = () => props.app?.developmentMode === 'code'

const extension = ref({ mode: 'component', resource: 'vehicle-risk-card' })
const logicCode = ref("export default function enrich(input) {\n  return { ...input, riskLevel: 'medium' }\n}")
const logicInput = ref('{ "vehicleNo": "浙A12345" }')
const logicOutput = ref('')

const manifest = ref({
  name: '',
  version: '',
  kind: 'lowcode',
  entry: '',
  entrySource: '',
  domain: 'same-domain',
  maintenance: 'source',
})

const checks = ref([
  { value: 'entry', label: '已提供运行入口（必填）' },
  { value: 'manifest', label: '交付声明已固化' },
  { value: 'domain', label: '运行域与门户一致' },
  { value: 'auth', label: '已确认单点登录方式' },
])
const done = ref<string[]>(['entry'])

function saveWith(label: string) {
  message.success(`${label}已保存`)
}

function runLogic() {
  logicOutput.value = `// 本交付件不执行用户代码，仅回显输入\n${logicInput.value}`
  message.info('已回显输入；真实试算在业务端本地沙箱执行')
}

function exportLogic() {
  message.success('已导出代码（示意）')
}
</script>

<template>
  <Modal v-model:open="open" title="代码扩展与独立应用接入" size="xl" :footer="false">
    <div v-if="app" class="ct-ws-panel">
      <div class="ct-ws-hero">
        <span class="app-icon" :class="`is-${app.toneName}`">
          <Icon name="code" :size="20" />
        </span>
        <div>
          <Tag :tone="isCode() ? 'purple' : 'blue'">{{ isCode() ? '独立代码应用' : '低代码＋人工扩展' }}</Tag>
          <h2>{{ app.name }} · 代码接入</h2>
        </div>
        <Tag tone="blue">本地开发验证</Tag>
      </div>

      <Tabs v-model="tab" :items="TABS" aria-label="代码接入页签" />

      <div class="ct-ws-panels">
      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'page' }">
        <div class="ct-ws-grid2">
          <div class="stack-tight">
            <h3>页面与代码的关系</h3>
            <template v-if="!isCode()">
              <label class="ct-frm-row">
                <span>维护方式</span>
                <Select
                  v-model="extension.mode"
                  :options="[
                    { value: 'component', label: '可视化页面引用代码组件' },
                    { value: 'source', label: '整个页面由源码维护' },
                  ]"
                />
              </label>
              <label class="ct-frm-row">
                <span>已注册组件</span>
                <Select v-model="extension.resource" :options="[{ value: 'vehicle-risk-card', label: '车辆风险研判卡 · Vue 3' }]" />
              </label>
            </template>
            <p v-else class="ct-ws-hint">独立代码应用：整站由源码维护，页面只做挂载与路由。</p>
          </div>
          <div class="stack-tight">
            <h3>说明</h3>
            <p class="ct-ws-hint">
              代码扩展只接管页面里的具体能力，权限、菜单、发布仍走低代码平台；接入声明固化后才允许发布。
            </p>
          </div>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'logic' }">
        <div class="ct-ws-grid2">
          <div class="stack-tight">
            <h3>逻辑扩展 · 人工拥有</h3>
            <Textarea v-model="logicCode" :rows="12" aria-label="逻辑扩展代码" />
            <div class="ct-ws-panel-foot">
              <Button variant="primary" @click="saveWith('独立代码')">保存独立代码</Button>
              <Button @click="exportLogic">导出代码</Button>
            </div>
          </div>
          <div class="stack-tight">
            <h3>输入与结果</h3>
            <label class="ct-frm-row">
              <span>合成输入 JSON</span>
              <Textarea v-model="logicInput" :rows="5" aria-label="合成输入" />
            </label>
            <div class="ct-ws-panel-foot">
              <Button variant="primary" @click="runLogic">执行本地试算</Button>
            </div>
            <pre class="ct-ws-code">{{ logicOutput || '执行后展示实际返回值' }}</pre>
          </div>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'manifest' }">
        <h3>统一应用交付声明</h3>
        <div class="ct-ws-grid2">
          <label class="ct-frm-row"><span>应用ID</span><Input :model-value="app.id" read-only aria-label="应用ID" /></label>
          <label class="ct-frm-row"><span>应用名称</span><Input v-model="manifest.name" :placeholder="app.name" /></label>
          <label class="ct-frm-row"><span>不可变版本</span><Input v-model="manifest.version" placeholder="例如 1.4.0" /></label>
          <label class="ct-frm-row">
            <span>开发形态</span>
            <Select
              v-model="manifest.kind"
              :options="[
                { value: 'lowcode', label: '低代码' },
                { value: 'hybrid', label: '混合开发' },
                { value: 'code', label: '独立代码应用' },
              ]"
            />
          </label>
          <label class="ct-frm-row">
            <span>运行入口<em>*</em></span>
            <Input v-model="manifest.entry" placeholder="例如 /apps/fleet-risk/index.html" />
          </label>
          <label class="ct-frm-row">
            <span>入口来源</span>
            <Select
              v-model="manifest.entrySource"
              :options="[
                { value: '', label: '未指定' },
                { value: 'repo', label: '代码仓库构建产物' },
                { value: 'upload', label: '上传包' },
              ]"
            />
          </label>
          <label class="ct-frm-row">
            <span>运行域</span>
            <Select
              v-model="manifest.domain"
              :options="[
                { value: 'same-domain', label: '同域门户' },
                { value: 'subdomain', label: '子域' },
              ]"
            />
          </label>
          <label class="ct-frm-row">
            <span>维护方式</span>
            <Select
              v-model="manifest.maintenance"
              :options="[
                { value: 'source', label: '独立源码' },
                { value: 'extension', label: '扩展组件' },
              ]"
            />
          </label>
        </div>
        <div class="ct-ws-panel-foot">
          <Button @click="saveWith('交付声明')">固化交付声明</Button>
          <Button variant="primary" @click="emit('release', app)">前往应用发布</Button>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab !== 'page' && tab !== 'logic' && tab !== 'manifest' }">
        <h3>接入检查</h3>
        <CheckboxGroup v-model="done" :options="checks" />
        <div class="ct-ws-panel-foot">
          <Button variant="primary" @click="saveWith('检查单')">保存检查单</Button>
        </div>
      </div>
      </div>
    </div>
    <Empty v-else title="先选择一个应用" />
  </Modal>
</template>
