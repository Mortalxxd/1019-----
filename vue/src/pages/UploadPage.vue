<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Upload from '@ds-vue/components/Upload.vue'
import type { UploadFile } from '@ds-vue/components/Upload.vue'

const files = ref<UploadFile[]>([
  { uid: 'a', name: '2026-11 运营月报.xlsx', size: 384 * 1024, status: 'done', percent: 100 },
  { uid: 'b', name: '线路调整说明.pdf', size: 1024 * 1024 * 3.2, status: 'done', percent: 100 },
])

const demo = ref<UploadFile[]>([
  { uid: 'c', name: '车辆台账.csv', size: 128 * 1024, status: 'uploading', percent: 62 },
])
</script>

<template>
  <div class="page">
    <PageHeader title="上传" description="点选或拖进来，列表里逐个说清大小与结果。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          上传区负责三件事：选文件、校验（格式 / 大小 / 数量）、把结果摆出来。
          校验不过的文件也要留在列表里并写明原因，静默丢弃会让人反复重试。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">单文件、多文件与上传中进度。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带文件列表</span>
        <Upload v-model="files" accept=".xlsx,.pdf" :max-size-mb="10" :max-count="5" />
        <span class="section-desc">已传 {{ files.length }} 个；点右侧叉号可移除。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">上传中</span>
        <Upload v-model="demo" accept=".csv" :max-count="3" hint="支持 CSV，单个不超过 5MB" />
        <span class="section-desc">上传中的行显示进度条，完成后换成文件大小。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">多文件</span>
        <Upload multiple accept=".docx,.pdf" :max-count="10" :max-size-mb="20" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">批量导入车辆台账：先下载模板，再传回填好的表格。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px">
          <span class="section-desc" style="margin: 0">1. 下载模板 → 2. 回填数据 → 3. 上传校验</span>
          <Upload accept=".xlsx" :max-count="1" :max-size-mb="10" hint="仅支持 .xlsx，单个不超过 10MB" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />格式、大小、数量三个限制要提前写在提示里，别等传完才报错。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />超限文件保留在列表并标红原因，比直接消失好排查。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />上传中要有进度或骨架，长时间空白会被当成没反应。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />支持拖拽就要支持点击，两者缺一都会让一部分人卡住。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />敏感资料上传前说明用途与保留期限，这不只是合规问题。</li>
      </ul>
    </section>
  </div>
</template>
