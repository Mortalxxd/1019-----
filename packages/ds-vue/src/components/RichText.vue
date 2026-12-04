<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import Icon from '../icons/Icon.vue'

/**
 * 数据录入 · 富文本（Tiptap）。
 * 工具栏只用图标按钮，命令全部走编辑器自己的 transaction —— 不让调用方自己拼 HTML。
 * 值用 HTML 字符串进出：与业务端富文本字段的存储口径一致。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    /** 只读：能看不能改，工具栏整体禁用 */
    readOnly?: boolean
    /** 最少高度（像素） */
    minHeight?: number
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    placeholder: '在这里输入正文…',
    readOnly: false,
    minHeight: 180,
    ariaLabel: '富文本编辑器',
  },
)

const emit = defineEmits<{ 'update:modelValue': [html: string]; change: [html: string] }>()

const chars = ref(0)

const editor = useEditor({
  content: props.modelValue,
  editable: !props.readOnly,
  extensions: [
    StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    Underline,
    Link.configure({ openOnClick: false, autolink: true }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Placeholder.configure({ placeholder: props.placeholder }),
  ],
  editorProps: {
    attributes: { 'aria-label': props.ariaLabel, role: 'textbox', 'aria-multiline': 'true' },
  },
  onUpdate: ({ editor: instance }) => {
    const html = instance.getHTML()
    emit('update:modelValue', html)
    emit('change', html)
    updateStats(instance.getText())
  },
})

/** 中英混排下按「非空白字符数」算字数：中文一个字就是一个词，按空格切会把整段算成 1 */
function updateStats(text: string) {
  chars.value = text.replace(/\s/g, '').length
}

watch(
  () => props.modelValue,
  (next) => {
    if (!editor.value) return
    if (next === editor.value.getHTML()) return
    editor.value.commands.setContent(next, false)
    updateStats(editor.value.getText())
  },
)

watch(
  () => props.readOnly,
  (next) => editor.value?.setEditable(!next),
)

watch(
  () => editor.value,
  (instance) => {
    if (instance) updateStats(instance.getText())
  },
)

onBeforeUnmount(() => editor.value?.destroy())

function setLink() {
  const current = editor.value?.getAttributes('link').href as string | undefined
  const href = window.prompt('链接地址', current ?? 'https://')
  if (href === null) return
  if (!href.trim()) {
    editor.value?.chain().focus().extendMarkRange('link').unsetLink().run()
    return
  }
  editor.value?.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run()
}
</script>

<template>
  <div :class="['ds-rte', editor?.isFocused ? 'is-focused' : '', readOnly ? 'is-disabled' : '']">
    <div v-if="editor" class="ds-rte-toolbar" role="toolbar" :aria-label="`${ariaLabel}工具栏`">
      <div class="ds-rte-group">
        <button
          type="button"
          :class="['ds-rte-btn', 'is-wide', !readOnly && editor.isActive('heading', { level: 1 }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="一级标题"
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
        >
          H1
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', 'is-wide', !readOnly && editor.isActive('heading', { level: 2 }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="二级标题"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        >
          H2
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', 'is-wide', !readOnly && editor.isActive('heading', { level: 3 }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="三级标题"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        >
          H3
        </button>
      </div>

      <div class="ds-rte-group">
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('bold') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="加粗"
          :aria-pressed="editor.isActive('bold')"
          @click="editor.chain().focus().toggleBold().run()"
        >
          <Icon name="bold" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('italic') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="斜体"
          :aria-pressed="editor.isActive('italic')"
          @click="editor.chain().focus().toggleItalic().run()"
        >
          <Icon name="italic" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('underline') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="下划线"
          :aria-pressed="editor.isActive('underline')"
          @click="editor.chain().focus().toggleUnderline().run()"
        >
          <Icon name="underline" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('strike') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="删除线"
          :aria-pressed="editor.isActive('strike')"
          @click="editor.chain().focus().toggleStrike().run()"
        >
          <Icon name="strikethrough" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('code') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="行内代码"
          :aria-pressed="editor.isActive('code')"
          @click="editor.chain().focus().toggleCode().run()"
        >
          <Icon name="code" :size="15" />
        </button>
      </div>

      <div class="ds-rte-group">
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('bulletList') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="无序列表"
          @click="editor.chain().focus().toggleBulletList().run()"
        >
          <Icon name="list" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('orderedList') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="有序列表"
          @click="editor.chain().focus().toggleOrderedList().run()"
        >
          <Icon name="list-numbers" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('blockquote') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="引用"
          @click="editor.chain().focus().toggleBlockquote().run()"
        >
          <Icon name="blockquote" :size="15" />
        </button>
      </div>

      <div class="ds-rte-group">
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive({ textAlign: 'left' }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="左对齐"
          @click="editor.chain().focus().setTextAlign('left').run()"
        >
          <Icon name="align-left" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive({ textAlign: 'center' }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="居中"
          @click="editor.chain().focus().setTextAlign('center').run()"
        >
          <Icon name="align-center" :size="15" />
        </button>
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive({ textAlign: 'right' }) ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="右对齐"
          @click="editor.chain().focus().setTextAlign('right').run()"
        >
          <Icon name="align-right" :size="15" />
        </button>
      </div>

      <div class="ds-rte-group">
        <button
          type="button"
          :class="['ds-rte-btn', !readOnly && editor.isActive('link') ? 'is-active' : '']"
          :disabled="readOnly"
          aria-label="插入链接"
          @click="setLink"
        >
          <Icon name="link" :size="15" />
        </button>
        <button
          type="button"
          class="ds-rte-btn"
          :disabled="readOnly"
          aria-label="清除格式"
          @click="editor.chain().focus().unsetAllMarks().clearNodes().run()"
        >
          <Icon name="eraser" :size="15" />
        </button>
      </div>

      <div class="ds-rte-group">
        <button
          type="button"
          class="ds-rte-btn"
          :disabled="readOnly || !editor.can().undo()"
          aria-label="撤销"
          @click="editor.chain().focus().undo().run()"
        >
          <Icon name="arrow-back-up" :size="15" />
        </button>
        <button
          type="button"
          class="ds-rte-btn"
          :disabled="readOnly || !editor.can().redo()"
          aria-label="重做"
          @click="editor.chain().focus().redo().run()"
        >
          <Icon name="arrow-forward-up" :size="15" />
        </button>
      </div>
    </div>

    <div class="ds-rte-body" :style="{ minHeight: `${minHeight}px` }">
      <EditorContent :editor="editor" />
    </div>

    <div class="ds-rte-foot">
      <span>{{ chars }} 字</span>
      <span>{{ readOnly ? '只读' : '支持标题、列表、引用与链接' }}</span>
    </div>
  </div>
</template>
