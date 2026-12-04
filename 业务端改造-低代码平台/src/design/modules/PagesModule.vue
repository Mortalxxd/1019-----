<script setup lang="ts">
/**
 * 页面管理模块（对应外壳 `tab === 'pages'`）。
 *
 * 三分支共用一份页面草稿：页面目录 + 页面概览 / 页面编辑器 / 大屏设计工作区。
 * 组件库、属性面板、页面设置、源码视图各自拆成独立 SFC，这里只管数据与流转。
 */
import { computed, ref, watch } from 'vue'
import { Button, Icon, message } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import { clonePages, screenPageOf, STUDIO_PAGES, type StudioPage } from '../data/pageDesignData'
import { screenEmpty, screenTemplate, type ScreenDoc } from '../data/screen/screenData'
import { API_SEED } from '../data/apiManageData'
import { flowFromPage, seedFlows, type StudioFlow } from '../data/flowDesignData'
import PageTree from './PageTree.vue'
import PageOverview from './PageOverview.vue'
import PageEditor from './PageEditor.vue'
import PageDialogs from './PageDialogs.vue'
import ScreenStudio from './ScreenStudio.vue'

interface PageFormValue {
  id?: string
  name: string
  group: string
  type: StudioPage['type']
  createPath: 'blank' | 'reuse' | 'standard' | 'excel'
  reuseModelId: string
}

const props = defineProps<{ app: ProtoApp }>()
const emit = defineEmits<{ dirty: []; saved: [] }>()

const DEFAULT_GROUP = '业务办理'

function initialPages(app: ProtoApp): StudioPage[] {
  return app.tags[0] === '数据大屏' ? [screenPageOf('page-screen-home', '总览')] : clonePages(STUDIO_PAGES)
}

function initialScreen(app: ProtoApp): ScreenDoc {
  return app.tags[0] === '数据大屏'
    ? screenTemplate(app.id === 'district-screen' ? 'county' : 'enterprise', app.title)
    : screenEmpty()
}

function pageRefOf(page: StudioPage) {
  return { id: page.id, name: page.name, type: page.type, fields: page.fields }
}

function initialFlows(): StudioFlow[] {
  const initial = clonePages(STUDIO_PAGES)
  const seeded = seedFlows(initial.map(pageRefOf))
  const extra = initial
    .filter((page) => page.type === 'workflow' && !seeded.some((flow) => flow.ownerPageId === page.id))
    .map(flowFromPage)
  return [...seeded, ...extra]
}

const pages = ref<StudioPage[]>(initialPages(props.app))
const screen = ref<ScreenDoc>(initialScreen(props.app))
const flows = ref<StudioFlow[]>(initialFlows())
const history = ref<StudioPage[][]>([])
const future = ref<StudioPage[][]>([])
const selectedId = ref(pages.value[0]?.id ?? '')
const query = ref('')
const editing = ref(false)
const device = ref<'desktop' | 'mobile'>('desktop')

const formValue = ref<PageFormValue | null>(null)
const removeTarget = ref<StudioPage | null>(null)
const convertTarget = ref<StudioPage | null>(null)
const previewTarget = ref<StudioPage | null>(null)

const selected = computed(() => pages.value.find((page) => page.id === selectedId.value) ?? pages.value[0] ?? null)
const groups = computed(() => [...new Set(pages.value.map((page) => page.group))])
const currentFlow = computed(() => flows.value.find((flow) => flow.ownerPageId === selected.value?.id))
const apis = computed(() => API_SEED.map((api) => ({ id: api.id, name: api.name })))

watch(
  () => props.app.id,
  () => {
    pages.value = initialPages(props.app)
    screen.value = initialScreen(props.app)
    flows.value = initialFlows()
    history.value = []
    future.value = []
    selectedId.value = pages.value[0]?.id ?? ''
    query.value = ''
    editing.value = false
  },
)

function commit(next: StudioPage[]) {
  history.value = [...history.value, pages.value]
  future.value = []
  pages.value = next
  emit('dirty')
}

function saveDraft() {
  emit('saved')
  message.success('草稿已保存')
}

function undo() {
  if (!history.value.length) return
  future.value = [pages.value, ...future.value]
  pages.value = history.value[history.value.length - 1]
  history.value = history.value.slice(0, -1)
  emit('dirty')
}

function redo() {
  if (!future.value.length) return
  history.value = [...history.value, pages.value]
  pages.value = future.value[0]
  future.value = future.value.slice(1)
  emit('dirty')
}

function updatePage(next: StudioPage) {
  commit(pages.value.map((page) => (page.id === next.id ? next : page)))
}

function openEditor() {
  const target = selected.value
  if (!target) return
  if (target.type === 'screen') {
    screen.value = screen.value.pages.some((item) => item.id === target.id)
      ? screen.value
      : {
          ...screen.value,
          pages: [...screen.value.pages, { id: target.id, name: target.name, components: [] }],
        }
  }
  editing.value = true
}

function openCreate() {
  formValue.value = {
    name: '',
    group: DEFAULT_GROUP,
    type: 'workflow',
    createPath: 'blank',
    reuseModelId: '',
  }
}

function openEdit(page: StudioPage) {
  formValue.value = {
    id: page.id,
    name: page.name,
    group: page.group,
    type: page.type,
    createPath: 'blank',
    reuseModelId: '',
  }
}

function submitPageForm() {
  const value = formValue.value
  if (!value || !value.name.trim()) return
  const name = value.name.trim()

  if (value.id) {
    commit(
      pages.value.map((page) =>
        page.id === value.id ? { ...page, name, group: value.group || DEFAULT_GROUP } : page,
      ),
    )
    message.success('页面信息已更新')
    formValue.value = null
    return
  }

  const id = `page_${Date.now().toString(36)}`
  const created: StudioPage = {
    id,
    name,
    type: value.type,
    group: value.group || DEFAULT_GROUP,
    pageVersion: '未发布',
    flowVersion: '未发布',
    modelId: value.reuseModelId ? `reuse-${value.reuseModelId}` : '',
    modelName: value.reuseModelId || '尚未绑定',
    fields: [],
    nodes:
      value.type === 'workflow'
        ? [
            { name: '发起流程', type: 'start' },
            { name: '流程结束', type: 'end' },
          ]
        : [],
    settings: {
      titleMode: 'default',
      title: '',
      redirect: 'default',
      hideNav: false,
      notifications: true,
      print: false,
      dataEntry: 'manual',
      hideSubmit: false,
      workflowButtons: { submitLabel: '提交并发起流程', cancelLabel: '取消' },
    },
  }
  commit([...pages.value, created])
  if (created.type === 'workflow') flows.value = [...flows.value, flowFromPage(created)]
  if (created.type === 'screen') {
    screen.value = {
      ...screen.value,
      pages: [...screen.value.pages, { id, name, components: [] }],
    }
  }
  selectedId.value = id
  formValue.value = null
  editing.value = true
  message.success(`已创建「${name}」，请继续配置字段与流程`)
}

function confirmRemove() {
  const target = removeTarget.value
  if (!target) return
  const rest = pages.value.filter((page) => page.id !== target.id)
  commit(rest)
  flows.value = flows.value.filter((flow) => flow.ownerPageId !== target.id)
  if (selectedId.value === target.id) selectedId.value = rest[0]?.id ?? ''
  removeTarget.value = null
  editing.value = false
  message.success('已从草稿移除该页面')
}

function confirmConvert() {
  const target = convertTarget.value
  if (!target) return
  commit(
    pages.value.map((page) =>
      page.id === target.id
        ? { ...page, type: 'workflow' as const, settings: { ...page.settings, hideSubmit: false } }
        : page,
    ),
  )
  flows.value = flows.value.some((flow) => flow.ownerPageId === target.id)
    ? flows.value
    : [...flows.value, flowFromPage({ ...target, type: 'workflow' })]

  convertTarget.value = null
  message.success('已转为流程页面，并创建本页默认流程')
}

function renameGroup(from: string, to: string) {
  if (to === from) return
  if (groups.value.includes(to)) {
    message.warning('该分组名称已存在')
    return
  }
  commit(pages.value.map((page) => (page.group === from ? { ...page, group: to } : page)))
}

function deleteGroup(group: string) {
  if (group === DEFAULT_GROUP) {
    message.warning(`「${DEFAULT_GROUP}」为默认分组，页面回落到此组，不能删除`)
    return
  }
  commit(pages.value.map((page) => (page.group === group ? { ...page, group: DEFAULT_GROUP } : page)))
  message.success(`已删除分组「${group}」，组内页面回落到「${DEFAULT_GROUP}」`)
}

function selectPage(id: string) {
  selectedId.value = id
  editing.value = false
}

function applyFlowChange(updater: (flow: StudioFlow) => void) {
  const target = selected.value
  if (!target) return
  flows.value = flows.value.map((flow) => {
    if (flow.ownerPageId !== target.id) return flow
    const next = JSON.parse(JSON.stringify(flow)) as StudioFlow
    updater(next)
    return next
  })
  emit('dirty')
}

function requestRelease() {
  message.info('已切到「应用发布」，请在发布模块继续')
}
</script>

<template>
  <div class="ct-pages-module">
    <div v-if="!selected" class="ct-pages-empty">
      <span class="ct-pending-icon" aria-hidden="true">
        <Icon name="file" :size="22" />
      </span>
      <h2 class="ct-title">从第一张页面开始</h2>
      <p class="ct-desc">创建流程页面、表单页面或大屏页面，逐步搭建应用。</p>
      <Button variant="primary" @click="openCreate">新建页面</Button>
    </div>

    <ScreenStudio
      v-else-if="editing && selected.type === 'screen'"
      :app="app"
      :doc="screen"
      @dirty="emit('dirty')"
      @back="editing = false"
      @save="saveDraft"
      @release="requestRelease"
    />

    <PageEditor
      v-else-if="editing"
      :page="selected"
      :device="device"
      :can-undo="history.length > 0"
      :can-redo="future.length > 0"
      :apis="apis"
      :flow="currentFlow"
      @device="(next) => (device = next)"
      @back="editing = false"
      @undo="undo"
      @redo="redo"
      @preview="previewTarget = selected"
      @save="saveDraft"
      @release="requestRelease"
      @update="updatePage"
      @flow-change="applyFlowChange"
      @flow-saved="saveDraft"
    />

    <div v-else class="ct-pages-shell">
      <PageTree
        :pages="pages"
        :selected-id="selected.id"
        :query="query"
        @update:query="(next) => (query = next)"
        @select="selectPage"
        @create="openCreate"
        @edit="openEdit"
        @rename-group="renameGroup"
        @delete-group="deleteGroup"
      />
      <PageOverview
        :page="selected"
        :device="device"
        @device="(next) => (device = next)"
        @edit="openEditor"
        @delete="removeTarget = selected"
        @convert="convertTarget = selected"
        @preview="previewTarget = selected"
        @configure-flow="editing = true"
      />
    </div>

    <PageDialogs
      :form-value="formValue"
      :groups="groups"
      :remove-page="removeTarget"
      :convert-page="convertTarget"
      :preview-page="previewTarget"
      @update-form-value="(next) => (formValue = next)"
      @cancel-form="formValue = null"
      @submit-form="submitPageForm"
      @cancel-remove="removeTarget = null"
      @confirm-remove="confirmRemove"
      @cancel-convert="convertTarget = null"
      @confirm-convert="confirmConvert"
      @close-preview="previewTarget = null"
    />
  </div>
</template>

<style scoped>
.ct-pages-module {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: var(--space-4);
  overflow: hidden;
}

.ct-pages-shell {
  display: flex;
  flex: 1;
  gap: var(--space-4);
  min-height: 0;
}

.ct-pages-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  color: var(--color-text-2);
}

.ct-pending-icon {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
}

.ct-title {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-desc {
  margin: 0 0 var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}
</style>
