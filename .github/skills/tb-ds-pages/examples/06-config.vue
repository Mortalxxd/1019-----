<script setup lang="ts">
/**
 * 样例 6 · 配置管理页
 * 覆盖：左侧 Menu 分组 + 右侧配置表单 + 未保存提示 + 只读态 + 图标/颜色选择器
 */
import { computed, ref } from 'vue'
import { Alert, Button, Col, ColorPicker, Form, FormItem, IconPicker, InputNumber, Menu, Row, Switch, message } from '@jiaotongbang/ds-vue'
import type { MenuItem } from '@jiaotongbang/ds-vue'

const ICON_CHOICES = ['route', 'truck', 'map-pin', 'palette', 'bell', 'layout-kanban']

const sections: MenuItem[] = [
  { key: 'brand', label: '品牌外观', icon: 'palette' },
  { key: 'layout', label: '布局密度', icon: 'layout-kanban' },
  { key: 'notify', label: '通知策略', icon: 'bell' },
]

const active = ref('brand')
const readonly = ref(false)

const config = ref({
  // 色板值本身是「数据」（写进配置中心），不是样式；样式里出现色值仍然违规
  primaryColor: '#1966FF',
  logoIcon: 'route',
  rowHeight: 40,
  density: 2,
  noticeEnabled: true,
  noticeRetry: 3,
})

const saved = ref(JSON.parse(JSON.stringify(config.value)))
const dirty = computed(() => JSON.stringify(config.value) !== JSON.stringify(saved.value))

function save() {
  // TODO 替换为真实提交
  saved.value = JSON.parse(JSON.stringify(config.value))
  message.success('已保存')
}

function discard() {
  config.value = JSON.parse(JSON.stringify(saved.value))
}
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">平台配置</h1>
      <p class="page-desc">左侧分组切换，右侧即时编辑；离开未保存时给出提示。</p>
      <div class="page-header-extra" style="display: flex; gap: var(--space-2)">
        <Button @click="readonly = !readonly">{{ readonly ? '解锁编辑' : '只看不改' }}</Button>
        <Button v-if="dirty" @click="discard">撤销修改</Button>
        <Button variant="primary" :disabled="!dirty || readonly" @click="save">保存</Button>
      </div>
    </div>

    <Alert v-if="dirty" tone="warning" title="有未保存的修改" description="保存或撤销后再切换分组。" show-icon />

    <Row :gutter="16">
      <Col :span="6">
        <section class="card">
          <div class="section-head">
            <h2 class="section-title">配置分组</h2>
          </div>
          <Menu
            :items="sections"
            :active-key="active"
            variant="plain"
            aria-label="配置分组"
            @select="active = String($event)"
          />
        </section>
      </Col>

      <Col :span="18">
        <section class="card">
          <div class="section-head">
            <h2 class="section-title">{{ sections.find((item) => item.key === active)?.label }}</h2>
            <p class="section-desc">改动即时生效，保存后写入配置中心。</p>
          </div>

          <Form layout="vertical">
            <template v-if="active === 'brand'">
              <FormItem label="主色" hint="只允许使用已批准的色板">
                <ColorPicker v-model="config.primaryColor" :presets="['#1966FF', '#30A46C', '#EB8D2F', '#E5484D']" :disabled="readonly" />
              </FormItem>
              <FormItem label="Logo 图标">
                <IconPicker v-model="config.logoIcon" :options="ICON_CHOICES" :disabled="readonly" />
              </FormItem>
            </template>

            <template v-else-if="active === 'layout'">
              <FormItem label="表格行高">
                <InputNumber v-model="config.rowHeight" :min="32" :max="56" :step="4" suffix="px" :disabled="readonly" />
              </FormItem>
              <FormItem label="密度档" hint="2 = 标准，1 = 紧凑">
                <InputNumber v-model="config.density" :min="1" :max="3" :step="1" :disabled="readonly" />
              </FormItem>
            </template>

            <template v-else>
              <FormItem label="启用站内通知">
                <Switch v-model="config.noticeEnabled" label="启用站内通知" :disabled="readonly" />
              </FormItem>
              <FormItem label="失败重试次数">
                <InputNumber v-model="config.noticeRetry" :min="0" :max="5" :disabled="readonly || !config.noticeEnabled" />
              </FormItem>
            </template>
          </Form>
        </section>
      </Col>
    </Row>
  </div>
</template>
