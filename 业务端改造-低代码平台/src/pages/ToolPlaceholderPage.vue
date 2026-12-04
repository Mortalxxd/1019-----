<script setup lang="ts">
/**
 * 平台工具占位页（照业务端 views/center/pages/ToolPlaceholder.vue）
 * 数据底座 / 低代码平台两个入口在原型里就是占位，不是完整功能——照抄，不自己发挥。
 *
 * 空态一律用 `Empty`：它自带中台规范的四套缺省页插画（default / search / filter / data）。
 * 不要拿 `Icon` + 文字自己拼「占位页」——那样既没有插画，也拿不到插图的语义。
 */
import { computed } from 'vue'
import { Empty } from '@jiaotongbang/ds-vue'
import { route } from '../store'

const title = computed(() => (route.key === 'builder' ? '低代码平台' : '数据底座'))
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-desc">平台工具入口，能力建设中</p>
      </div>
    </div>

    <section class="card">
      <Empty
        size="lg"
        :title="title"
        description="能力建设中，敬请期待。统一管理中心暂不嵌入或跳转该工具。"
      />
    </section>
  </div>
</template>
