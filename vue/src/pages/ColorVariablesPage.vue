<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import SpecTable from '@/components/SpecTable.vue'
import {
  RADIX_LAYERS,
  neutralColorGroups,
  scalePalettes,
  semanticTokenForStep,
} from '@ds-vue/data/variables'

const DARK_TOKEN_MAP = [
  { token: 'color-bg-1', duty: '页面底色', light: '#F7F8FA', dark: '#121317' },
  { token: 'color-bg-white', duty: '卡片 / 弹窗表面', light: '#FFFFFF', dark: '#1D1E23' },
  { token: 'color-bg-4', duty: '表头 / 组件底', light: '#EFF0F3', dark: '#26272D' },
  { token: 'color-fill-2', duty: '悬停底色 / 弱边框', light: '#EFF0F3', dark: '白色 8% 叠加' },
  { token: 'color-border-2', duty: '常规边框', light: '#D8D9E0', dark: '白色 12% 叠加' },
  { token: 'color-text-1', duty: '主要文字', light: '#1E1F24', dark: '#F0F1F5' },
  { token: 'color-text-2', duty: '次要文字', light: '#62636B', dark: '#B9BBC4' },
  { token: 'color-text-3', duty: '辅助文字', light: '#8B8D97', dark: '#8B8D97' },
  { token: 'color-text-4', duty: '占位 / 禁用文字', light: '#B9BBC5', dark: '#61636C' },
  { token: 'color-primary-bg-subtle', duty: '主题色浅底', light: '#ECF3FF', dark: '主题色 16% 叠加' },
  { token: 'color-primary-text', duty: '主题色强调文字', light: '#0E44C0', dark: '#79A4FF' },
  { token: 'color-primary-solid', duty: '主题色实色底', light: '#1966FF', dark: '#1966FF（不变）' },
  { token: 'color-bg-deep', duty: '顶部标题栏', light: '#1E1F24', dark: '#1D1E23（仍为深色）' },
  { token: 'color-nav-bg', duty: '品牌深色顶栏', light: '#1C4C9C', dark: '#1C4C9C（固定深色）' },
  { token: 'color-nav-bg-deep', duty: '品牌深色侧栏', light: '#163A6E', dark: '#163A6E（固定深色）' },
]

const activeKey = ref(scalePalettes[0].key)
const palette = computed(() => scalePalettes.find((item) => item.key === activeKey.value) ?? scalePalettes[0])

const stepLabel = (step: number) => String(step).padStart(2, '0')

/** 暗色一列只有带 `#` 的才画色块，文字描述（如「白色 8% 叠加」）不画 */
const darkHex = (text: string) => (text.startsWith('#') ? text.split('（')[0] : '')
</script>

<template>
  <div class="page">
    <PageHeader title="颜色变量" description="颜色按 12 阶组织：色阶供取值，语义变量供使用。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">两层颜色管理</h2>
        <p class="section-desc">
          先保留每套颜色的 1–12 阶原始色阶，再按用途定义语义变量。页面与组件只消费语义变量，换主题时无需逐个组件改色值。
        </p>
      </div>
      <div class="layer-grid">
        <div class="layer-card">
          <div class="layer-head">
            <h3 class="layer-title">原始色阶</h3>
            <span class="layer-badge mono">1–12 阶</span>
          </div>
          <p class="layer-desc">每套颜色固定 12 阶，命名与语义职责一一对应，是颜色系统的唯一取值来源。</p>
          <div class="layer-tokens">
            <span v-for="item in scalePalettes" :key="item.key" class="mono layer-token">
              {{ item.rawPrefix }}-1 … {{ item.rawPrefix }}-12
            </span>
          </div>
        </div>
        <div class="layer-card">
          <div class="layer-head">
            <h3 class="layer-title">语义变量</h3>
            <span class="layer-badge mono">按用途命名</span>
          </div>
          <p class="layer-desc">
            用用途代替编号，组件只关心「实色背景」或「交互边框」，不关心背后取第几阶。
          </p>
          <div class="layer-tokens">
            <span
              v-for="token in ['主题色浅底', '主题色边框', '主题色实色', '主题色文字']"
              :key="token"
              class="mono layer-token"
            >
              {{ token }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">语义职责</h2>
        <p class="section-desc">
          12 阶不是把一种颜色从浅到深平均分成 12 份，而是按真实界面的使用场景分配语义职责。以下为浅色主题的分组与各套色板的逐阶定义。
        </p>
      </div>
      <div class="radix-groups">
        <div v-for="layer in RADIX_LAYERS" :key="layer.key" class="radix-group">
          <div class="radix-group-title">
            {{ layer.title }}
            <span class="mono radix-group-range">{{ layer.range }}</span>
          </div>
          <p class="radix-group-desc">{{ layer.description }}</p>
        </div>
      </div>

      <div class="scale-tabs" role="tablist" aria-label="12 阶色板">
        <button
          v-for="item in scalePalettes"
          :key="item.key"
          type="button"
          role="tab"
          :aria-selected="item.key === palette.key"
          :class="['scale-tab', item.key === palette.key ? 'is-active' : '']"
          @click="activeKey = item.key"
        >
          <span class="scale-tab-dot" :style="{ background: item.scale[8].hex }" aria-hidden="true" />
          {{ item.label }}
        </button>
      </div>

      <div class="palette-head">
        <h3 class="palette-title">
          {{ palette.label }}
          <span class="mono palette-prefix">{{ palette.rawPrefix }}-1 … {{ palette.rawPrefix }}-12</span>
        </h3>
        <p class="palette-desc">{{ palette.description }}</p>
      </div>

      <SpecTable
        :head="['阶梯', '色值', '语义职责', '语义变量', '应用示例']"
        :cell-class="[undefined, undefined, 'palette-role', undefined, 'td-muted']"
        :rows="
          palette.scale.map((step) => ({
            key: String(step.step),
            cells: [
              { kind: 'step', text: stepLabel(step.step), hex: step.hex },
              { kind: 'hex', hex: step.hex },
              `${step.name}｜${step.summary}`,
              semanticTokenForStep(palette, step.step).length
                ? { kind: 'tokens', tokens: semanticTokenForStep(palette, step.step) }
                : '—',
              step.scenario,
            ],
          }))
        "
        :min-width="940"
      />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">中性色变量</h2>
        <p class="section-desc">
          中性色承担后台的页面背景、容器、边框与文字层级，取值全部来自中性色 12 阶色板。色块按当前主题渲染，变量值一列统一标注亮色取值，暗色映射见「暗色主题」。
        </p>
      </div>
      <div v-for="group in neutralColorGroups" :key="group.key" class="token-group">
        <div class="token-group-head">
          <h3 class="token-group-title">{{ group.title }}</h3>
          <p class="token-group-desc">{{ group.description }}</p>
        </div>
        <div class="token-grid">
          <div v-for="item in group.items" :key="item.token" class="token-card">
            <span class="token-swatch" :style="{ background: `var(--${item.token})` }" aria-hidden="true" />
            <div class="token-body">
              <span class="mono token-name" :title="item.token">{{ item.token }}</span>
              <span class="mono token-value">{{ item.value }}</span>
              <span class="token-usage">{{ item.usage }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">暗色主题</h2>
        <p class="section-desc">
          标题栏右侧的「亮色 / 暗色」开关切换整站主题：不维护第二套色板，只把语义变量整体重映射，组件与页面不需要区分主题。
        </p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只切换语义变量：页面与组件样式零改动，换主题不需要逐个组件改色值。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />背景层级反转：页面底最深，越往上的容器越亮；文字方向相反。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />浅底类变量改为彩色透明叠加，避免深色界面上出现整块高亮白底。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />实色底与固定深色表面不随主题变化：第 9、10 阶与顶部标题栏保持原值。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />中性阶不重建色板：填充与描边改用白色透明叠加，天然适配任意深色底。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />阴影在深色下靠加深表达层级，遮罩透明度由 35% 提升到 60%。</li>
      </ul>
      <SpecTable
        :head="['语义变量', '职责', '亮色取值', '暗色取值']"
        :cell-class="['mono', undefined, undefined, undefined]"
        :rows="
          DARK_TOKEN_MAP.map((row) => ({
            key: row.token,
            cells: [
              row.token,
              row.duty,
              { kind: 'hex', hex: row.light },
              darkHex(row.dark) ? { kind: 'hex', hex: darkHex(row.dark), text: row.dark } : row.dark,
            ],
          }))
        "
        :min-width="820"
      />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">使用规则</h2>
        <p class="section-desc">颜色系统的价值在于职责稳定，而不是色值数量。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />页面与组件优先引用语义变量，不直接写死色值。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />第 9 阶只用于实色强调与主要操作，不作为大面积页面背景。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />输入框等交互控件常规边框取中性色第 6 阶，悬停与聚焦切到主题色第 9 阶，聚焦再叠加浅色外发光。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />第 11、12 阶是同色系文字层，后台通用正文仍使用中性色文本系统。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />暗色主题不重建色板：只重映射语义变量，浅底类改为透明叠加。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />警告色第 9 阶必须搭配深色文字；对比度不足时改用第 11 阶文字色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />新增主题色时先确定完整 12 阶色板，再映射同一批语义变量。</li>
      </ul>
    </section>
  </div>
</template>
