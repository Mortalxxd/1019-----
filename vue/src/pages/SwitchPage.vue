<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Switch from '@ds-vue/components/Switch.vue'
import Text from '@ds-vue/components/Text.vue'

const on = ref(true)
const small = ref(false)
const disabled = ref(true)
const list = ref([
  { key: 'sync', label: '数据自动同步', desc: '每天 06:00 从企业侧拉取最新数据', value: true },
  { key: 'notify', label: '异常提醒', desc: '运单超时未更新时推送提醒', value: true },
  { key: 'audit', label: '操作留痕', desc: '记录所有字段变更（不可关闭）', value: true, locked: true },
])
</script>

<template>
  <div class="page">
    <PageHeader title="开关" description="立即生效的是 / 否，点下去就改状态。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          开关用于「立刻生效」的设置项，拨动即提交，不再需要保存按钮。
          需要点保存才生效的场景（表单里的字段）请用复选，否则用户会以为已经存下来了。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">默认尺寸、小尺寸、禁用与带说明的设置行。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸</span>
        <div class="btn-demo-row" style="align-items: center">
          <Switch v-model="on" label="默认尺寸" />
          <Switch v-model="small" size="sm" label="小尺寸" />
          <Switch v-model="disabled" disabled label="禁用" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带说明的设置行</span>
        <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 560px">
          <div v-for="item in list" :key="item.key" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 24px">
            <div>
              <Text>{{ item.label }}</Text>
              <div><Text tone="secondary" size="caption">{{ item.desc }}</Text></div>
            </div>
            <Switch v-model="item.value" :disabled="item.locked" :label="item.label" />
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">设置面板里成列出现：左侧文字说明、右侧开关，行之间的间距保持一致。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 24px">
          <div>
            <Text>启用夜间调度</Text>
            <div><Text tone="secondary" size="caption">22:00 后自动切换到夜间排班规则</Text></div>
          </div>
          <Switch v-model="on" label="启用夜间调度" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />开关必须调完即生效；需要「保存」的场景改用复选。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标签写在开关左侧，且是完整的一句（「允许超时补录」），不要只写「是 / 否」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />关闭有副作用时（如停用同步）要二次确认并说明影响。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用开关说明原因，比如「由上级企业统一配置」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />一行只放一个开关，多个开关竖排对齐。</li>
      </ul>
    </section>
  </div>
</template>
