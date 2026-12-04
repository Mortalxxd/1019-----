<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Tag from '@ds-vue/components/Tag.vue'

const closable = ref(['杭州', '宁波', '温州'])

const TONES: { tone: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'cyan' | 'orange' | 'pink' | 'sky' | 'lime'; label: string }[] = [
  { tone: 'blue', label: '主题蓝' },
  { tone: 'green', label: '成功绿' },
  { tone: 'amber', label: '提醒黄' },
  { tone: 'red', label: '危险红' },
  { tone: 'purple', label: '流程紫' },
  { tone: 'cyan', label: '执行青' },
  { tone: 'orange', label: '待办橙' },
  { tone: 'pink', label: '标记粉' },
  { tone: 'sky', label: '信息天蓝' },
  { tone: 'lime', label: '通过青绿' },
]

const VARIANTS: { key: 'light' | 'soft' | 'outline' | 'solid'; label: string; desc: string }[] = [
  { key: 'light', label: '浅底', desc: '默认形态，用于列表与描述里标状态。' },
  { key: 'soft', label: '淡底加点', desc: '带圆点，表示「进行中」这类需要一眼看出的状态。' },
  { key: 'outline', label: '描边', desc: '底透明，用于白底卡片里不想压重色时。' },
  { key: 'solid', label: '实色', desc: '整块上色，用于需要强调的单条标记。' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="标签" description="给数据打一个小标记，表达状态、分类或可选值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          标签只承载一个短词：状态（运行中）、分类（城际）、可选值（杭州）。
          颜色表达语义而不是装饰：绿=正常、黄=需留意、红=终止、蓝=中性分类。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种形态、十种语义色、圆点、图标、可关闭与胶囊。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">形态</span>
        <div v-for="variant in VARIANTS" :key="variant.key" class="btn-demo-row">
          <Tag :variant="variant.key" :tone="variant.key === 'solid' ? 'green' : 'blue'">{{ variant.label }}</Tag>
          <span class="section-desc">{{ variant.desc }}</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">语义色</span>
        <div class="ds-tag-row">
          <Tag v-for="item in TONES" :key="item.tone" :tone="item.tone">{{ item.label }}</Tag>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">圆点、图标、胶囊</span>
        <div class="ds-tag-row">
          <Tag tone="green" dot>运行中</Tag>
          <Tag tone="amber" dot>待审核</Tag>
          <Tag tone="red" dot>已停用</Tag>
          <Tag tone="blue" icon="flag">城际</Tag>
          <Tag tone="purple" icon="git-branch">并联审批</Tag>
          <Tag tone="cyan" pill>市域</Tag>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">可关闭</span>
        <div class="ds-tag-row">
          <Tag v-for="(item, index) in closable" :key="item" tone="blue" closable @close="closable.splice(index, 1)">
            {{ item }}
          </Tag>
          <Tag v-if="!closable.length" tone="blue">已全部移除</Tag>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表格状态列用「淡底 + 圆点」，筛选条件用「可关闭标签」回显。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <span class="btn-state-label">筛选回显</span>
          <Tag tone="blue" closable>所属城市：杭州</Tag>
          <Tag tone="blue" closable>状态：运行中</Tag>
        </div>
        <div class="btn-demo-row" style="margin-top: 12px">
          <span class="btn-state-label">行内状态</span>
          <Tag tone="green" dot>运行中</Tag>
          <Tag tone="amber" dot>待审核</Tag>
          <Tag tone="red" dot>已停用</Tag>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一个标签只放一个词，超过 6 个字符就换行或改用说明文字。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一列里的状态标签必须用同一档形态与同一套语义色，不要一列里混着浅底和实色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />颜色不能是唯一线索，「运行中 / 已停用」的文字本身也要写清楚。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />实色标签一屏不要超过两个，否则整块界面会花。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />可关闭标签要真的能移除，并让筛选结果随移除立即更新。</li>
      </ul>
    </section>
  </div>
</template>
