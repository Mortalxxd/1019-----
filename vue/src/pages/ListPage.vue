<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import List from '@ds-vue/components/List.vue'
import type { ListItemData } from '@ds-vue/components/List.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Button from '@ds-vue/components/Button.vue'

const BASIC: ListItemData[] = [
  { key: '1', title: 'JT-1001 杭州东 — 宁波南', description: '杭州长途运输有限公司 · 日均 12 班', extra: '运行中', icon: 'route' },
  { key: '2', title: 'JT-1002 杭州东 — 温州南', description: '杭州长途运输有限公司 · 日均 8 班', extra: '运行中', icon: 'route' },
  { key: '3', title: 'JT-1003 宁波 — 台州', description: '宁波客运集团 · 日均 5 班', extra: '已停用', icon: 'route' },
]

const CLICKABLE: ListItemData[] = BASIC.map((item) => ({ ...item, clickable: true }))
</script>

<template>
  <div class="page">
    <PageHeader title="列表" description="一行一条记录，比表格轻、比卡片密。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          列表用于「字段少、需要扫读」的记录：左边图标或头像、中间标题与说明、右边状态或时间。
          字段超过四个、需要逐列对比时改用表格。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础、带表头与页脚、紧凑、带边框、可点击与空态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <List :data="BASIC" header="线路" footer="共 3 条">
          <template #item="{ item }">
            <span class="ds-list-icon" aria-hidden="true"></span>
            <span class="ds-list-main">
              <span class="ds-list-title">{{ item.title }}</span>
              <span class="ds-list-desc">{{ item.description }}</span>
            </span>
            <span class="ds-list-extra">
              <Tag :tone="item.extra === '运行中' ? 'green' : 'red'" dot>{{ item.extra }}</Tag>
            </span>
          </template>
        </List>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">紧凑 · 无分割线</span>
        <List :data="BASIC.slice(0, 2)" size="sm" :divided="false" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带边框 · 可点击</span>
        <List :data="CLICKABLE.slice(0, 2)" bordered />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">空态</span>
        <List :data="[]">
          <template #empty>
            <div style="padding: 24px; text-align: center">
              <span class="section-desc">还没有线路，先新建一条</span>
              <div style="margin-top: 12px"><Button variant="primary" icon="plus">新建线路</Button></div>
            </div>
          </template>
        </List>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">待办列表：左侧状态标签、中间标题、右侧时间。</p>
      </div>
      <div class="demo-panel">
        <List
          :data="[
            { key: 'a', title: '离职申请待审批', description: '王强 · 调度中心', extra: '10 分钟前' },
            { key: 'b', title: '线路变更待确认', description: '杭州东 — 宁波南 调整发车时刻', extra: '1 小时前' },
            { key: 'c', title: '月度对账待复核', description: '11 月城际板块', extra: '昨天' },
          ]"
          :divided="true"
        />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题是主信息、说明是补充，两者字号要拉开档次。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />右侧只放一个信息（状态或时间），放两个会挤。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />可点击的整行要有悬停反馈，内部不要再放第二个按钮。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />长列表要配分页或滚动容器，不要无限往下长。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />空态要说清「为什么空 + 下一步」，不要只留白。</li>
      </ul>
    </section>
  </div>
</template>
