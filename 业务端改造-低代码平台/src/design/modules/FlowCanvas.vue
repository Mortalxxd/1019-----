<script lang="ts">
/** 插入点的定位：分支归属 + 插在谁后面，构成唯一键 */
export interface InsertContext {
  ownerId: string
  branchId: string
  afterId: string
  label: string
}

export const insertKey = (context: InsertContext) =>
  [context.ownerId || 'root', context.branchId || '', context.afterId || 'head'].join(':')
</script>

<script setup lang="ts">
/**
 * 流程画布（原型 `LCFlowCanvasTree` + `FlowInsert`）。
 *
 * 纵向链式节点 + 条件/并行分支列 + 连线上的「＋」插入面板；
 * 分支内的节点通过 branchOwnerId/branchId 归属到父节点，所以画布按分支递归展开。
 * 卡片是「色头卡」：左侧色条与类型标签按节点类型上色，发起/结束是不分头的浅色通栏条。
 */
import { Button, Icon } from '@jiaotongbang/ds-vue'
import {
  NODE_TYPES,
  NODE_TYPE_LABEL,
  type FlowBranch,
  type FlowNode,
  type FlowNodeType,
  type FlowSegment,
} from '../data/flowDesignData'
import FlowTypeIcon from './FlowTypeIcon.vue'

const props = withDefaults(
  defineProps<{
    segments: FlowSegment[]
    selected: string
    selectedBranch: string
    activeKey: string
    showPalette: boolean
    hasStart: boolean
    ownerId?: string
    branchId?: string
    readonly?: boolean
  }>(),
  { ownerId: '', branchId: '', readonly: false },
)

const emit = defineEmits<{
  select: [node: FlowNode]
  insert: [context: InsertContext]
  pick: [item: { type: FlowNodeType; label: string }]
  'branch-select': [payload: { node: FlowNode; branch: FlowBranch }]
  'branch-add': [node: FlowNode]
}>()

/** 递归层把事件原样上抛给工作台 */
const forwarded = {
  select: (node: FlowNode) => emit('select', node),
  insert: (context: InsertContext) => emit('insert', context),
  pick: (item: { type: FlowNodeType; label: string }) => emit('pick', item),
  'branch-select': (payload: { node: FlowNode; branch: FlowBranch }) => emit('branch-select', payload),
  'branch-add': (node: FlowNode) => emit('branch-add', node),
}

const OPERATOR_LABEL: Record<string, string> = {
  eq: '等于',
  ne: '不等于',
  in: '等于任意一个',
  notin: '不等于任意一个',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  contains: '包含',
  belongs: '属于部门及下级',
  notbelongs: '不属于部门及下级',
}

function branchSummary(branch: FlowBranch) {
  if (branch.isDefault) return '其他条件均不满足时进入'
  const condition = branch.condition
  if (!condition) return '点击配置条件'
  if (condition.mode === 'all') return '所有数据进入'
  if (condition.mode === 'formula') return condition.formula ? `公式：${condition.formula}` : '未填写公式'
  if (condition.mode === 'api') return condition.apiId ? '按接口返回值判定' : '未选择接口'
  const rules = condition.rules.filter((rule) => rule.field || rule.value)
  if (!rules.length) return '点击配置条件'
  const joiner = condition.logic === 'any' ? ' 或 ' : ' 且 '
  return rules
    .slice(0, 2)
    .map((rule) => `${rule.field || '未选字段'} ${OPERATOR_LABEL[rule.operator] ?? rule.operator} ${rule.value || '…'}`)
    .join(joiner)
}

const isTerminal = (node: FlowNode) => node.type === 'start' || node.type === 'end'
const isActive = (segment: FlowSegment) => props.selected === segment.node.id && !props.selectedBranch

function insertAfter(segment: FlowSegment): InsertContext {
  return {
    ownerId: props.ownerId,
    branchId: props.branchId,
    afterId: segment.node.id,
    label: segment.branches.length ? '在分支汇合后添加节点' : `在${segment.node.name}后添加节点`,
  }
}

function insertInBranch(node: FlowNode, branch: FlowBranch): InsertContext {
  return { ownerId: node.id, branchId: branch.id, afterId: '', label: `在${branch.name}中添加节点` }
}

const isOpen = (context: InsertContext) => props.showPalette && props.activeKey === insertKey(context)
</script>

<template>
  <div class="ct-flc-tree">
    <div v-for="segment in segments" :key="segment.node.id" class="ct-flc-segment">
      <button
        v-if="isTerminal(segment.node)"
        type="button"
        class="ct-flc-terminal"
        :class="[`is-${segment.node.type}`, { 'is-selected': isActive(segment) }]"
        @click="emit('select', segment.node)"
      >
        <FlowTypeIcon :type="segment.node.type" />
        <b>{{ segment.node.name }}</b>
        <em>{{ NODE_TYPE_LABEL[segment.node.type] }}</em>
      </button>
      <button
        v-else
        type="button"
        class="ct-flc-card"
        :class="[`is-${segment.node.type}`, { 'is-selected': isActive(segment) }]"
        @click="emit('select', segment.node)"
      >
        <span class="ct-flc-card-top">
          <FlowTypeIcon :type="segment.node.type" />
          <b>{{ segment.node.name }}</b>
          <i v-if="segment.node.validationIssues?.length" class="ct-flc-flag">待完善</i>
          <em class="ct-flc-kind">{{ NODE_TYPE_LABEL[segment.node.type] }}</em>
        </span>
        <span class="ct-flc-card-body">
          <span class="ct-flc-desc">
            {{ segment.node.actor || segment.node.config?.description || '点击配置办理人' }}
          </span>
          <span v-if="segment.branches.length" class="ct-flc-meta">{{ segment.branches.length }} 条分支</span>
        </span>
      </button>

      <template v-if="segment.branches.length">
        <div v-if="!readonly" class="ct-flc-split-controls">
          <Button variant="text" @click="emit('branch-add', segment.node)">
            <Icon name="plus" :size="14" />增加分支
          </Button>
        </div>
        <div class="ct-flc-split">
          <section v-for="(branch, index) in segment.branches" :key="branch.id" class="ct-flc-branch">
            <button
              type="button"
              class="ct-flc-branch-label"
              :class="{ 'is-selected': isActive(segment) && selectedBranch === branch.id }"
              @click="emit('branch-select', { node: segment.node, branch })"
            >
              <span class="ct-flc-branch-top">
                <Icon v-if="branch.isDefault" name="flag-2" :size="14" />
                <Icon v-else name="branch" :size="14" />
                <b>{{ segment.node.type === 'parallel' ? '并行分支' : '判断条件' }}</b>
                <i class="ct-flc-branch-rank" :class="{ 'is-default': branch.isDefault }">
                  {{ branch.isDefault ? '默认' : `优先 ${index + 1}` }}
                </i>
              </span>
              <span class="ct-flc-branch-body">{{ branchSummary(branch) }}</span>
            </button>

            <div v-if="!readonly" class="ct-flc-insert">
              <button
                type="button"
                :aria-label="insertInBranch(segment.node, branch).label"
                :title="insertInBranch(segment.node, branch).label"
                @click="emit('insert', insertInBranch(segment.node, branch))"
              >
                <Icon name="plus" :size="12" />
              </button>
              <div v-if="isOpen(insertInBranch(segment.node, branch))" class="ct-flc-palette">
                <button
                  v-for="item in NODE_TYPES"
                  :key="item.type"
                  type="button"
                  :disabled="item.type === 'start' && hasStart"
                  @click="emit('pick', item)"
                >
                  <FlowTypeIcon :type="item.type" />
                  {{ item.label }}
                </button>
              </div>
            </div>

            <flow-canvas
              :segments="branch.items"
              :selected="selected"
              :selected-branch="selectedBranch"
              :active-key="activeKey"
              :show-palette="showPalette"
              :has-start="hasStart"
              :owner-id="segment.node.id"
              :branch-id="branch.id"
              :readonly="readonly"
              v-on="forwarded"
            />
          </section>
        </div>
        <div class="ct-flc-merge">
          <Icon name="arrows-join-2" :size="14" />
          分支汇合 · 继续后续节点
        </div>
      </template>

      <div v-if="!readonly && !isTerminal(segment.node)" class="ct-flc-insert">
        <button
          type="button"
          :aria-label="insertAfter(segment).label"
          :title="insertAfter(segment).label"
          @click="emit('insert', insertAfter(segment))"
        >
          <Icon name="plus" :size="12" />
        </button>
        <div v-if="isOpen(insertAfter(segment))" class="ct-flc-palette">
          <button
            v-for="item in NODE_TYPES"
            :key="item.type"
            type="button"
            :disabled="item.type === 'start' && hasStart"
            @click="emit('pick', item)"
          >
            <FlowTypeIcon :type="item.type" />
            {{ item.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ct-flc-tree {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-flc-segment {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.ct-flc-terminal,
.ct-flc-card {
  display: flex;
  width: 100%;
  border: 1px solid var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.ct-flc-terminal {
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-fill-1);
  color: var(--color-text-2);
}

.ct-flc-terminal b {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
}

.ct-flc-terminal em {
  margin-left: auto;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-style: normal;
}

.ct-flc-card {
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-left-width: 3px;
}

.ct-flc-terminal:hover,
.ct-flc-card:hover {
  border-color: var(--color-primary-border);
}

.ct-flc-terminal.is-selected,
.ct-flc-card.is-selected {
  border-color: var(--color-primary-solid);
  box-shadow: 0 0 0 2px var(--color-primary-bg-subtle);
}

.ct-flc-card-top {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
}

.ct-flc-card-top b {
  min-width: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ct-flc-flag {
  flex: none;
  padding: 0 var(--space-1);
  border-radius: var(--radius-sm);
  background: var(--color-tag-red-bg);
  color: var(--color-tag-red-text);
  font-size: var(--font-size-caption);
  font-style: normal;
}

.ct-flc-kind {
  flex: none;
  margin-left: auto;
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-fill-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-style: normal;
}

.ct-flc-card-body {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.ct-flc-desc {
  min-width: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ct-flc-meta {
  flex: none;
  margin-left: auto;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

/* 节点类型配色：左色条 + 类型标签，全部取标签色板的语义变量 */
.ct-flc-card.is-approval {
  border-left-color: var(--color-tag-blue-solid);
}

.ct-flc-card.is-approval .ct-flc-kind {
  background: var(--color-tag-blue-bg);
  color: var(--color-tag-blue-text);
}

.ct-flc-card.is-execute {
  border-left-color: var(--color-tag-cyan-solid);
}

.ct-flc-card.is-execute .ct-flc-kind {
  background: var(--color-tag-cyan-bg);
  color: var(--color-tag-cyan-text);
}

.ct-flc-card.is-copy {
  border-left-color: var(--color-tag-purple-solid);
}

.ct-flc-card.is-copy .ct-flc-kind {
  background: var(--color-tag-purple-bg);
  color: var(--color-tag-purple-text);
}

.ct-flc-card.is-message {
  border-left-color: var(--color-tag-orange-solid);
}

.ct-flc-card.is-message .ct-flc-kind {
  background: var(--color-tag-orange-bg);
  color: var(--color-tag-orange-text);
}

.ct-flc-card.is-service {
  border-left-color: var(--color-tag-sky-solid);
}

.ct-flc-card.is-service .ct-flc-kind {
  background: var(--color-tag-sky-bg);
  color: var(--color-tag-sky-text);
}

.ct-flc-card.is-condition,
.ct-flc-card.is-parallel {
  border-left-color: var(--color-tag-amber-solid);
}

.ct-flc-card.is-condition .ct-flc-kind,
.ct-flc-card.is-parallel .ct-flc-kind {
  background: var(--color-tag-amber-bg);
  color: var(--color-tag-amber-text);
}

.ct-flc-split-controls {
  display: flex;
  justify-content: flex-end;
}

.ct-flc-split {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-3);
  align-items: start;
}

.ct-flc-branch {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-fill-1);
}

.ct-flc-branch-label {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border-2);
  border-left: 3px solid var(--color-tag-amber-solid);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  text-align: left;
  cursor: pointer;
}

.ct-flc-branch-label.is-selected {
  border-color: var(--color-primary-solid);
  box-shadow: 0 0 0 2px var(--color-primary-bg-subtle);
}

.ct-flc-branch-top {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
}

.ct-flc-branch-top b {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-flc-branch-rank {
  margin-left: auto;
  padding: 0 var(--space-1);
  border-radius: var(--radius-sm);
  background: var(--color-fill-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-style: normal;
}

.ct-flc-branch-rank.is-default {
  background: var(--color-tag-amber-bg);
  color: var(--color-tag-amber-text);
}

.ct-flc-branch-body {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-flc-insert {
  position: relative;
  display: flex;
  justify-content: center;
}

.ct-flc-insert > button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control-mini);
  height: var(--size-control-mini);
  padding: 0;
  border: 1px dashed var(--color-border-3);
  border-radius: var(--radius-xl);
  background: var(--color-bg-white);
  color: var(--color-text-3);
  cursor: pointer;
}

.ct-flc-insert > button:hover {
  border-color: var(--color-primary-border);
  color: var(--color-primary-text);
}

.ct-flc-palette {
  position: absolute;
  top: calc(100% + var(--space-1));
  left: 50%;
  z-index: 30;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-1);
  min-width: 280px;
  padding: var(--space-2);
  transform: translateX(-50%);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
  box-shadow: var(--shadow-2);
}

.ct-flc-palette button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  text-align: left;
  cursor: pointer;
}

.ct-flc-palette button:hover:not(:disabled) {
  background: var(--color-fill-1);
  color: var(--color-text-1);
}

.ct-flc-palette button:disabled {
  color: var(--color-text-4);
  cursor: not-allowed;
}

.ct-flc-merge {
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border: 1px dashed var(--color-border-2);
  border-radius: var(--radius-xl);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}
</style>
