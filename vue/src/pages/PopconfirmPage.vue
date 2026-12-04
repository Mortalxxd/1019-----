<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Popconfirm from '@ds-vue/components/Popconfirm.vue'
import Button from '@ds-vue/components/Button.vue'
import { message } from '@ds-vue/components/message'

const done = (what: string) => message.success(`${what}已执行`)
</script>

<template>
  <div class="page">
    <PageHeader title="气泡确认" description="一次性的破坏性操作，就地确认，不打断整页。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          删一行、停一条线路、撤一条排班——这类「点了就生效、但不至于毁掉一大片」的操作，用气泡确认足够：
          在按钮旁边弹一小块，问一句、给两个选择，确认完就收走。整页弹窗留给真正需要交代后果的操作。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础确认、带说明与不同语气。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <Popconfirm title="确定删除这条线路？" @confirm="done('删除')">
            <Button variant="tertiary" tone="danger" size="small">删除线路</Button>
          </Popconfirm>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带说明</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <Popconfirm
            title="确定暂停这趟班次？"
            description="暂停后已售票的乘客会收到改签通知，恢复需重新审批。"
            confirm-text="暂停班次"
            @confirm="done('暂停')"
          >
            <Button variant="tertiary" size="small">暂停班次</Button>
          </Popconfirm>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">自定义按钮文案</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <Popconfirm title="把这条排班复制到本周其余日期？" confirm-text="复制" cancel-text="不复制" @confirm="done('复制')">
            <Button variant="text" size="small">复制排班</Button>
          </Popconfirm>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">司机列表行内：停用账号，旁边就地确认。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px">
          <span class="section-desc" style="margin: 0">李建国 · 浙 A·12345 · 在岗</span>
          <Popconfirm title="停用后该司机无法登录接单，确定停用？" confirm-text="停用" @confirm="done('停用')">
            <Button variant="tertiary" tone="danger" size="small">停用账号</Button>
          </Popconfirm>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只用于「一次性、影响局部」的破坏性操作；影响面大时用居中弹窗把后果说清。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题写成一句问句（「确定删除这条线路？」），不要只写「提示」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />确认按钮写具体动作（「停用」「删除」），不要只写「确定」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />破坏性操作的确认按钮用危险语气，默认焦点停在「取消」上。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要连环弹：一个操作只确认一次，确认后直接给结果提示。</li>
      </ul>
    </section>
  </div>
</template>
