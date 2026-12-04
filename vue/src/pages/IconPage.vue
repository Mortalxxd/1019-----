<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Icon from '@ds-vue/icons/Icon.vue'
import Input from '@ds-vue/components/Input.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Tabs from '@ds-vue/components/Tabs.vue'
import { ICON_CATEGORIES, PROJECT_ICONS, iconCategoryLabel } from '@ds-vue/icons/registry'

/**
 * 图标页：全部图形来自 src/icons 的唯一图标源，Vue 版通过 <Icon name="…" /> 使用。
 * 页面上只展示「长什么样 + 中文名 + 用在哪」，不列代码与参数。
 */
const keyword = ref('')
const category = ref('all')

const categories = computed(() => [
  { key: 'all', label: '全部', count: PROJECT_ICONS.length },
  ...ICON_CATEGORIES.map((item) => ({
    key: item.id,
    label: item.label,
    count: PROJECT_ICONS.filter((icon) => icon.category === item.id).length,
  })),
])

const shown = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return PROJECT_ICONS.filter((icon) => {
    if (category.value !== 'all' && icon.category !== category.value) return false
    if (!q) return true
    return icon.name.includes(q) || icon.zh.includes(q) || icon.keywords.some((word) => word.toLowerCase().includes(q))
  })
})
</script>

<template>
  <div class="page">
    <PageHeader title="图标" description="统一的一套线性图标，用名字引用，不在页面里画 SVG。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          全站图标只有一个来源，按分类与中文名检索。线性图标默认 16 像素、描边 2；
          图标颜色永远跟随所处文字的颜色，不单独指定色值。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">按分类筛选，或直接搜中文名 / 英文名 / 关键词。</p>
      </div>

      <div class="icon-tools">
        <div class="icon-search">
          <Input v-model="keyword" placeholder="搜索图标，如：车辆 / truck / 删除" prefix-icon="search" clearable />
        </div>
        <span class="section-desc">共 {{ shown.length }} 个</span>
      </div>

      <Tabs v-model="category" size="sm" :items="categories.map((item) => ({ key: item.key, label: item.label, badge: item.count }))" />

      <div v-if="shown.length" class="icon-grid">
        <div v-for="icon in shown" :key="icon.name" class="icon-cell">
          <Icon :name="icon.name" :size="20" />
          <span class="icon-name">{{ icon.zh }}</span>
          <span class="icon-cat">{{ iconCategoryLabel(icon.category) }}</span>
        </div>
      </div>
      <p v-else class="section-desc" style="margin-top: 16px">没有匹配的图标，换个关键词试试。</p>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">同一套图标在按钮、标签、菜单里都随文字变色。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <Tag tone="blue" icon="truck">车辆</Tag>
          <Tag tone="green" icon="circle-check">已完成</Tag>
          <Tag tone="amber" icon="clock">待处理</Tag>
          <Tag tone="red" icon="alert-triangle">异常</Tag>
        </div>
        <div class="btn-demo-row" style="margin-top: 12px">
          <Icon name="plus" :size="16" />
          <Icon name="chevron-down" :size="16" />
          <Icon name="dots" :size="16" />
          <Icon name="search" :size="16" />
          <Icon name="user" :size="16" />
          <Icon name="settings" :size="16" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要手写 SVG 或 emoji 充当业务图标，缺图标就补进图标源。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />纯图标按钮必须配无障碍名称，否则读屏只知道「按钮」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一处不要混用「线性」与「实心」两种风格。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />图标尺寸只用 12 / 14 / 16 / 20，且与相邻文字的字号成对出现。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />图标不能替代文字说明，最多与文字并列出现。</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.icon-tools {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.icon-search {
  width: 320px;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 8px;
  margin-top: 16px;
}

.icon-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-2);
  color: var(--color-text-2);
  text-align: center;
}

.icon-name {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  line-height: 1.4;
}

.icon-cat {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: 1.4;
}
</style>
