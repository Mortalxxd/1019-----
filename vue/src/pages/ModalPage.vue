<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Modal from '@ds-vue/components/Modal.vue'
import Button from '@ds-vue/components/Button.vue'
import Input from '@ds-vue/components/Input.vue'
import Tabs from '@ds-vue/components/Tabs.vue'

const open = ref<false | 'sm' | 'md' | 'lg' | 'xl' | 'notice' | 'loading' | 'tabs'>(false)
const busy = ref(false)
const name = ref('')
const tab = ref('basic')

function confirmWithLoading() {
  busy.value = true
  window.setTimeout(() => {
    busy.value = false
    open.value = false
  }, 1500)
}
</script>

<template>
  <div class="page">
    <PageHeader title="居中弹窗" description="需要用户当下做决定时，把注意力收拢到一件小事上。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          弹窗用于「阻断当前流程、必须立刻处理」的事：确认删除、填写一小段表单、选择一项。
          能在一屏里做完就用弹窗，内容多或需要边看背景就用抽屉。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">四档宽度、默认底栏、纯确认、加载中与多页签。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">四档宽度</span>
        <div class="btn-demo-row">
          <Button variant="tertiary" @click="open = 'sm'">确认（400）</Button>
          <Button variant="tertiary" @click="open = 'md'">默认（520）</Button>
          <Button variant="tertiary" @click="open = 'lg'">表单（640）</Button>
          <Button variant="tertiary" @click="open = 'xl'">详情（820）</Button>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">确认类 · 只有一个出口动作</span>
        <Button variant="primary" tone="danger" @click="open = 'notice'">删除线路</Button>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">提交中 · 加载时禁止关闭</span>
        <Button variant="primary" @click="open = 'loading'">提交并关闭</Button>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">多页签 · 高度按最高页签锁定</span>
        <Button variant="tertiary" @click="open = 'tabs'">打开多页签弹窗</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">弹窗里放表单时，标题写清对象，底栏按钮写明结果，不要只写「确定」。</p>
      </div>
      <div class="demo-panel">
        <Button variant="primary" icon="plus" @click="open = 'md'">新建线路</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />弹窗不叠弹窗：需要二级操作就换抽屉或页内展开。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />底栏按钮写明结果（「保存并提交」），不要只写「确定」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />危险操作的主要按钮用结果色，并写清影响范围。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />多页签弹窗高度按最高页签锁定，切页签时高度与底栏位置不动。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />打开时焦点进入弹窗、关闭后回到触发按钮，键盘用户才不会迷路。</li>
      </ul>
    </section>

    <Modal :open="open === 'sm'" size="sm" title="确认删除" description="删除后不可恢复，请确认。" @close="open = false" @confirm="open = false" />
    <Modal :open="open === 'md'" title="新建线路" description="填写基础信息，班次与票价在保存后配置。" @close="open = false">
      <div class="frm-grid is-vertical">
        <div class="frm-field is-vertical">
          <span class="frm-label">线路名称<i class="frm-req">*</i></span>
          <div class="frm-control"><Input v-model="name" placeholder="如：杭州东 — 宁波南" /></div>
        </div>
        <div class="frm-field is-vertical">
          <span class="frm-label">线路编号</span>
          <div class="frm-control"><Input placeholder="留空自动生成" /></div>
        </div>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="open = false">取消</Button>
        <Button variant="primary" @click="open = false">保存并创建</Button>
      </template>
    </Modal>
    <Modal :open="open === 'lg'" size="lg" title="线路详情" description="大档宽度用于字段较多的表单。" @close="open = false" @confirm="open = false" />
    <Modal :open="open === 'xl'" size="xl" title="运营日报" description="最大档用于需要并排对照的详情。" @close="open = false" @confirm="open = false" />
    <Modal :open="open === 'notice'" size="sm" title="删除线路" description="该线路下 12 个班次将一并删除，操作不可恢复。" @close="open = false">
      <template #footer>
        <Button variant="tertiary" @click="open = false">取消</Button>
        <Button variant="primary" tone="danger" @click="open = false">确认删除</Button>
      </template>
    </Modal>
    <Modal
      :open="open === 'loading'"
      title="提交审核"
      description="提交后进入审核流程，期间不可修改。"
      :loading="busy"
      @close="open = false"
      @confirm="confirmWithLoading"
    >
      <p class="section-desc">正在提交，请勿关闭窗口…</p>
    </Modal>
    <Modal :open="open === 'tabs'" size="lg" title="线路配置" description="切换页签时弹窗高度不变。" @close="open = false">
      <template #subheader>
        <Tabs
          v-model="tab"
          size="sm"
          :items="[
            { key: 'basic', label: '基础信息' },
            { key: 'schedule', label: '班次与票价' },
            { key: 'notice', label: '提醒设置' },
          ]"
        />
      </template>
      <div class="demo-panel">
        <p v-if="tab === 'basic'" class="section-desc">基础信息：线路名称、起讫站、里程。</p>
        <p v-else-if="tab === 'schedule'" class="section-desc">班次与票价：按工作日与节假日分别配置。</p>
        <p v-else class="section-desc">提醒设置：发车前多久推送提醒给司机。</p>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="open = false">取消</Button>
        <Button variant="primary" @click="open = false">保存</Button>
      </template>
    </Modal>
  </div>
</template>
