<script setup lang="ts">
/** 草稿命名（原型 `components/DraftNameDialog.vue`）：一个必填名称 + 取消 / 保存草稿。 */
import { ref, watch } from 'vue'
import { Button, Input, Modal, message } from '@jiaotongbang/ds-vue'

const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(
  defineProps<{
    initialName?: string
    deploymentId?: string
  }>(),
  { initialName: '', deploymentId: '' },
)
const emit = defineEmits<{ confirmed: [name: string] }>()

const name = ref(props.initialName)
const error = ref('')

watch(open, (v) => {
  if (v) {
    name.value = props.initialName
    error.value = ''
  }
})

function confirm() {
  const value = name.value.trim()
  if (!value) {
    error.value = '草稿名称必填'
    return
  }
  if (value.length > 60) {
    error.value = '不超过 60 字'
    return
  }
  emit('confirmed', value)
  open.value = false
  message.success('草稿已保存')
}
</script>

<template>
  <Modal
    v-model:open="open"
    :title="deploymentId ? '基于固定版本建立独立草稿' : '修改草稿名称'"
    size="sm"
    
  >
    <div class="ct-frm">
      <label class="ct-frm-row">
        <span>草稿名称<em>*</em></span>
        <Input v-model="name" :max-length="60" placeholder="例如：V1.4 主设计草稿" />
      </label>
      <p v-if="error" class="ct-frm-error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <Button @click="open = false">取消</Button>
      <Button variant="primary" @click="confirm">保存草稿</Button>
    </template>
  </Modal>
</template>
