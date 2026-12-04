<script setup lang="ts">
/**
 * 我的应用（照业务端 views/center/pages/WorkApps.vue）
 *
 * 形态照抄：两个宫格分区「我的 / 全员」，每区带数量；只有搜索框（无产品下拉）；
 * 底部「共 N 个 · 范围内序号」+ 分页器（页大小 12/24/48/96）。
 * 入口磁贴的图标底色按 seed 取色，与原型 launchPaletteOf 同构。
 */
import { computed, ref } from 'vue'
import { Button, Empty, Icon, Input, Pagination, message } from '@jiaotongbang/ds-vue'
import { centerDb, workEntries } from '../data/mock'
import type { WorkEntry } from '../data/mock'
import { toneSequence, toneStyleOf } from '../data/tones'
import { tileIconOf } from '../data/tileIcons'

const PAGE_SIZES = [12, 24, 48, 96]

const keyword = ref('')
const page = ref(1)
const pageSize = ref(24)

const platformName = computed(() => centerDb.tenants.find((t) => t.kind === 'platform')?.name ?? '')
const subtitle = computed(() =>
  platformName.value ? `${platformName.value} · 已开通的业务入口` : '已开通的业务入口',
)

const matched = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return workEntries
  return workEntries.filter((e) =>
    `${e.pageName} ${e.productName} ${e.appCode ?? ''}`.toLowerCase().includes(q),
  )
})

const mine = computed(() => matched.value.filter((e) => e.scope === 'mine'))
const all = computed(() => matched.value.filter((e) => e.scope === 'all'))
const total = computed(() => matched.value.length)

const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return matched.value.slice(start, start + pageSize.value)
})
const pagedMine = computed(() => paged.value.filter((e) => e.scope === 'mine'))
const pagedAll = computed(() => paged.value.filter((e) => e.scope === 'all'))

const rangeText = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize.value + 1
  return `${start}-${Math.min(page.value * pageSize.value, total.value)}`
})

function entrySeed(entry: WorkEntry) {
  return entry.appCode ?? entry.nodeId ?? entry.pageName
}

/** 图标按名称语义出字形，不再整列同一个 layout-grid / package */
function entryIcon(entry: WorkEntry) {
  return tileIconOf(entry.pageName, entrySeed(entry))
}

/** 图标挂在行上：模板写 `:name="entry.tileIcon"`（点号访问）才过得了图标校验 */
const mineRows = computed(() => pagedMine.value.map((e) => ({ ...e, tileIcon: entryIcon(e) })))
const allRows = computed(() => pagedAll.value.map((e) => ({ ...e, tileIcon: entryIcon(e) })))

/** 分区内按种子取色并保证相邻不同色 */
const mineTones = computed(() => toneSequence(pagedMine.value.map(entrySeed)))
const allTones = computed(() => toneSequence(pagedAll.value.map(entrySeed)))

function onSearch() {
  page.value = 1
}

function reset() {
  keyword.value = ''
  page.value = 1
}

function openEntry(entry: WorkEntry) {
  message.info(entry.path ? `打开入口：${entry.pageName}（${entry.path}）` : '该入口尚未绑定可打开的应用路径')
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">我的应用</h1>
        <p class="page-desc">{{ subtitle }}</p>
      </div>
    </div>

    <section class="card ct-stack">
      <div class="ct-pagetop">
        <div class="ct-pagetop-actions">
          <Input
            v-model="keyword"
            placeholder="搜索应用名称"
            clearable
            class="ct-search"
            @update:model-value="onSearch"
          />
          <Button variant="primary" @click="onSearch">查询</Button>
          <Button @click="reset">重置</Button>
        </div>
        <span class="ct-panel-count">共 {{ total }} 个</span>
      </div>

      <template v-if="total">
        <section v-if="pagedMine.length" class="ct-panel">
          <div class="ct-panel-head">
            <h2 class="ct-panel-title">我的</h2>
            <span class="ct-panel-count">{{ mine.length }}</span>
          </div>
          <div class="ct-tiles">
            <button
              v-for="(entry, i) in mineRows"
              :key="`mine-${entry.productId}-${entry.nodeId}-${entry.pageName}`"
              type="button"
              class="ct-tile"
              :title="`${entry.pageName} · ${entry.productName}`"
              @click="openEntry(entry)"
            >
              <span class="ct-tile-icon" :style="toneStyleOf(mineTones[i])" aria-hidden="true">
                <Icon :name="entry.tileIcon" :size="24" />
              </span>
              <span class="ct-tile-name">{{ entry.pageName }}</span>
            </button>
          </div>
        </section>

        <section v-if="pagedAll.length" class="ct-panel">
          <div class="ct-panel-head">
            <h2 class="ct-panel-title">全员</h2>
            <span class="ct-panel-count">{{ all.length }}</span>
          </div>
          <div class="ct-tiles">
            <button
              v-for="(entry, i) in allRows"
              :key="`all-${entry.productId}-${entry.nodeId}-${entry.pageName}`"
              type="button"
              class="ct-tile"
              :title="`${entry.pageName} · ${entry.productName}`"
              @click="openEntry(entry)"
            >
              <span class="ct-tile-icon" :style="toneStyleOf(allTones[i])" aria-hidden="true">
                <Icon :name="entry.tileIcon" :size="24" />
              </span>
              <span class="ct-tile-name">{{ entry.pageName }}</span>
            </button>
          </div>
        </section>
      </template>

      <Empty
        v-else
       
        title="没有匹配的应用"
        description="换个关键词，或清空搜索条件。"
        illustration="search"
      />

      <footer v-if="total" class="ct-pagefoot">
        <span>
          共 {{ total }} 个
          <span class="ct-pagefoot-range">{{ rangeText }}</span>
        </span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="PAGE_SIZES"
          show-size-changer
          align-end
        />
      </footer>
    </section>
  </div>
</template>

<style scoped>
.ct-search {
  width: 280px;
}
</style>
