<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Alert from '@ds-vue/components/Alert.vue'
import Button from '@ds-vue/components/Button.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="警告提示" description="留在页面里的说明，比一闪而过的提示更该被读完。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          警告提示属于页面内容：它会一直占位，直到问题被处理或被关掉。
          适用于「影响后续操作的信息」——权限不足、数据异常、即将到期；一次性结果用全局提示。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种语义、带操作、可关闭与不带图标。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">四种语义</span>
        <div style="display: flex; flex-direction: column; gap: 12px; width: 100%">
          <Alert tone="primary" title="提示" description="导入模板支持 .xlsx 与 .csv，单次不超过 5,000 行。" />
          <Alert tone="success" title="同步完成" description="共导入 1,284 条线路数据，全部校验通过。" />
          <Alert tone="warning" title="部分数据待补充" description="有 12 条记录缺少起讫站，暂不能排班。" />
          <Alert tone="danger" title="同步失败" description="企业侧接口返回 503，请稍后重试或联系企业管理员。" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带操作</span>
        <Alert tone="warning" title="有 12 条记录待补充" description="补齐后才能提交审核。">
          <template #actions><Button variant="tertiary" size="small">去补充</Button></template>
        </Alert>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">可关闭 · 不带图标</span>
        <div style="display: flex; flex-direction: column; gap: 12px; width: 100%">
          <Alert tone="primary" title="本页面数据每日 06:00 更新" closable />
          <Alert tone="primary" title="提示" description="没有图标时用于不涉及状态的说明。" :show-icon="false" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表单顶部用它说明整体规则，而不是把规则散落在每个字段下。</p>
      </div>
      <div class="demo-panel">
        <Alert tone="primary" title="填写说明" description="带星号的为必填项；线路编号保存后不可修改。" :show-icon="false" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一屏最多两条提示，再多说明页面结构有问题。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题写结论（「同步失败」），描述写原因与下一步。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />可以关掉的提示要能重新找回，别把关键信息关没了没处看。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />危险提示不要默认带「关闭」，先让用户处理。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />提示里的操作只放一个，多个出口会分散注意力。</li>
      </ul>
    </section>
  </div>
</template>
