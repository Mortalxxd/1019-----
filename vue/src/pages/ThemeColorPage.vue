<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import ColorScaleGrid from '@/components/ColorScaleGrid.vue'
import ColorScaleTable from '@/components/ColorScaleTable.vue'
import { blueScale, brandPrimary, hexToRgb } from '@ds-vue/data/colors'

const BUTTON_STATES = [
  { key: 'default', label: '默认' },
  { key: 'hover', label: '悬停' },
  { key: 'active', label: '按下' },
  { key: 'disabled', label: '禁用' },
] as const

const MENU_ITEMS = ['线路管理', '车辆调度', '数据看板']

const buttonState = ref<(typeof BUTTON_STATES)[number]['key']>('default')
const activeMenu = ref(MENU_ITEMS[0])

const stateLabel = computed(() => BUTTON_STATES.find((item) => item.key === buttonState.value)?.label ?? '')
</script>

<template>
  <div class="page">
    <PageHeader title="主题色" description="品牌主色及其 12 阶，用于主操作与选中态。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">品牌主题色</h2>
        <p class="section-desc">品牌主色是整套色阶的基准，对应 12 阶体系中的第 9 阶。</p>
      </div>
      <div class="brand-showcase">
        <div class="brand-swatch" :style="{ background: brandPrimary.hex }">
          <span class="brand-swatch-token">Brand Primary</span>
          <div class="brand-swatch-bottom">
            <span class="brand-swatch-name">{{ brandPrimary.name }}</span>
            <span class="brand-swatch-hex mono">{{ brandPrimary.hex }}</span>
          </div>
        </div>
        <dl class="brand-meta">
          <div class="meta-row">
            <dt>颜色名称</dt>
            <dd>{{ brandPrimary.name }}</dd>
          </div>
          <div class="meta-row">
            <dt>十六进制</dt>
            <dd class="mono meta-hex">{{ brandPrimary.hex }}</dd>
          </div>
          <div class="meta-row">
            <dt>RGB 值</dt>
            <dd class="mono">{{ hexToRgb(brandPrimary.hex) }}</dd>
          </div>
          <div class="meta-row">
            <dt>用途</dt>
            <dd>{{ brandPrimary.usage }}</dd>
          </div>
          <div class="meta-row">
            <dt>标签</dt>
            <dd><span class="tag tag-light">{{ brandPrimary.token }}</span></dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">12 阶色阶</h2>
        <p class="section-desc">
          围绕品牌主色建立 12 阶蓝色体系：低阶承载背景与状态，中阶用于边框，9–10 阶用于实色操作，11–12
          阶用于强调文字。
        </p>
      </div>
      <ColorScaleGrid :items="blueScale" :badge-step="9" badge-text="主色" />
      <p class="section-footnote">
        色阶 9 固定为品牌主色 {{ brandPrimary.hex }}。各阶用途为推荐语义，文字与背景的实际对比度需要在具体场景中验证。
      </p>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">用途说明</h2>
        <p class="section-desc">语义表与上方色板共用同一份颜色数据，色值保持一致。</p>
      </div>
      <ColorScaleTable :items="blueScale" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">界面示例</h2>
        <p class="section-desc">以下示例仅用于展示主题色在界面中的视觉状态，可实际悬停、聚焦与点击体验。</p>
      </div>

      <div class="demo-grid">
        <div class="demo-block demo-block-wide">
          <div class="demo-label-row">
            <span class="demo-label">主按钮状态</span>
            <div class="state-switch" role="group" aria-label="切换主按钮状态">
              <button
                v-for="state in BUTTON_STATES"
                :key="state.key"
                type="button"
                :class="['state-switch-btn', buttonState === state.key ? 'is-active' : '']"
                :aria-pressed="buttonState === state.key"
                @click="buttonState = state.key"
              >
                {{ state.label }}
              </button>
            </div>
          </div>
          <div class="demo-stage">
            <button
              type="button"
              :class="[
                'demo-primary-btn',
                buttonState === 'hover' ? 'is-hover' : '',
                buttonState === 'active' ? 'is-active' : '',
              ]"
              :disabled="buttonState === 'disabled'"
            >
              提交订单
            </button>
            <span class="demo-hint">
              {{
                buttonState === 'default'
                  ? '保持「默认」时可真实悬停体验悬停态'
                  : `当前为「${stateLabel}」状态预览`
              }}
            </span>
          </div>
        </div>

        <div class="demo-block">
          <span class="demo-label">文字链接</span>
          <div class="demo-stage demo-stage-row">
            <div class="demo-state">
              <span class="state-caption">默认</span>
              <button type="button" class="demo-link">查看线路详情</button>
            </div>
            <div class="demo-state">
              <span class="state-caption">悬停</span>
              <button type="button" class="demo-link is-hover">查看线路详情</button>
            </div>
          </div>
        </div>

        <div class="demo-block">
          <span class="demo-label">选中菜单项</span>
          <div class="demo-stage">
            <div class="demo-menu">
              <button
                v-for="item in MENU_ITEMS"
                :key="item"
                type="button"
                :class="['demo-menu-item', activeMenu === item ? 'is-selected' : '']"
                :aria-pressed="activeMenu === item"
                @click="activeMenu = item"
              >
                {{ item }}
              </button>
            </div>
          </div>
        </div>

        <div class="demo-block">
          <span class="demo-label">输入框</span>
          <div class="demo-stage">
            <div class="demo-state">
              <span class="state-caption">默认</span>
              <input class="demo-input" placeholder="请输入线路名称" aria-label="线路名称示例" />
            </div>
            <div class="demo-state">
              <span class="state-caption">聚焦</span>
              <input class="demo-input is-focus" value="沪宁高速" readonly aria-label="聚焦状态示例" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">主题色决定品牌识别，改动前需评估对全站的影响。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要随意改变品牌主色，色阶变化应沿既有体系进行。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不要用单一色阶解决所有界面状态；背景、边框与文字各司其职。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />浅色背景色不能直接当主按钮颜色，实色操作固定用 9–10 阶。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />文字与背景必须具备足够对比度，浅底上的文字优先用 11–12 阶。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />色阶用途是推荐规则，不能替代具体场景下的可读性验证。</li>
      </ul>
    </section>
  </div>
</template>
