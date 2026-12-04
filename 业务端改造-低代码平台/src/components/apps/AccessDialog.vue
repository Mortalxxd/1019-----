<script setup lang="ts">
/**
 * 访问与体验（原型 `components/AccessExperienceDialog.vue`，860px 宽）。
 * 3 个页签：正式应用 / 测试应用 / 门户预览；正式与测试共用一套「企业与版本 → 元信息 →
 * 打开位置 → 访问地址 → 可访问功能」，门户预览是只读整站预览。
 */
import { computed, ref } from 'vue'
import { Button, Empty, Input, Modal, Select, Tabs, message } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ app: WsApp | null }>()
const emit = defineEmits<{
  release: [app: WsApp]
  preview: [app: WsApp]
  notice: [title: string, message: string]
}>()

const TABS = [
  { key: 'production', label: '正式应用' },
  { key: 'test', label: '测试应用' },
  { key: 'preview', label: '门户预览' },
]
const mode = ref('preview')

const selected = ref('')
const pageId = ref('')
const previewVersion = ref('design')

const rows = computed(() =>
  (props.app?.deployments ?? []).filter((d) => (mode.value === 'production' ? d.env === 'production' : d.env === 'test')),
)
const current = computed(() => rows.value.find((r) => r.id === selected.value) ?? rows.value[0] ?? null)
const pages = computed(() => props.app?.pages ?? [])

const address = computed(() => {
  if (!props.app || !current.value) return ''
  const page = pageId.value ? `/${pageId.value}` : ''
  return `https://portal.example.com/${props.app.code}${page}?env=${current.value.env}`
})

function copyAddress() {
  message.success('访问地址已复制')
}

function openRuntime() {
  message.info(`已在新标签打开${mode.value === 'test' ? '测试' : '正式'}应用（示意）`)
}

function openPage() {
  message.info('已在新标签打开该页面（示意）')
}

function openPreview() {
  emit('preview', props.app as WsApp)
}

function copyPreview() {
  message.success('预览地址已复制')
}
</script>

<template>
  <Modal v-model:open="open" title="访问与体验" size="lg" :footer="false">
    <div v-if="app" class="ct-ws-panel">
      <Tabs v-model="mode" :items="TABS" aria-label="应用访问方式" />

      <div class="ct-ws-panels">
      <div class="ct-ws-panel" :class="{ 'is-active': mode === 'production' || mode === 'test' }">
        <Empty
          v-if="!rows.length"
         
          :title="mode === 'production' ? '尚无可用正式部署' : '尚无可用测试部署'"
          description="设计中的应用可先用「门户预览」进入真运行态。"
        >
          <template #extra>
            <div class="ct-ws-empty-actions">
              <Button @click="emit('preview', app)">打开当前设计运行态</Button>
              <Button variant="primary" @click="emit('release', app)">管理发布与部署</Button>
            </div>
          </template>
        </Empty>

        <template v-else>
          <label class="ct-frm-row">
            <span>企业与版本</span>
            <Select
              v-model="selected"
              :options="rows.map((r) => ({ value: r.id, label: `${r.enterprise} · ${r.version} · ${r.env === 'production' ? '正式' : '测试'}` }))"
            />
          </label>
          <div v-if="current" class="ct-ws-panel">
            <dl class="ct-ws-meta">
              <div><dt>企业</dt><dd>{{ current.enterprise }}</dd></div>
              <div><dt>固定版本</dt><dd>{{ current.version }}</dd></div>
              <div><dt>部署状态</dt><dd>已部署 · {{ mode === 'production' ? '正式环境' : '测试环境' }}</dd></div>
              <div><dt>部署时间</dt><dd>{{ current.at || '未记录' }}</dd></div>
            </dl>
            <label class="ct-frm-row">
              <span>打开位置</span>
              <Select
                v-model="pageId"
                :options="[{ value: '', label: '应用门户首页' }, ...pages.map((p) => ({ value: p.id, label: p.name }))]"
              />
            </label>
            <label class="ct-frm-row">
              <span>访问地址</span>
              <Input :model-value="address" read-only aria-label="访问地址" />
            </label>
            <div class="ct-ws-panel-foot">
              <Button variant="text" @click="openRuntime">
                {{ mode === 'test' ? '新标签打开测试应用' : '新标签打开正式应用' }}
              </Button>
              <Button @click="copyAddress">复制访问地址</Button>
            </div>

            <h3>可访问功能 <span class="ct-panel-count">{{ pages.length }} 个页面</span></h3>
            <div v-for="p in pages" :key="p.id" class="ct-ws-row">
              <strong>{{ p.name }}</strong>
              <Button variant="text" @click="openPage">打开页面</Button>
            </div>
            <Empty v-if="!pages.length" title="暂无获权业务页面" />

            <div v-if="mode === 'production'" class="ct-ws-panel-foot">
              <span class="ct-ws-hint">将当前固定版本交给运营配置商品和套餐</span>
              <Button @click="message.success('已导出运营交付包（示意）')">导出运营交付包</Button>
            </div>
          </div>
        </template>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': mode !== 'production' && mode !== 'test' }">
        <h3>完整门户 · 只读预览</h3>
        <label class="ct-frm-row">
          <span>预览版本</span>
          <Select
            v-model="previewVersion"
            :options="[
              { value: 'design', label: '当前已保存设计' },
              ...(app.deployments ?? []).map((d) => ({
                value: d.id,
                label: `${d.enterprise} · ${d.version} · ${d.env === 'production' ? '正式' : '测试'}固定版本${d.active ? '' : '（历史）'}`,
              })),
            ]"
          />
        </label>
        <label v-if="pages.length" class="ct-frm-row">
          <span>打开位置</span>
          <Select
            v-model="pageId"
            :options="[{ value: '', label: '应用门户首页' }, ...pages.map((p) => ({ value: p.id, label: p.name }))]"
          />
        </label>
        <div class="ct-ws-panel-foot">
          <Button variant="text" @click="openPreview">新标签打开门户预览</Button>
          <Button @click="copyPreview">复制预览地址</Button>
        </div>
        <p class="ct-ws-hint">预览是只读的：不起新实例、不改部署、不写业务数据。</p>
      </div>
      </div>
    </div>
    <Empty v-else title="先选择一个应用" />
  </Modal>
</template>
