<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Pagination from '@ds-vue/components/Pagination.vue'
import Text from '@ds-vue/components/Text.vue'

const basicPage = ref(1)
const fullPage = ref(3)
const fullSize = ref(20)
const smallPage = ref(1)
const smallSize = ref(20)
const simplePage = ref(2)
</script>

<template>
  <div class="page">
    <PageHeader title="分页器" description="把长列表切成可逐页翻阅的短列表。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          分页器与表格成套出现：左下或右下对齐，始终显示「共 N 条」。
          页码窗口固定首尾、中间保留当前页前后各两页，其余折叠成省略号，点击省略号一次跳 5 页。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础、完整（总数 / 每页条数 / 跳页）、小尺寸与极简。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础 · 只有页码</span>
        <Pagination v-model:page="basicPage" :total="86" :page-size="10" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">完整 · 总数 + 每页条数 + 跳页</span>
        <Pagination
          v-model:page="fullPage"
          v-model:page-size="fullSize"
          :total="1284"
          show-total
          show-size-changer
          show-jumper
        />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">小尺寸</span>
        <Pagination
          v-model:page="smallPage"
          v-model:page-size="smallSize"
          :total="240"
          small
          show-total
          show-size-changer
        />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">极简 · 只显示当前页 / 总页数</span>
        <Pagination v-model:page="simplePage" :total="128" :page-size="10" simple />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">贴右对齐 · 表格底部常用</span>
        <Pagination v-model:page="basicPage" :total="86" :page-size="10" align-end show-total />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">改变每页条数后回到第 1 页，避免停留在越界页码。</p>
      </div>
      <div class="demo-panel">
        <Text tone="secondary">当前第 {{ fullPage }} 页，每页 {{ fullSize }} 条，共 1,284 条</Text>
        <div style="margin-top: 12px">
          <Pagination
            v-model:page="fullPage"
            v-model:page-size="fullSize"
            :total="1284"
            show-total
            show-size-changer
            show-jumper
            align-end
          />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只有一页时也保留「共 N 条」，让人能核对筛选结果。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每页条数可选 10 / 20 / 50 / 100，默认 10。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数据量小于 10 条时改用表格内的「共 N 条」文字，不单独摆分页器。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />跳页输入框只接受数字，超出范围要夹到首尾页而不是报错。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />翻页后列表滚动回顶部，不要停在上一页的滚动位置。</li>
      </ul>
    </section>
  </div>
</template>
