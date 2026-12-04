<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Avatar from '@ds-vue/components/Avatar.vue'
import Text from '@ds-vue/components/Text.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="头像" description="代表一个人或一个组织，没有照片时用首字兜底。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          头像只用于「这是谁」。有人像就用照片，没有就用名称首字，绝不空着或放随机图案；
          同一列表里的头像尺寸、形状必须一致。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">三档尺寸、方形与圆形、首字兜底。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Avatar name="林悦" size="small" />
          <Avatar name="林悦" />
          <Avatar name="林悦" size="large" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">形状</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Avatar name="杭州长途运输" />
          <Avatar name="杭州长途运输" square />
          <span class="section-desc">人用圆形，组织与系统用方形。</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带文字</span>
        <div class="btn-demo-row" style="align-items: center; gap: 8px">
          <Avatar name="林悦" size="small" />
          <div>
            <Text>林悦</Text>
            <div><Text tone="tertiary" size="caption">应用管理员</Text></div>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">成员列表里头像与姓名、角色成组出现。</p>
      </div>
      <div class="demo-panel" style="display: flex; flex-direction: column; gap: 12px">
        <div v-for="person in [{ name: '林悦', role: '应用管理员' }, { name: '张伟', role: '线路调度' }, { name: '李娜', role: '财务' }]" :key="person.name" style="display: flex; align-items: center; gap: 8px">
          <Avatar :name="person.name" size="small" />
          <Text>{{ person.name }}</Text>
          <Text tone="tertiary" size="caption">{{ person.role }}</Text>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />没有照片就用名称首字，不要留空位也不要放通用剪影。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一列表尺寸统一，尺寸差只表达层级（如群主更大）。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />头像加载失败要有兜底，不能出现破图。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />头像不能单独承载信息，旁边必须有姓名或编号。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />可点击进个人页时，悬停要有明确反馈。</li>
      </ul>
    </section>
  </div>
</template>
