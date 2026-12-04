<script setup lang="ts">
import { useRoute } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import Empty from '@ds-vue/components/Empty.vue'
import Button from '@ds-vue/components/Button.vue'
import { NAV_FLAT } from '@/data/nav'

/**
 * 非 P0 页面：目录里照常登记（保持与 React 站同一套信息架构），
 * 但页面明确写「Vue 版尚未接入」，不给假内容、不摆占位演示。
 */
const route = useRoute()
const meta = () => NAV_FLAT.find((item) => item.path === route.path)
</script>

<template>
  <div class="page">
    <PageHeader
      :title="meta()?.label ?? '页面未接入'"
      :description="`这个页面在 Vue 版组件库里还没有对应实现（React 版已有）。`"
    />
    <section class="card">
      <h2 class="section-title">当前状态</h2>
      <Empty title="Vue 版尚未接入" :description="`${meta()?.label ?? ''} ${meta()?.en ?? ''} 的规范页将在后续批次补齐。`">
        <template #extra>
          <Button variant="secondary" icon="arrow-left" @click="$router.push('/')">回到首页看已接入范围</Button>
        </template>
      </Empty>
    </section>
  </div>
</template>
