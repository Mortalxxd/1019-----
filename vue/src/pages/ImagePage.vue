<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Image from '@ds-vue/components/Image.vue'
import shotA from '@/assets/demo/venue-a.svg'
import shotB from '@/assets/demo/venue-b.svg'
</script>

<template>
  <div class="page">
    <PageHeader title="图片" description="等比填充的图片，点开可看大图。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          图片框只负责一件事：在给定宽高里把图放稳，不拉伸、不压扁，多出来的部分裁掉。
          想看细节时点开大图，遮罩上按 Esc 或点空白处关闭。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">等比填充、固定尺寸与加载失败。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">等比填充</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Image :src="shotA" alt="示例图片一" :width="160" :height="110" />
          <Image :src="shotB" alt="示例图片二" :width="220" :height="110" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">关闭预览</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Image :src="shotA" alt="仅展示" :width="160" :height="110" :preview="false" />
          <span class="section-desc">纯展示场景关掉预览，避免点了没反应或误触全屏。</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">加载失败</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Image src="/not-exist/image.png" alt="失效图片" :width="160" :height="110" fallback="图片已删除" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">车辆档案：同一辆车的主图与随拍。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <Image :src="shotB" alt="车辆主图" :width="200" :height="130" />
          <Image :src="shotA" alt="车辆随拍" :width="120" :height="90" />
          <Image :src="shotA" alt="车辆随拍二" :width="120" :height="90" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />宽高必须写死或由容器约束，不写会让图片按原图尺寸撑破布局。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一列表内的图片框尺寸保持一致，裁切比例统一才不显得凌乱。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />必须提供替代文字，读屏和加载失败时都靠它说明内容。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载失败给一句能看懂的原因（「图片已删除」），别只留一个破图图标。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />图片不是按钮：需要「点击查看」时，让预览行为本身说话，不要再叠一层按钮。</li>
      </ul>
    </section>
  </div>
</template>
