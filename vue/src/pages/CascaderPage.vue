<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Cascader from '@ds-vue/components/Cascader.vue'
import type { CascaderOption } from '@ds-vue/components/Cascader.vue'

const path = ref<string[]>(['zhejiang', 'hangzhou', 'xihu'])

const regions: CascaderOption[] = [
  {
    label: '浙江省',
    value: 'zhejiang',
    children: [
      {
        label: '杭州市',
        value: 'hangzhou',
        children: [
          { label: '西湖区', value: 'xihu' },
          { label: '滨江区', value: 'binjiang' },
          { label: '余杭区', value: 'yuhang' },
        ],
      },
      {
        label: '宁波市',
        value: 'ningbo',
        children: [
          { label: '海曙区', value: 'haishu' },
          { label: '鄞州区', value: 'yinzhou' },
        ],
      },
    ],
  },
  {
    label: '江苏省',
    value: 'jiangsu',
    children: [
      {
        label: '南京市',
        value: 'nanjing',
        children: [
          { label: '玄武区', value: 'xuanwu' },
          { label: '江宁区', value: 'jiangning' },
        ],
      },
    ],
  },
]

const mixed: CascaderOption[] = [
  {
    label: '华东',
    value: 'east',
    children: [
      { label: '上海', value: 'shanghai' },
      { label: '杭州', value: 'hz' },
      { label: '苏州（未开通）', value: 'suzhou', disabled: true },
    ],
  },
  { label: '西南', value: 'southwest', children: [{ label: '成都', value: 'chengdu' }] },
]
</script>

<template>
  <div class="page">
    <PageHeader title="级联选择" description="点一列钻一列，一路选到最末一级才落值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          级联选择用于「省市区、行业分类、组织层级」这类必须选到底的字段。
          每一列只显示上一列选中的子项，所以一眼看到的是「同级还有什么」，而不是一整棵树。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三级联动、禁用项与回填路径。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">三级联动</span>
        <div style="max-width: 360px"><Cascader v-model="path" :options="regions" placeholder="选择省 / 市 / 区" /></div>
        <span class="section-desc">当前路径：{{ path.join(' / ') || '未选' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用项</span>
        <div style="max-width: 360px"><Cascader :options="mixed" :default-value="['east', 'shanghai']" placeholder="选择城市" /></div>
        <span class="section-desc">未开通的城市置灰且不可点，避免选完才发现不支持。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">网点配置：先定区域，再定城市，最后落到区县。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 8px; max-width: 320px">
          <span class="section-desc" style="margin: 0">网点属地</span>
          <div style="max-width: 360px"><Cascader v-model="path" :options="regions" placeholder="选择省 / 市 / 区" /></div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只能选到叶子；要允许选中间层请改用树选择。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />列数控制在三列以内，四列以上横着排不下，改用逐级选择或搜索。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />回填必须显示完整路径，只显示「西湖区」在跨省时会歧义。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同层级顺序要稳定（按拼音或编码），不要按录入时间乱排。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数据量大时给搜索，靠手点钻到县级太慢。</li>
      </ul>
    </section>
  </div>
</template>
