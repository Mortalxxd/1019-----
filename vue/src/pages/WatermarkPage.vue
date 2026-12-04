<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Watermark from '@ds-vue/components/Watermark.vue'

const lines = ['交通帮中台', '内部资料 · 勿外传']
</script>

<template>
  <div class="page">
    <PageHeader title="水印" description="平铺在内容之上的斜排文字，只提示归属、不挡操作。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          水印用于标识「这块内容归谁、能不能外传」：报表、结算单、导出前的预览。
          它以极低的不透明度铺在内容之上，鼠标能穿透，不影响任何点击与选择。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">单行、多行与疏密深浅。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">单行</span>
        <Watermark text="交通帮中台" style="width: 100%; display: block">
          <div class="demo-panel" style="margin: 0">
            <p class="section-desc" style="margin: 0">水印铺在这一段内容之上，文字仍可正常选中与复制。</p>
          </div>
        </Watermark>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">多行</span>
        <Watermark :text="lines" :font-size="13" :gap="140" style="width: 100%; display: block">
          <div class="demo-panel" style="margin: 0; min-height: 120px">
            <p class="section-desc" style="margin: 0">两行水印常用来同时标注归属与保密级别。</p>
          </div>
        </Watermark>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">疏密与深浅</span>
        <Watermark text="结算单" :gap="80" :opacity="0.2" :rotate="-30" style="width: 100%; display: block">
          <div class="demo-panel" style="margin: 0; min-height: 120px">
            <p class="section-desc" style="margin: 0">间距小、颜色重时更醒目，但也更容易干扰阅读。</p>
          </div>
        </Watermark>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">导出预览：标注来源与「仅供内部使用」。</p>
      </div>
      <div class="demo-panel" style="padding: 0">
        <Watermark :text="['交通帮中台', '仅限内部使用']" :gap="150" style="width: 100%; display: block">
          <div style="padding: 24px; min-height: 160px">
            <h3 class="section-subtitle" style="margin: 0">2026 年 11 月运营月报</h3>
            <p class="section-desc" style="margin-top: 8px">数据来源：中台运营看板 · 生成时间 2026-12-02</p>
          </div>
        </Watermark>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />水印是提示不是防护，不能替代权限控制与脱敏。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不透明度保持很轻（约一成），压到盖住正文就失去可用性。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />文字要短：两三行以内，写清「来源 + 用途」即可。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />水印层不接收鼠标事件，绝不能挡住表单或按钮。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要把用户名、手机号这类个人信息做成水印满地铺。</li>
      </ul>
    </section>
  </div>
</template>
