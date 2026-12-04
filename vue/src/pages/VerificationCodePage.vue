<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import VerificationCode from '@ds-vue/components/VerificationCode.vue'
import Button from '@ds-vue/components/Button.vue'
import Link from '@ds-vue/components/Link.vue'

const code = ref('')
const shortCode = ref('82')
const done = ref('')
</script>

<template>
  <div class="page">
    <PageHeader title="验证码" description="一位一格，输入自动前进，整串可粘贴。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          验证码用于「确认这个手机号确实是你的」这类一次性校验。分格显示是为了让人一眼看出输了几位；
          输满即提交，不需要再点一次按钮。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">六位、四位与错误态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">六位</span>
        <VerificationCode v-model="code" @complete="done = $event" />
        <span class="section-desc">当前：{{ code || '未填' }}{{ done ? `，已完整输入 ${done}` : '' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">四位</span>
        <VerificationCode v-model="shortCode" :length="4" aria-label="短信验证码" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">状态</span>
        <div class="btn-demo-row" style="align-items: center; gap: 24px; flex-wrap: wrap">
          <VerificationCode :default-value="'11'" error aria-label="错误验证码" />
          <VerificationCode :default-value="'1234'" :length="4" disabled aria-label="禁用验证码" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">登录二次校验：填码 + 重新发送倒计时。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px; max-width: 360px">
          <span class="section-desc" style="margin: 0">验证码已发送至 138****6789</span>
          <VerificationCode v-model="code" />
          <div class="btn-demo-row" style="align-items: center; gap: 12px">
            <Button variant="primary" size="small">校验</Button>
            <Link href="#/components/verification-code">重新发送（58s）</Link>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />位数与后端一致，别前端六位后端四位。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只收数字；字母要不要收在需求里说清，别靠输入法过滤。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />支持整串粘贴，这是短信验证码最常见的录入方式。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />要有「重新发送」与倒计时，否则用户收不到码就卡死在页面上。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />错误态要说清「验证码不正确或已过期」，只标红框等于没说。</li>
      </ul>
    </section>
  </div>
</template>
