<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)
const form = reactive({ username: '', password: '' })

const today = new Date()
const docketDate = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
  today.getDate(),
).padStart(2, '0')}`

const docketRows = computed(() => [
  { label: '产品台账', value: '主图 / 规格 / 上下架' },
  { label: '分类层级', value: '一级 / 二级 / 排序' },
  { label: '客服配置', value: '二维码 / 联系方式' },
  { label: '账号与会员', value: '角色 / 状态 / 等级' },
])

async function submit() {
  if (loading.value) return
  if (!form.username || !form.password) {
    ElMessage.warning('请输入企业账号和密码')
    return
  }
  loading.value = true
  try {
    await auth.login(form.username, form.password)
    if (auth.mustChangePassword) {
      await router.replace({ name: 'change-password' })
    } else {
      await router.replace({ name: 'home' })
    }
  } catch {
    ElMessage.error('登录失败，请检查企业账号或密码')
  } finally {
    loading.value = false
  }
}

function openHelp() {
  ElMessage.info('如需帮助，请联系平台管理员')
}
</script>

<template>
  <div class="login-page">
    <header class="login-header">
      <div class="brand-lockup">
        <span class="brand-mark" aria-hidden="true">
          <svg class="app-icon"><use href="#i-leaf" /></svg>
        </span>
        <span class="brand-copy">
          <span class="brand-title">食材供应链管理平台</span>
          <span class="brand-mono">supply chain / 2026</span>
        </span>
      </div>
      <nav class="header-actions">
        <button type="button" class="header-link" @click="openHelp">帮助中心</button>
      </nav>
    </header>

    <main class="login-main">
      <section class="login-showcase" aria-label="平台覆盖的台账">
        <div class="showcase-head">
          <h2 class="showcase-title">把每一笔进出，<br />签在同一张纸上。</h2>
          <p class="showcase-lead">
            四条业务线共用一张台账。改动落在纸面上，写清谁改的、什么时候改的。
          </p>
        </div>

        <div class="desk-set" aria-hidden="true">
          <div class="envelope">
            <span class="envelope-window">
              <span class="envelope-to">供应链运营管理端</span>
              <span class="envelope-note">仅限授权账号</span>
            </span>
            <svg class="envelope-flap" viewBox="0 0 400 120" fill="none" preserveAspectRatio="none">
              <path d="M0 2 L200 92 L400 2" stroke="var(--color-rule)" stroke-width="1.5" />
            </svg>
          </div>

          <article class="docket">
            <header class="docket-head">
              <span class="docket-title">产品入库单</span>
              <span class="docket-no">SC · {{ docketDate }}</span>
            </header>
            <ul class="docket-rows">
              <li v-for="row in docketRows" :key="row.label">
                <span class="docket-key">{{ row.label }}</span>
                <span class="docket-value">{{ row.value }}</span>
              </li>
            </ul>
            <footer class="docket-foot">
              <span class="docket-sign">经办 <b>admin</b></span>
              <span class="docket-sign">复核 <b>待签</b></span>
            </footer>
            <span class="pressed-mark docket-press">
              已核
              <span class="pressed-sub">08:00</span>
            </span>
          </article>

          <div class="reply-card">
            <span class="reply-line">密码由总部统一下发</span>
            <span class="reply-mono">access · tier 2</span>
          </div>
        </div>
      </section>

      <section class="login-panel">
        <div class="login-sheet">
          <div class="sheet-head">
            <span class="sheet-code">acct / 登录</span>
            <span class="sheet-rule" aria-hidden="true"></span>
          </div>

          <h1 class="login-title">账号登录</h1>
          <p class="login-subtitle visually-hidden">平台覆盖 {{ ['供应商管理', '采购订单', '库存质检', '配送追踪'].join(' · ') }} 四条业务线</p>

          <el-form class="login-form" @submit.prevent="submit">
            <el-form-item>
              <el-input
                v-model="form.username"
                placeholder="企业账号"
                aria-label="企业账号"
                autocomplete="username"
                size="large"
                @keyup.enter="submit"
              />
            </el-form-item>
            <el-form-item>
              <el-input
                v-model="form.password"
                type="password"
                placeholder="密码"
                aria-label="密码"
                autocomplete="current-password"
                show-password
                size="large"
                @keyup.enter="submit"
              />
            </el-form-item>
            <el-button class="login-button" type="primary" native-type="submit" size="large" :loading="loading">
              登录
            </el-button>
          </el-form>

          <div class="sheet-foot">
            <p class="login-hint">首次登录请修改初始密码</p>
            <span class="sheet-stub">supply chain · access</span>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  background: transparent;
  color: var(--color-ink);
}

/* ---- the letterhead: type on the desk, one rule under it ---- */
.login-header {
  min-height: 84px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: 0 var(--space-xl);
  border-bottom: var(--rule-hair) solid color-mix(in oklab, var(--color-rule) 70%, transparent);
}
.brand-lockup { display: flex; align-items: center; gap: var(--space-sm); min-width: 0; }
.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 4px;
  background-color: var(--color-board);
  color: var(--color-board-type);
  box-shadow: var(--cast-stock);
}
.brand-mark .app-icon { width: 17px; height: 17px; stroke-width: 1.5; }
.brand-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.brand-title {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-sm);
  letter-spacing: var(--tracking-display);
  color: var(--color-ink);
  white-space: nowrap;
}
.brand-mono {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.header-actions { display: flex; align-items: center; }
.header-link {
  min-height: var(--hit-target);
  padding: 0 var(--space-xs);
  border: 0;
  border-radius: var(--radius-input);
  background: transparent;
  color: var(--color-ink-2);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 500;
  cursor: pointer;
  transition: color var(--dur-short) var(--ease-out);
}
.header-link:hover { color: var(--color-ink); text-decoration: underline; text-underline-offset: 0.22em; }

/* ---- the desk: the story on the left, the login sheet on the right ---- */
.login-main {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  align-items: center;
  gap: var(--space-2xl);
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;
  padding: var(--space-xl) var(--space-xl) var(--space-2xl);
}

.login-showcase {
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
  min-width: 0;
}
.showcase-head { display: flex; flex-direction: column; gap: var(--space-md); }
.showcase-title {
  max-width: none;
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-display-xl);
  line-height: 1.02;
  letter-spacing: -0.032em;
  color: var(--color-ink);
  animation: set-down var(--dur-slow) var(--ease-spring) both;
  animation-delay: 40ms;
}
.showcase-lead {
  max-width: 36ch;
  color: var(--color-ink-2);
  font-size: var(--text-sm);
  line-height: 1.65;
  animation: set-down var(--dur-slow) var(--ease-spring) both;
  animation-delay: 120ms;
}

/* ---- the paperwork: a docket laid over an envelope and a reply card ---- */
.desk-set {
  position: relative;
  width: 100%;
  max-width: 560px;
  aspect-ratio: 5 / 3.75;
  animation: fade-in var(--dur-slow) var(--ease-out) both;
  animation-delay: 180ms;
}

.envelope {
  position: absolute;
  left: 0;
  bottom: 10%;
  width: 72%;
  height: 38%;
  z-index: 1;
  border-radius: 3px;
  background-color: var(--color-paper-2);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock);
  transform: rotate(-2.4deg);
}
.envelope-window {
  position: absolute;
  left: 10%;
  bottom: 22%;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 58%;
  padding: var(--space-xs) var(--space-sm);
  border-radius: 2px;
  background: color-mix(in oklab, var(--color-paper-3) 70%, var(--color-paper));
  box-shadow: inset 0 0 0 1px oklch(var(--shade) / 0.16);
}
.envelope-to {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-ink-2);
  white-space: nowrap;
}
.envelope-note {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.envelope-flap {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: 62%;
  opacity: 0.9;
}

.docket {
  position: absolute;
  top: 0;
  right: 0;
  width: 72%;
  z-index: 2;
  padding: var(--space-md) var(--space-md) var(--space-lg);
  border-radius: 3px;
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock-lift);
  transform: rotate(1.1deg);
}
.docket-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-xs);
  padding-bottom: var(--space-xs);
  border-bottom: var(--rule-hair) solid var(--color-ink);
}
.docket-title {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--text-sm);
  color: var(--color-ink);
  white-space: nowrap;
}
.docket-no {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.docket-rows {
  list-style: none;
  margin: var(--space-2xs) 0 0;
  padding: 0;
}
.docket-rows li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-xs);
  padding: var(--space-xs) 0;
  border-bottom: var(--rule-hair) solid var(--color-rule-soft);
}
.docket-key {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-ink-2);
  white-space: nowrap;
}
.docket-value {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.docket-foot {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-sm);
  padding-top: var(--space-xs);
  border-top: var(--rule-hair) dashed var(--color-rule);
}
.docket-sign {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.docket-sign b { font-weight: 500; color: var(--color-ink-2); }
/* the stamp lands on the docket, not off its edge */
.docket-press {
  position: absolute;
  right: var(--space-md);
  bottom: var(--space-2xs);
  padding: var(--space-2xs) var(--space-sm);
  background: transparent;
  font-size: var(--text-md);
}

.reply-card {
  position: absolute;
  left: 40%;
  bottom: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: var(--space-xs) var(--space-sm);
  border-radius: 2px;
  background-color: var(--color-paper-3);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock);
  transform: rotate(2.6deg);
}
.reply-line {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-ink-2);
  white-space: nowrap;
}
.reply-mono {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

/* ---- the login sheet: the one page you sign to get in ---- */
.login-panel { display: flex; justify-content: flex-end; min-width: 0; }
.login-sheet {
  width: 100%;
  max-width: 420px;
  padding: var(--space-xl);
  border-radius: var(--radius-stock);
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock-lift);
  animation: set-down var(--dur-slow) var(--ease-spring) both;
  animation-delay: 100ms;
}
.sheet-head {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}
.sheet-code {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.sheet-rule {
  flex: 1;
  height: 1px;
  background: var(--color-rule);
}
.login-title {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-2xl);
  letter-spacing: var(--tracking-display);
  line-height: 1.05;
  color: var(--color-ink);
}

.login-form { margin-top: var(--space-lg); }
.login-form :deep(.el-form-item) { margin-bottom: var(--space-sm); }
.login-form :deep(.el-input__wrapper) { min-height: 48px; padding: 0 var(--space-sm); }
.login-form :deep(.el-input__inner) { font-size: var(--text-md); }

.login-button {
  width: 100%;
  height: 48px;
  min-height: 48px;
  margin-top: var(--space-xs);
  font-family: var(--font-body);
  font-weight: 500;
  font-size: var(--text-md);
}

.sheet-foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  padding-top: var(--space-sm);
  border-top: var(--rule-hair) dashed var(--color-rule);
}
.login-hint {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.sheet-stub {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

@media (max-width: 1080px) {
  .login-main { grid-template-columns: 1fr; gap: var(--space-xl); padding-top: var(--space-lg); }
  .login-showcase { gap: var(--space-lg); }
  .desk-set { max-width: 520px; }
  .login-panel { justify-content: flex-start; }
  .login-sheet { max-width: 520px; }
}

@media (max-width: 640px) {
  .login-header { min-height: 64px; padding: 0 var(--space-md); }
  .brand-mono { display: none; }
  .login-main { padding: var(--space-lg) var(--space-md) var(--space-xl); gap: var(--space-lg); }
  .showcase-title { font-size: 2.1rem; }
  /* on a phone only the docket comes along: it lies flat, in the flow */
  .desk-set { aspect-ratio: auto; max-width: none; }
  .envelope, .reply-card { display: none; }
  .docket {
    position: static;
    width: 100%;
    transform: none;
    box-shadow: var(--edge-stock), var(--cast-stock);
  }
  .docket-press { position: static; margin-top: var(--space-sm); }
  .login-sheet { padding: var(--space-lg); }
}
</style>
