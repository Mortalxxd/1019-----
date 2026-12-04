<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AutoComplete from '@ds-vue/components/AutoComplete.vue'
import Icon from '@ds-vue/icons/Icon.vue'
import Button from '@ds-vue/components/Button.vue'

const station = ref('')
const plate = ref('浙 A·')

const stations = [
  '火车站枢纽 · 北广场',
  '火车站枢纽 · 南广场',
  '大学城东门站',
  '大学城图书馆站',
  '工业园一号门站',
  '滨江客运中心',
  '余杭汽车站',
]

const plates = ['浙 A·12345', '浙 A·66888', '浙 A·90211', '浙 A·5F320']
</script>

<template>
  <div class="page">
    <PageHeader title="自动补全" description="一边打字一边给候选，也允许填词库里没有的值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          自动补全适合「有大量已知取值、但边界不封闭」的字段：站名、车牌、物资编号。
          它和选择器的区别是——选择器只能选已有项，自动补全能落一个库里没有的新值。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">输入即筛、可清空、聚焦列全量。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">站名</span>
        <AutoComplete v-model="station" :options="stations" placeholder="输入站名" clearable />
        <span class="section-desc">当前值：{{ station || '空' }}；落库里没有的词也照收。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">车牌</span>
        <AutoComplete v-model="plate" :options="plates" placeholder="输入车牌号" :show-all-on-focus="false" />
        <span class="section-desc">不聚焦就列全量时反而干扰录入，远端联想场景应关掉。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸与状态</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px; flex-wrap: wrap">
          <AutoComplete :options="stations" size="sm" placeholder="小尺寸" />
          <AutoComplete :options="stations" error placeholder="错误态" />
          <AutoComplete :options="stations" disabled placeholder="禁用" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">调度录入：填站名 + 车牌，键盘上下选、回车确认。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px; max-width: 320px">
          <span class="section-desc" style="margin: 0">起运站</span>
          <AutoComplete v-model="station" :options="stations" placeholder="输入站名" clearable />
          <span class="section-desc" style="margin: 0">车牌号</span>
          <AutoComplete v-model="plate" :options="plates" placeholder="输入车牌号" />
          <div class="btn-demo-row">
            <Button variant="primary" size="small">
              <Icon name="check" :size="14" />
              保存调度
            </Button>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />取值封闭时用选择器，开放时才用自动补全，否则会冒出五花八门的别名。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选必须支持键盘上下 + 回车，鼠标点只是备选路径。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />远端联想要防抖并显示「检索中」，用户会以为卡死。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选面板与输入框同宽，宽窄不一看着像没对齐。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />允许自定义值时要在失焦后做一次格式校验，不能什么都收。</li>
      </ul>
    </section>
  </div>
</template>
