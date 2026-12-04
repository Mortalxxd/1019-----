<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Popover from '@ds-vue/components/Popover.vue'
import Button from '@ds-vue/components/Button.vue'
import Text from '@ds-vue/components/Text.vue'
import Tag from '@ds-vue/components/Tag.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="弹出面板" description="点开才出现的一小块内容，可放按钮与多段文字。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          弹出面板与气泡提示的分工：气泡只放一句说明、悬停即看；面板要「点开」，
          里面可以有标题、正文和按钮。它适合快速查看与轻操作，超过三行内容就改用抽屉。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">上方、下方、靠左对齐、带标题与底部操作。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">方向</span>
        <div class="btn-demo-row">
          <Popover title="上方面板">
            <template #content><Text tone="secondary">默认出现在触发元素上方。</Text></template>
            <Button variant="tertiary">上方</Button>
          </Popover>
          <Popover title="下方面板" placement="bottom">
            <template #content><Text tone="secondary">靠近屏幕顶部时用下方。</Text></template>
            <Button variant="tertiary">下方</Button>
          </Popover>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">靠左对齐 · 长文本</span>
        <Popover title="线路说明" align="start">
          <template #content>
            <Text tone="secondary">
              工作日 6:30–19:30 每 30 分钟一班，周末与节假日顺延 30 分钟；遇恶劣天气按停运预案执行。
            </Text>
          </template>
          <Button variant="tertiary" icon="info-circle">线路说明</Button>
        </Popover>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带底部操作</span>
        <Popover title="确认调整发车时刻？">
          <template #content><Text tone="secondary">调整后已购票乘客会收到短信通知。</Text></template>
          <template #footer>
            <div class="btn-demo-row">
              <Button variant="tertiary" size="small">取消</Button>
              <Button variant="primary" size="small">确认</Button>
            </div>
          </template>
          <Button variant="secondary">调整时刻</Button>
        </Popover>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表格里「查看原因」：点开就知道为什么这条被驳回。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row" style="align-items: center">
          <Tag tone="red" dot>已驳回</Tag>
          <Popover title="驳回原因" align="start">
            <template #content><Text tone="secondary">缺少车辆技术等级证明，请在「车辆档案」补齐后重新提交。</Text></template>
            <Button variant="text" size="small">查看原因</Button>
          </Popover>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />面板里最多三段内容，再多换成抽屉或独立页面。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />点空白或按 Esc 必须能收起，键盘用户要能关闭。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一时刻只开一个面板，多个叠在一起会互相遮挡。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />面板里不放表单，输入到一半被关掉会丢内容。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />触发器本身要能看出「点开会有东西」，用文字按钮或带箭头的按钮。</li>
      </ul>
    </section>
  </div>
</template>
