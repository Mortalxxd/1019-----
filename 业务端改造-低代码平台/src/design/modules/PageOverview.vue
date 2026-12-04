<script setup lang="ts">
/** 页面预览态：左预览 + 右页面信息/业务链路，对齐原型 `.page-overview`。 */
import { computed } from 'vue'
import { Button, Icon, Steps, Tabs, Tag } from '@jiaotongbang/ds-vue'
import { PAGE_TYPE_DESC, PAGE_TYPE_LABEL, type StudioPage } from '../data/pageDesignData'
import FormPaper from './FormPaper.vue'

const props = defineProps<{
  page: StudioPage
  device: 'desktop' | 'mobile'
}>()

const emit = defineEmits<{
  device: [device: 'desktop' | 'mobile']
  edit: []
  delete: []
  convert: []
  preview: []
  'configure-flow': []
}>()

const chain = computed(() => props.page.nodes.filter((node) => node.type !== 'start' && node.type !== 'end'))

const editLabel = computed(() => {
  if (props.page.type === 'workflow') return '编辑流程页面'
  if (props.page.type === 'form') return '编辑表单'
  if (props.page.type === 'screen') return '编辑大屏'
  return '查看历史配置'
})

const deviceItems = [
  { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC 预览' },
  { key: 'mobile', icon: 'device-mobile', ariaLabel: '手机预览' },
]

const stepItems = computed(() =>
  chain.value.map((node) => ({
    title: node.name,
    description: node.actor || '系统按配置处理',
  })),
)

function pickDevice(key: string) {
  emit('device', key === 'mobile' ? 'mobile' : 'desktop')
}
</script>

<template>
  <div class="ct-page-workspace">
    <div class="ct-page-ws-head">
      <div>
        <h2 class="ct-page-ws-title">
          {{ page.name }}
          <Tag class="ct-page-type" :tone="page.type === 'workflow' ? 'purple' : 'blue'">
            {{ PAGE_TYPE_LABEL[page.type] }}
          </Tag>
        </h2>
        <p class="ct-page-ws-desc">{{ PAGE_TYPE_DESC[page.type] }}</p>
      </div>
      <div class="ct-head-actions">
        <Button v-if="page.type !== 'system'" variant="text" tone="danger" @click="emit('delete')">
          删除页面
        </Button>
        <Button v-if="page.type === 'form'" variant="tertiary" @click="emit('convert')">转为流程页面</Button>
        <Button variant="primary" @click="emit('edit')">
          <Icon name="edit" :size="14" />
          {{ editLabel }}
        </Button>
      </div>
    </div>

    <div class="ct-overview">
      <div class="ct-overview-preview">
        <div class="ct-preview-toolbar">
          <span class="ct-preview-label">
            <span class="ct-green-dot" aria-hidden="true" />
            页面预览
          </span>
          <Tabs
            variant="segment"
            aria-label="预览终端"
            :items="deviceItems"
            :model-value="device"
            @update:model-value="pickDevice"
          />
          <Button variant="text" size="small" @click="emit('preview')">
            <Icon name="eye" :size="14" />
            交互预览
          </Button>
        </div>

        <div class="ct-preview-stage">
          <FormPaper :page="page" mode="preview" :device="device" />
        </div>
      </div>

      <aside class="ct-page-summary" aria-label="页面信息与业务链路">
        <h3>页面信息</h3>
        <dl>
          <div>
            <dt>页面版本</dt>
            <dd>{{ page.pageVersion }}</dd>
          </div>
          <div v-if="page.type === 'workflow'">
            <dt>流程版本</dt>
            <dd>{{ page.flowVersion }}</dd>
          </div>
          <div>
            <dt>绑定模型</dt>
            <dd>{{ page.modelName }}</dd>
          </div>
          <div>
            <dt>目标终端</dt>
            <dd>PC · 移动端</dd>
          </div>
        </dl>

        <div class="ct-summary-divider" />

        <h3>业务链路</h3>
        <Steps type="dot" direction="vertical" :current="chain.length" :items="stepItems" />
        <button v-if="page.type === 'workflow'" type="button" class="ct-link-button" @click="emit('configure-flow')">
          配置流程 <span aria-hidden="true">→</span>
        </button>

        <div class="ct-summary-tip">
          <Icon name="shield" :size="14" />
          <span>页面权限与办理节点共同约束字段和动作。</span>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.ct-page-workspace {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0;
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-page-ws-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex: none;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5) var(--space-3);
}

.ct-page-ws-title {
  margin: 0 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
}

.ct-page-type {
  margin-left: var(--space-2);
  vertical-align: middle;
}

.ct-page-ws-desc {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-head-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-overview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 288px;
  flex: 1;
  min-height: 0;
}

.ct-overview-preview {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.ct-preview-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-preview-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-green-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-success-solid);
}

.ct-preview-toolbar > :last-child {
  margin-left: auto;
}

.ct-preview-stage {
  flex: 1 1 auto;
  display: flex;
  justify-content: center;
  min-height: 0;
  padding: var(--space-5) var(--space-5) var(--space-6);
  overflow: auto;
}

.ct-page-summary {
  padding: var(--space-4) var(--space-5);
  overflow: auto;
  border-left: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-page-summary h3 {
  margin: 0 0 var(--space-2);
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-page-summary dl {
  margin: 0;
  font-size: var(--font-size-caption);
}

.ct-page-summary dl > div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1) 0;
}

.ct-page-summary dt {
  flex: none;
  color: var(--color-text-3);
}

.ct-page-summary dd {
  margin: 0;
  color: var(--color-text-1);
  overflow-wrap: anywhere;
  text-align: right;
}

.ct-summary-divider {
  height: 1px;
  margin: var(--space-4) 0;
  background: var(--color-fill-2);
}

.ct-link-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary-text);
  font-size: var(--font-size-caption);
  cursor: pointer;
}

.ct-link-button:hover {
  text-decoration: underline;
}

.ct-summary-tip {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin-top: var(--space-4);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* 容器已自己画通栏线，页签自身的下边框必须关掉，否则两条线叠成一深一浅 */
.ct-preview-toolbar :deep(.tabs) {
  border-bottom: 0;
}
</style>
