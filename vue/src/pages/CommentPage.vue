<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Comment from '@ds-vue/components/Comment.vue'
import Link from '@ds-vue/components/Link.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="评论" description="头像 + 作者 + 时间 + 正文，可带一层回复。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          评论用来承接「人对某件事的看法」：工单处理说明、公告下方反馈、审批意见。
          结构固定为左边头像、右边正文；回复只嵌一层，再深就改用「查看全部对话」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础评论、带操作与一层回复。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <Comment author="林悦" time="12 月 2 日 10:24">
          早高峰的班次已加密，6:30 到 8:00 之间每 15 分钟一班。
        </Comment>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带操作</span>
        <Comment author="陈志远" time="12 月 2 日 09:05">
          这条工单的车辆已调度完成，请复核。
          <template #actions>
            <Link href="#/components/comment">回复</Link>
            <Link href="#/components/comment">标记已读</Link>
          </template>
        </Comment>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">一层回复</span>
        <Comment author="周敏" time="12 月 2 日 11:40">
          加班车申报的入口在哪里？
          <template #children>
            <Comment author="林悦" time="12 月 2 日 11:52">
              在「班次管理 → 加班车申报」，需要先选线路再填日期。
            </Comment>
          </template>
        </Comment>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">工单处理记录：处理人说明 + 提交人确认。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 20px">
          <Comment author="陈志远" time="12 月 2 日 09:05">
            已为该车辆更换右前轮胎，试车正常，可以恢复排班。
          </Comment>
          <Comment author="周敏" time="12 月 2 日 09:30">
            收到，已恢复排班并通知司机。
            <template #actions>
              <Link href="#/components/comment">再补一条</Link>
            </template>
          </Comment>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />时间写「月日 + 时分」，跨年时才补年份，别甩一串时间戳。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />回复只嵌一层，超出改跳转对话详情，避免缩进越滚越窄。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />按时间正序排列，最新的在下；只显示最近几条 + 「查看全部」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />未读与已读要有区分，但不要靠头像颜色这种隐晦方式。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />评论正文不要塞表格或大段代码，富内容请放到详情页。</li>
      </ul>
    </section>
  </div>
</template>
