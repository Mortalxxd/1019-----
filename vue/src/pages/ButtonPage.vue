<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Button from '@ds-vue/components/Button.vue'
import ButtonGroup from '@ds-vue/components/ButtonGroup.vue'
import type { ButtonSize, ButtonTone, ButtonVariant } from '@ds-vue/components/buttonClass'

const TYPES: { key: ButtonVariant; label: string; short: string; description: string }[] = [
  {
    key: 'primary',
    label: '主要按钮',
    short: '主要',
    description: '页面里最重要的那一个操作，同一区域只出现一次。',
  },
  {
    key: 'secondary',
    label: '次要按钮',
    short: '次要',
    description: '与主要按钮并列的次级操作，主题色描边表明它同属一组。',
  },
  {
    key: 'tertiary',
    label: '三级按钮',
    short: '三级',
    description: '需要边界但不抢注意力，如取消、重置、导出。',
  },
  {
    key: 'dashed',
    label: '虚线按钮',
    short: '虚线',
    description: '添加类操作或弱化的占位入口。',
  },
  {
    key: 'text',
    label: '文字按钮',
    short: '文字',
    description: '列表行内操作，或低干扰的次级动作。',
  },
]

const STATES = [
  { key: 'default', label: '默认', className: '', disabled: false },
  { key: 'hover', label: '悬停', className: 'is-hover', disabled: false },
  { key: 'active', label: '按下', className: 'is-active', disabled: false },
  { key: 'disabled', label: '禁用', className: '', disabled: true },
]

const SIZES: { key: ButtonSize; label: string; height: string; fontSize: string }[] = [
  { key: 'mini', label: '迷你', height: '24px', fontSize: '14px' },
  { key: 'small', label: '小', height: '28px', fontSize: '14px' },
  { key: 'default', label: '中', height: '32px', fontSize: '14px' },
  { key: 'large', label: '大', height: '36px', fontSize: '14px' },
]

const STATUSES: { key: ButtonTone; label: string; description: string }[] = [
  { key: 'default', label: '常规', description: '无业务结果色，跟随按钮类型。' },
  { key: 'success', label: '成功', description: '确认完成、审核通过这类正向结果。' },
  { key: 'warning', label: '警告', description: '需要留意但有继续空间的操作。' },
  { key: 'danger', label: '危险', description: '删除、终止这类不可回退的操作。' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="按钮" description="发起即时操作，按重要性分主次，全站尺寸一致。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          按钮是页面里唯一触发「立即发生」的元素。类型只表达操作优先级，不改变业务语义；
          同一块区域里主要按钮最多出现一次，其余动作用次要、三级或文字按钮承接。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">类型</h2>
        <p class="section-desc">从主要到文字共五种，按操作优先级从高到低排列。</p>
      </div>
      <div class="btn-type-list">
        <div v-for="type in TYPES" :key="type.key" class="btn-type-item">
          <div class="btn-type-meta">
            <div class="btn-type-name">{{ type.label }}</div>
            <p class="btn-type-desc">{{ type.description }}</p>
          </div>
          <div class="btn-state-row">
            <div v-for="state in STATES" :key="state.key" class="btn-state-cell">
              <Button :variant="type.key" :class="state.className || undefined" :disabled="state.disabled">
                {{ type.short }}
              </Button>
              <span class="btn-state-label">{{ state.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">图标</h2>
        <p class="section-desc">
          图标可以单独使用，也可以与文字组合；只放图标时按钮宽高相等，图标与文字统一取主题色第 9 阶。
        </p>
      </div>
      <div class="btn-demo-panel">
        <div class="btn-demo-row">
          <Button variant="primary" icon="plus">新建</Button>
          <Button variant="primary" shape="circle" aria-label="新建" icon="plus" />
          <Button variant="tertiary" icon="download">下载</Button>
          <Button variant="secondary" shape="circle" aria-label="搜索" icon="search" />
          <Button variant="text" icon="edit">编辑</Button>
          <Button variant="dashed" shape="circle" aria-label="更多" icon="dots" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">形状</h2>
        <p class="section-desc">默认长方形；全圆角用于轻量操作；圆形只给纯图标按钮，不承载文字。</p>
      </div>
      <div class="btn-demo-panel">
        <div class="btn-demo-row">
          <div class="btn-state-cell">
            <Button variant="primary">长方形</Button>
            <span class="btn-state-label">方形 · 默认</span>
          </div>
          <div class="btn-state-cell">
            <Button variant="primary" shape="round">全圆角</Button>
            <span class="btn-state-label">全圆角</span>
          </div>
          <div class="btn-state-cell">
            <Button variant="primary" shape="circle" aria-label="新建" icon="plus" />
            <span class="btn-state-label">圆形 · 宽高相等</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">尺寸</h2>
        <p class="section-desc">
          四档高度分别是 24 / 28 / 32 / 36 像素，字号统一 14 像素，只靠高度与内边距区分。列表与表格里的操作优先用小号。
        </p>
      </div>
      <div class="btn-demo-panel">
        <div class="btn-size-row">
          <div v-for="size in SIZES" :key="size.key" class="btn-state-cell">
            <Button variant="primary" :size="size.key">{{ size.label }}</Button>
            <span class="btn-size-label">{{ size.label }} · {{ size.height }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">状态</h2>
        <p class="section-desc">
          成功、警告、危险三种结果色可以叠在任意类型上，优先级高于类型本身的颜色。
        </p>
      </div>
      <div class="btn-status-list">
        <div v-for="status in STATUSES" :key="status.key" class="btn-status-row">
          <div class="btn-status-meta">
            <div class="btn-status-name">{{ status.label }}</div>
            <p class="btn-type-desc">{{ status.description }}</p>
          </div>
          <div class="btn-demo-row">
            <Button variant="primary" :tone="status.key">{{ status.label }}</Button>
            <Button variant="tertiary" :tone="status.key">{{ status.label }}</Button>
            <Button variant="text" :tone="status.key">{{ status.label }}</Button>
            <Button variant="primary" :tone="status.key" disabled>{{ status.label }}</Button>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">同一组操作里只让一个按钮承担「主要」，其余按优先级递减。</p>
      </div>
      <div class="btn-demo-panel">
        <div class="btn-demo-row">
          <span class="btn-state-label">弹窗底部</span>
          <Button variant="tertiary">取消</Button>
          <Button variant="primary">保存并提交</Button>
        </div>
        <div class="btn-demo-row">
          <span class="btn-state-label">表格行内</span>
          <Button variant="text" size="small">查看</Button>
          <Button variant="text" size="small">编辑</Button>
          <Button variant="text" size="small" tone="danger">删除</Button>
        </div>
        <div class="btn-demo-row">
          <span class="btn-state-label">工具栏</span>
          <ButtonGroup>
            <Button variant="tertiary" icon="filter">筛选</Button>
            <Button variant="tertiary" icon="download">导出</Button>
            <Button variant="tertiary" icon="refresh">刷新</Button>
          </ButtonGroup>
        </div>
        <div class="btn-demo-row">
          <span class="btn-state-label">加载中</span>
          <Button variant="primary" loading>提交中</Button>
          <Button variant="tertiary" loading>加载</Button>
        </div>
        <div class="btn-demo-row">
          <span class="btn-state-label">撑满</span>
          <Button variant="primary" long>撑满父级宽度</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一区域只放一个主要按钮；出现第二个时，把较弱的那个降为次要或三级。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />按钮文字用动词短语（保存、提交、新建），不要用「确定」这类脱离上下文的词单独收尾。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />危险操作必须有结果色并配合二次确认，不能只靠位置区分。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />图标按钮（圆形）必须有无障碍名称，否则读屏只会读出「按钮」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用态用于「暂时不可用」，不是校验失败的表达方式；校验失败用错误提示文字。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载中不要再允许重复点击，本组件的加载态已经屏蔽点击。</li>
      </ul>
    </section>
  </div>
</template>
