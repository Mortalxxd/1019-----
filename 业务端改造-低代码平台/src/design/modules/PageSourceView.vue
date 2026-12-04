<script setup lang="ts">
/**
 * 源码视图（对齐原型 `资源/page-code.js` 的 PageCodeEditor）：
 * 页面 HTML 与可视化配置分别保留；启用后使用端渲染这段 HTML，数据调用必须选自已登记 API。
 */
import { computed, ref } from 'vue'
import { Button, Checkbox, Icon, Select, Textarea } from '@jiaotongbang/ds-vue'
import { PAGE_CODE_EXAMPLE, type StudioPage } from '../data/pageDesignData'

const props = defineProps<{
  page: StudioPage
  apis: { id: string; name: string }[]
}>()

const emit = defineEmits<{ update: [page: StudioPage] }>()

const MAX_HTML = 300000

const saved = props.page.frontendCode
const enabled = ref(saved?.enabled ?? false)
const apiIds = ref<string[]>(saved?.apiIds ?? [])
const html = ref(saved?.html ?? PAGE_CODE_EXAMPLE)
const error = ref('')
const preview = ref(false)
const savedAt = ref('')

const sizes = computed(() => `${html.value.length} / ${MAX_HTML} 字符`)

const apiOptions = computed(() => [
  { label: '选择已登记的 API', value: '' },
  ...props.apis
    .filter((api) => !apiIds.value.includes(api.id))
    .map((api) => ({ label: `${api.name} · ${api.id}`, value: api.id })),
])

function validate(): string[] {
  const issues: string[] = []
  if (props.page.type === 'workflow') {
    issues.push('流程页面保留系统表单与办理操作，专用前端请新建普通表单页面并通过事件关联流程')
  }
  if (!html.value.trim()) issues.push('请填写页面 HTML 代码')
  if (html.value.length > MAX_HTML) issues.push(`页面代码最多 ${MAX_HTML} 字符`)
  const missing = apiIds.value.filter((id) => !props.apis.some((api) => api.id === id))
  if (missing.length) issues.push(`引用的 API 不存在或已停用：${missing.join('、')}`)
  return issues
}

function apply() {
  const issues = validate()
  if (issues.length) {
    error.value = issues.join('；')
    return
  }
  error.value = ''
  emit('update', {
    ...props.page,
    frontendCode: { enabled: enabled.value, html: html.value, apiIds: apiIds.value },
    settings: enabled.value ? { ...props.page.settings, hideSubmit: true } : props.page.settings,
  })
  savedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function loadExample() {
  if (html.value.trim() && html.value !== PAGE_CODE_EXAMPLE && !window.confirm('替换编辑区代码？已保存的版本不受影响。')) {
    return
  }
  html.value = PAGE_CODE_EXAMPLE
}

function addApi(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  if (next && !apiIds.value.includes(next)) apiIds.value = [...apiIds.value, next]
}

function removeApi(id: string) {
  apiIds.value = apiIds.value.filter((item) => item !== id)
}

function apiName(id: string): string {
  return props.apis.find((api) => api.id === id)?.name ?? id
}

const previewDoc = computed(
  () => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; media-src blob: data:; font-src data:; connect-src 'none'"><script>
window.Platform = {
  context: async () => ({ app: '运输企业人事管理', page: ${JSON.stringify(props.page.name)}, env: '开发环境', note: '本地演示，未接入真实平台服务' }),
  callApi: async (apiId) => ({ status: 'success', apiId, note: '本地模拟，未发送真实请求' }),
  query: async (operationId) => ({ status: 'unknown', operationId }),
  navigate: async (pageId) => { throw new Error('本地演示不支持页面跳转：' + pageId) },
  file: async () => { throw new Error('本地演示不提供文件服务') },
  downloadText: async () => { throw new Error('本地演示不提供下载服务') },
  downloadFile: async () => { throw new Error('本地演示不提供下载服务') }
};
<\/script>${html.value}`,
)
</script>

<template>
  <div class="ct-page-code">
    <section class="ct-code-card">
      <header class="ct-code-head">
        <div>
          <h3>页面代码</h3>
          <p>页面代码和可视化配置分别保留；启用后，使用端呈现这里的 HTML。数据调用须选择已登记 API。</p>
        </div>
        <span class="ct-code-size">{{ sizes }}</span>
      </header>

      <Checkbox
        label="此页面由前端代码呈现"
        :model-value="enabled"
        @update:model-value="(next: boolean) => (enabled = next)"
      />

      <div class="ct-field">
        <span class="ct-field-label">允许调用的 API</span>
        <Select
          aria-label="允许调用的 API"
          placeholder="选择已登记的 API"
          model-value=""
          :options="apiOptions"
          @update:model-value="addApi"
        />
        <div class="ct-code-chips">
          <span v-for="id in apiIds" :key="id" class="ct-code-chip">
            {{ apiName(id) }}
            <button type="button" :aria-label="`移除 ${id}`" @click="removeApi(id)">
              <Icon name="x" :size="12" />
            </button>
          </span>
          <span v-if="apiIds.length === 0" class="ct-hint">
            尚未选择 API；页面里调用未登记的 API 会被拒绝
          </span>
        </div>
      </div>

      <div class="ct-field">
        <span class="ct-field-label">页面 HTML 源码</span>
        <Textarea
          aria-label="页面 HTML 源码"
          class="ct-code-input"
          :rows="18"
          :model-value="html"
          @update:model-value="(next: string) => { html = next; savedAt = '' }"
        />
      </div>

      <div class="ct-code-actions">
        <Button variant="tertiary" @click="loadExample">载入最小示例</Button>
        <Button variant="tertiary" @click="preview = !preview">
          {{ preview ? '收起运行预览' : '运行预览' }}
        </Button>
        <Button variant="primary" @click="apply">应用页面代码</Button>
      </div>

      <p v-if="error" class="ct-model-error" role="alert">{{ error }}</p>
      <p v-else-if="savedAt" class="ct-hint">已于 {{ savedAt }} 应用到草稿</p>
    </section>

    <section v-if="preview" class="ct-code-card">
      <header class="ct-code-head">
        <div>
          <h3>运行预览</h3>
          <p>在沙箱 iframe 中执行这段 HTML；Platform 接口为本地模拟，不会访问真实服务。</p>
        </div>
      </header>
      <iframe class="ct-code-frame" :title="`${page.name} 运行预览`" sandbox="allow-scripts" :srcdoc="previewDoc" />
    </section>
  </div>
</template>

<style scoped>
.ct-page-code {
  display: grid;
  gap: var(--space-4);
  flex: 1;
  min-height: 0;
  padding: var(--space-4) var(--space-5) var(--space-6);
  overflow: auto;
}

.ct-code-card {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-5);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-code-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-code-head h3 {
  margin: 0 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-code-head p {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-code-size {
  flex: 0 0 auto;
  color: var(--color-text-4);
  font-size: var(--font-size-caption);
  font-variant-numeric: tabular-nums;
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-code-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-code-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  height: 26px;
  padding: 0 var(--space-2);
  border: 1px solid var(--color-primary-border-subtle);
  border-radius: var(--radius-sm);
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
  font-size: var(--font-size-caption);
}

.ct-code-chip button {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  opacity: 0.6;
  cursor: pointer;
}

.ct-code-chip button:hover {
  opacity: 1;
}

.ct-code-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
}

.ct-code-frame {
  width: 100%;
  min-height: 420px;
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-model-error {
  margin: 0;
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
}

.ct-code-input :deep(textarea) {
  border-color: var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-deep);
  color: var(--color-on-solid-text-strong);
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
  tab-size: 2;
}
</style>
