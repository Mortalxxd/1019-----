<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@ds-vue/components/StatCard.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="数据卡片" description="一个指标一张卡：数值最大，单位和变化幅度次之。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          数据卡片用于看板顶部那排关键指标：今日班次、准点率、在途车辆、待处理工单。
          每张卡只回答一个问题「现在是多少」，需要对比趋势时给一个变化徽标，不做第二层图表。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础指标、带图标语义色、带变化幅度。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div class="ds-grid-3">
          <StatCard label="今日班次" :value="1286" unit="班" hint="较昨日 +3.2%" />
          <StatCard label="在途车辆" :value="342" unit="辆" hint="覆盖 27 条线路" />
          <StatCard label="待处理工单" :value="18" unit="单" hint="其中 3 单已超时" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">图标与语义色</span>
        <div class="ds-grid-3">
          <StatCard label="准点率" value="96.4" unit="%" icon="target" tone="success" />
          <StatCard label="异常预警" :value="4" unit="条" icon="alert-triangle" tone="warning" hint="需在 2 小时内响应" />
          <StatCard label="今日营收" value="42.6" unit="万元" icon="coin" tone="primary" hint="含月票折算" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">变化幅度</span>
        <div class="ds-grid-3">
          <StatCard
            label="客运量"
            :value="98210"
            unit="人次"
            :trend="{ direction: 'up', text: '6.8%' }"
            hint="较上周"
          />
          <StatCard
            label="投诉量"
            :value="27"
            unit="件"
            :trend="{ direction: 'down', text: '12.4%' }"
            hint="较上周"
          />
          <StatCard label="空驶率" value="8.2" unit="%" hint="目标 ≤ 10%" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">运营看板顶部：四张卡横向铺满，下面再放明细。</p>
      </div>
      <div class="demo-panel">
        <div class="ds-grid-3">
          <StatCard label="今日班次" :value="1286" unit="班" :trend="{ direction: 'up', text: '3.2%' }" hint="较昨日" />
          <StatCard label="准点率" value="96.4" unit="%" icon="target" tone="success" />
          <StatCard label="待处理工单" :value="18" unit="单" icon="alert-triangle" tone="warning" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一张卡只放一个指标，两个指标挤一张卡谁也读不准。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数值字号最大、单位小一号，别让「%」比数字还显眼。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />变化幅度的箭头方向要与好坏一致：投诉量下降是好事，别一律绿色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一排卡片的宽度、数值层级、提示位置必须一致，参差会显得像临时拼的。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数字必须能追到来源（口径、时间范围），否则看板只是装饰。</li>
      </ul>
    </section>
  </div>
</template>
