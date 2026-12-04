<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Text from '@ds-vue/components/Text.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Button from '@ds-vue/components/Button.vue'
import { READY_PATHS } from './registry'
import { NAV_FLAT } from '@/data/nav'

/** Vue 版首页：说明这套组件与 React 规范站的对应关系、当前已接入范围 */
const labelOf = (path: string) => {
  if (path === '/') return '首页总览'
  const hit = NAV_FLAT.find((item) => item.path === path)
  return hit ? `${hit.label} ${hit.en}` : path
}

const highlights = [
  { title: '同一份视觉', desc: '语义变量与 ds- 类名直接沿用 React 版，改规范只改一处。' },
  { title: '同一套交互', desc: '下拉定位、页签指示条、弹窗焦点陷阱都按 React 版的行为搬过来。' },
  { title: 'Vue 的写法', desc: '受控值走 v-model，单元格用作用域插槽，其余按 Vue 3 组合式 API 组织。' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="交通帮中台规范 · Vue 版" description="与 React 版规范 1:1 的 Vue 3 组件库，样式同源、交互同源。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          这套组件的图形、颜色、间距不新造一套，而是直接吃 React 版的中台样式；
          Vue 侧只负责把结构与交互换成 Vue 的写法。业务端用 Vue 3 + Element Plus 时，
          可以只引入这里的组件与样式，得到与规范站一致的外观。
        </p>
      </div>
      <div class="ds-grid-3">
        <div v-for="item in highlights" :key="item.title" class="ds-grid-cell">
          <h3 class="section-subtitle">{{ item.title }}</h3>
          <Text tone="secondary">{{ item.desc }}</Text>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">已接入范围</h2>
        <p class="section-desc">
          目录 {{ READY_PATHS.length }} 个页面全部接入，没有占位页、也没有「未接入」标记。
        </p>
      </div>
      <ul class="note-list">
          <li v-for="path in READY_PATHS" :key="path" class="note-item">
            <span class="note-dot" aria-hidden="true" />
            <a class="ds-link" :href="`#${path}`">{{ labelOf(path) }}</a>
          </li>
      </ul>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">组件清单</h2>
        <p class="section-desc">71 个组件导出，覆盖通用、布局、数据展示、数据录入、导航与反馈六类。</p>
      </div>
      <div class="ds-tag-row">
        <Tag
          v-for="name in [
            '按钮', '按钮组', '链接', '文字排版', '标签', '徽标', '头像', '分割线', '间距', '栅格', '布局',
            '卡片', '数据卡片', '描述列表', '进度条', '骨架屏', '统计数值', '列表', '时间轴', '折叠面板',
            '树', '图片', '轮播', '评论', '水印', '日历',
            '输入框', '多行文本', '数字输入框', '下拉选择', '树选择', '级联选择', '自动补全', '标签输入',
            '验证码', '提及', '穿梭框', '上传', '富文本', '图标选择器', '颜色选择器', '评分', '滑块', '开关',
            '单选', '多选', '表单', '日期选择', '日期区间', '日期时间', '时间选择', '时间段',
            '页签', '面包屑', '步骤条', '分页器', '菜单', '锚点', '固钉', '回到顶部', '可拖拽分栏', '下拉菜单',
            '气泡提示', '弹出面板', '气泡确认', '警告提示', '全局提示', '通知提醒', '结果页', '弹窗', '抽屉',
            '空状态', '加载', '图标', '图表',
          ]"
          :key="name"
        >
          {{ name }}
        </Tag>
      </div>
      <div class="btn-demo-row" style="margin-top: var(--space-4)">
        <Button variant="primary" icon="components" @click="$router.push('/components/button')">从按钮开始看</Button>
      </div>
    </section>
  </div>
</template>
