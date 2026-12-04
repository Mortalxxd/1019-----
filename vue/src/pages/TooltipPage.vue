<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Tooltip from '@ds-vue/components/Tooltip.vue'
import Button from '@ds-vue/components/Button.vue'
import Text from '@ds-vue/components/Text.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="气泡提示" description="鼠标停留时补一句话，不占版面。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          气泡提示是「补充」而不是「唯一」信息源：把关键内容藏在气泡里等于默认用户会去悬停。
          它最适合解释图标含义、补全被截断的文字、说明禁用原因。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">上下两个方向、左对齐与居中、图标按钮与截断补全文。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">方向</span>
        <div class="btn-demo-row">
          <Tooltip content="提示出现在上方">
            <Button variant="tertiary">上方提示</Button>
          </Tooltip>
          <Tooltip content="提示出现在下方" placement="bottom">
            <Button variant="tertiary">下方提示</Button>
          </Tooltip>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">对齐</span>
        <div class="btn-demo-row">
          <Tooltip content="居中对齐，适合短句">
            <Button variant="tertiary">居中</Button>
          </Tooltip>
          <Tooltip content="左对齐，适合解释性长句，文字会从左侧开始排列" align="start">
            <Button variant="tertiary">左对齐</Button>
          </Tooltip>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">图标按钮</span>
        <div class="btn-demo-row">
          <Tooltip content="刷新列表">
            <Button variant="text" icon="refresh" aria-label="刷新列表" />
          </Tooltip>
          <Tooltip content="导出为 Excel">
            <Button variant="text" icon="download" aria-label="导出" />
          </Tooltip>
          <Tooltip content="没有导出权限，请联系管理员">
            <Button variant="text" icon="lock" aria-label="无权限" disabled />
          </Tooltip>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">截断补全文</span>
        <div class="btn-demo-row" style="max-width: 260px">
          <Tooltip content="杭州长途运输有限公司 · 城际客运分公司" align="start">
            <Text truncate>杭州长途运输有限公司 · 城际客运分公司</Text>
          </Tooltip>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">工具栏图标一律配气泡；表格里被截断的字段名配气泡补全文。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row">
          <Tooltip content="按更新时间排序"><Button variant="text" icon="arrows-sort" aria-label="排序" /></Tooltip>
          <Tooltip content="全屏查看"><Button variant="text" icon="maximize" aria-label="全屏" /></Tooltip>
          <Tooltip content="打印当前列表"><Button variant="text" icon="printer" aria-label="打印" /></Tooltip>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />气泡里只放一句话，需要多段说明时改用弹出面板或抽屉。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要在气泡里放按钮或链接：鼠标移过去气泡就消失了。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />纯图标按钮必须有气泡或无障碍名称，否则没人知道它是什么。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />触屏设备没有悬停，关键信息不能只靠气泡表达。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用态用气泡解释原因，比只变灰更有用。</li>
      </ul>
    </section>
  </div>
</template>
