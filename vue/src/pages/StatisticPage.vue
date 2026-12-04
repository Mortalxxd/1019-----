<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Statistic from '@ds-vue/components/Statistic.vue'
import Row from '@ds-vue/components/Row.vue'
import Col from '@ds-vue/components/Col.vue'
import Button from '@ds-vue/components/Button.vue'

const countdown = ref(90)
</script>

<template>
  <div class="page">
    <PageHeader title="统计数值" description="一个数字加一句说明，看板与卡片头的主力。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          统计数值只放一个数：上面是它在说什么，下面是可选的补充。
          数字带千分位、单位跟在数后面；编号类（T-1042）关掉千分位，否则会被误读成数量。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础、带单位、精度、语义色、大字与倒计时。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础 · 千分位</span>
        <Row :gutter="'lg'" style="width: 100%">
          <Col :span="8"><Statistic title="累计运单" :value="128400" suffix="单" /></Col>
          <Col :span="8"><Statistic title="覆盖线路" :value="86" suffix="条" /></Col>
          <Col :span="8"><Statistic title="准点率" :value="96.4" :precision="1" suffix="%" /></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">语义色</span>
        <Row :gutter="'lg'" style="width: 100%">
          <Col :span="8"><Statistic title="同比增长" :value="12.8" :precision="1" suffix="%" tone="success" /></Col>
          <Col :span="8"><Statistic title="超期待办" :value="6" suffix="件" tone="warning" /></Col>
          <Col :span="8"><Statistic title="异常运单" :value="3" suffix="单" tone="danger" /></Col>
        </Row>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">大字 · 带补充说明</span>
        <Statistic title="今日进港车辆" :value="286" suffix="辆" size="lg" hint="较昨日 +18 辆" tone="primary" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">倒计时</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Statistic title="验证码有效期" :value="countdown" :count-down="countdown" />
          <Button variant="tertiary" size="small" @click="countdown = 90">重置为 90 秒</Button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">看板顶部四张指标卡：数值 + 单位 + 环比说明。</p>
      </div>
      <div class="demo-panel">
        <Row :gutter="'md'">
          <Col :span="6"><Statistic title="本月运单" :value="32680" suffix="单" hint="环比 +6.2%" tone="primary" /></Col>
          <Col :span="6"><Statistic title="在运车辆" :value="1842" suffix="辆" hint="空载 12%" /></Col>
          <Col :span="6"><Statistic title="平均时效" :value="4.6" :precision="1" suffix="小时" hint="优于目标 0.4 小时" tone="success" /></Col>
          <Col :span="6"><Statistic title="异常率" :value="0.8" :precision="1" suffix="%" hint="环比 -0.2%" tone="danger" /></Col>
        </Row>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一个统计块只放一个数，多个数就拆成多块。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />说明要短（「累计运单」），不要写成一句话。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />小数位保持一致，不要有的整数有的两位小数。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />编号、版本号关掉千分位，编号不是数量。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数值颜色只表达好坏，不要每个指标都换一种色。</li>
      </ul>
    </section>
  </div>
</template>
