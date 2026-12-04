<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Result from '@ds-vue/components/Result.vue'
import Button from '@ds-vue/components/Button.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="结果页" description="一件事结束后的落点：结果、原因、下一步。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          结果页用于「流程结束」的整块反馈：提交成功、审批被驳回、页面不存在。
          标题写结果，描述写原因或数据，下面只给一个主要出口，不要一次性铺五个按钮。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四种状态、带操作与只读说明。</p>
      </div>
      <div class="demo-grid-2">
        <div class="demo-panel">
          <Result status="success" title="提交成功" description="线路 JT-1001 已进入审核流程">
            <template #extra><Button variant="primary">查看进度</Button></template>
          </Result>
        </div>
        <div class="demo-panel">
          <Result status="danger" title="审核被驳回" description="缺少车辆技术等级证明，请补充后重新提交">
            <template #extra><Button variant="primary" icon="edit">去修改</Button></template>
          </Result>
        </div>
        <div class="demo-panel">
          <Result status="warning" title="部分成功" description="1,271 条导入成功，13 条因格式问题被跳过" />
        </div>
        <div class="demo-panel">
          <Result status="primary" title="功能升级中" description="预计 12:30 恢复，期间只读可用" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">批量导入结束：主按钮去列表，次按钮下载失败明细。</p>
      </div>
      <div class="demo-panel">
        <Result status="warning" title="导入完成，有 13 条未通过" description="其余 1,271 条已生效，可下载明细核对">
          <template #extra>
            <div class="btn-demo-row">
              <Button variant="primary">查看已导入数据</Button>
              <Button variant="tertiary" icon="download">下载失败明细</Button>
            </div>
          </template>
        </Result>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />成功页也要给出口：别让用户停在「提交成功」无处可去。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />失败页必须写原因与解决办法，不能只写「操作失败」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />主要出口只放一个，其余用文字按钮或链接。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />结果页不承担表单功能，需要继续填就换成表单页。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />插画只表达状态，不承载信息；文字必须能独立读懂。</li>
      </ul>
    </section>
  </div>
</template>
