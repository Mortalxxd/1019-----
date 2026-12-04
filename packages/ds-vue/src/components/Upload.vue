<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'
import Progress from './Progress.vue'

/**
 * 数据录入 · 上传：不接后端，只做选择、校验与列表管理。
 * 超限文件仍然进列表但标红说明原因，比「静默丢弃」好排查。
 */
export interface UploadFile {
  uid: string
  name: string
  size: number
  status: 'uploading' | 'done' | 'error'
  percent: number
  /** 原始文件：需要读取内容的场景（如导入 GeoJSON）用它 */
  originFile?: File
}

const props = withDefaults(
  defineProps<{
    accept?: string
    multiple?: boolean
    maxSizeMB?: number
    maxCount?: number
    hint?: string
    modelValue?: UploadFile[]
    defaultValue?: UploadFile[]
  }>(),
  { multiple: false, maxSizeMB: 20, maxCount: 5, defaultValue: () => [] },
)

const emit = defineEmits<{ 'update:modelValue': [files: UploadFile[]]; change: [files: UploadFile[]] }>()

const inner = ref<UploadFile[]>(props.defaultValue)
const files = computed(() => props.modelValue ?? inner.value)
const over = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const summary = computed(
  () =>
    props.hint ??
    `支持 ${props.accept ?? '常见文档格式'}，单个不超过 ${props.maxSizeMB}MB，最多 ${props.maxCount} 个`,
)

function commit(next: UploadFile[]) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function addFiles(list: FileList | null) {
  if (!list) return
  const room = Math.max(0, props.maxCount - files.value.length)
  const picked = Array.from(list).slice(0, room)
  const next = picked.map<UploadFile>((file) => {
    const tooLarge = file.size > props.maxSizeMB * 1024 * 1024
    return {
      uid: `${file.name}-${file.size}-${Date.now()}`,
      name: file.name,
      size: file.size,
      status: tooLarge ? 'error' : 'done',
      percent: tooLarge ? 0 : 100,
      originFile: file,
    }
  })
  commit([...files.value, ...next])
}

function onPick(event: Event) {
  addFiles((event.target as HTMLInputElement).files)
  ;(event.target as HTMLInputElement).value = ''
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  over.value = false
  addFiles(event.dataTransfer?.files ?? null)
}
</script>

<template>
  <div class="ds-upload">
    <div
      :class="['ds-upload-drop', over ? 'is-over' : '']"
      role="button"
      tabindex="0"
      @click="inputRef?.click()"
      @keydown.enter="inputRef?.click()"
      @dragover.prevent="over = true"
      @dragleave="over = false"
      @drop="onDrop"
    >
      <Icon name="upload" :size="20" />
      <strong>点击或拖拽文件到此处上传</strong>
      <span>{{ summary }}</span>
      <input
        ref="inputRef"
        type="file"
        class="ds-upload-input"
        :accept="accept"
        :multiple="multiple"
        @change="onPick"
      />
    </div>
    <div v-if="files.length" class="ds-upload-list">
      <div
        v-for="file in files"
        :key="file.uid"
        :class="['ds-upload-item', file.status === 'error' ? 'is-error' : '']"
      >
        <Icon name="file" :size="14" />
        <span class="ds-upload-name">{{ file.name }}</span>
        <Progress v-if="file.status === 'uploading'" :percent="file.percent" :show-text="false" />
        <span v-else class="ds-upload-size">
          {{ file.status === 'error' ? `超出 ${maxSizeMB}MB` : formatSize(file.size) }}
        </span>
        <button
          type="button"
          class="ds-upload-remove"
          :aria-label="`移除 ${file.name}`"
          @click="commit(files.filter((item) => item.uid !== file.uid))"
        >
          <Icon name="x" :size="12" />
        </button>
      </div>
    </div>
  </div>
</template>
