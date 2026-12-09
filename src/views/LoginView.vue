<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)
const form = reactive({ username: '', password: '' })

const today = new Date()
const dayLabel = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
  today.getDate(),
).padStart(2, '0')}`

/** 台账窗口里露出的三行：产品、分类归属、库存水位 */
const ledgerRows = [
  { sku: 'SKU-1042', name: '红富士苹果 · 一级', state: '已上架', price: '12.80' },
  { sku: 'SKU-0871', name: '黑猪五花 · 冷鲜', state: '已上架', price: '68.00' },
  { sku: 'SKU-1156', name: '有机菜心 · 当日', state: '草稿', price: '9.90' },
]

const ledgerFacts = [
  { key: 'products', value: '128' },
  { key: 'categories', value: '12' },
  { key: 'members', value: '46' },
]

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
          <svg class="brand-spike" viewBox="0 0 24 24">
            <path d="M12 2.6v18.8M2.6 12h18.8M5.4 5.4l13.2 13.2M18.6 5.4 5.4 18.6" />
          </svg>
        </span>
        <span class="brand-copy">
          <span class="brand-title">食材供应链管理平台</span>
          <span class="brand-mono">SUPPLY CHAIN · 2026</span>
        </span>
      </div>
      <nav class="header-actions">
        <span class="header-meta" aria-hidden="true">运营管理端</span>
        <button type="button" class="header-link" @click="openHelp">帮助中心</button>
      </nav>
    </header>

    <main class="login-main">
      <section class="login-showcase" aria-label="平台覆盖的台账">
        <div class="showcase-head">
          <h2 class="showcase-title">把每一笔进出，签在同一张纸上。</h2>
          <p class="showcase-lead">
            产品、分类、客服、会员共用一处记录。改动落在账上，写清谁改的、什么时候改的。
          </p>
        </div>

        <p class="login-subtitle visually-hidden">平台覆盖 {{ ['供应商管理', '采购订单', '库存质检', '配送追踪'].join(' · ') }} 四条业务线</p>

        <div class="ledger-window" aria-hidden="true">
          <div class="ledger-head">
            <span class="ledger-title">ledger</span>
            <span class="ledger-date">{{ dayLabel }}</span>
            <svg class="ledger-spark" viewBox="0 0 96 24" fill="none" preserveAspectRatio="none">
              <path
                d="M1 18 L14 15 L26 17 L38 10 L50 12 L62 6 L74 9 L86 4 L95 6"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span class="ledger-pill">今日 +3</span>
          </div>

          <ul class="ledger-rows">
            <li v-for="row in ledgerRows" :key="row.sku">
              <span class="row-sku">{{ row.sku }}</span>
              <span class="row-name">{{ row.name }}</span>
              <span class="row-state" :class="{ 'is-live': row.state === '已上架' }">
                <span class="row-dot" aria-hidden="true"></span>{{ row.state }}
              </span>
              <span class="row-price">¥ {{ row.price }}</span>
            </li>
          </ul>

          <div class="ledger-foot">
            <span v-for="fact in ledgerFacts" :key="fact.key" class="ledger-fact">
              <span class="fact-v">{{ fact.value }}</span>
              <span class="fact-k">{{ fact.key }}</span>
            </span>
            <span class="ledger-stamp">最后改动 08:00</span>
          </div>
        </div>
      </section>

      <section class="login-panel">
        <div class="login-sheet">
          <span class="sheet-caption">运营管理端</span>
          <h1 class="login-title">账号登录</h1>
          <p class="sheet-lead">用总部下发的企业账号进入运营管理端。</p>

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
            <span class="sheet-stub">v2.1.0</span>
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
  background: var(--color-canvas);
  color: var(--color-body);
}

/* ---- the letterhead: a cream bar with one hairline under it ---- */
.login-header {
  min-height: 76px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  padding: 0 var(--space-xl);
  border-bottom: var(--rule-hair) solid var(--color-hairline);
}
.brand-lockup { display: flex; align-items: center; gap: 12px; min-width: 0; }
/* the mark is ink on a cream tile, so it never inverts */
.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: var(--radius-md);
  background-color: var(--color-canvas);
  color: var(--color-ink);
  box-shadow: var(--edge-hair);
}
.brand-spike {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
}
.brand-copy { display: flex; flex-direction: column; gap: var(--space-3xs); min-width: 0; }
.brand-title {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: 1rem;
  letter-spacing: 0.01em;
  color: var(--color-ink);
  white-space: nowrap;
}
.brand-mono {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  color: var(--color-muted);
  white-space: nowrap;
}
.header-actions { display: flex; align-items: center; gap: var(--space-md); }
.header-meta {
  font-size: var(--text-xs);
  color: var(--color-muted);
  letter-spacing: 0.02em;
}
.header-link {
  min-height: var(--hit-target);
  padding: 0 var(--space-2xs);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-body-strong);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: color var(--dur-short) var(--ease-out);
}
.header-link:hover { color: var(--color-coral-active); }

/* ---- the page: the story on the left, the sign-in sheet on the right ---- */
.login-main {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: var(--space-2xl);
  width: 100%;
  max-width: var(--container);
  margin-inline: auto;
  padding: var(--space-xl) var(--space-xl) var(--space-2xl);
}

.login-showcase {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  min-width: 0;
}
.showcase-head { display: flex; flex-direction: column; gap: var(--space-sm); }
.showcase-title {
  max-width: 18ch;
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: clamp(2.25rem, 3.6vw, 3.4rem);
  line-height: 1.08;
  letter-spacing: -0.022em;
  color: var(--color-ink);
  text-wrap: balance;
  animation: rise var(--dur-slow) var(--ease-out) both;
}
.showcase-lead {
  max-width: 520px;
  color: var(--color-body);
  font-size: var(--text-md);
  line-height: 1.7;
  animation: rise var(--dur-slow) var(--ease-out) both;
  animation-delay: 60ms;
}

/* ---- the ledger window: real product chrome, dark on cream ---- */
.ledger-window {
  width: 100%;
  max-width: 560px;
  padding: var(--space-md);
  border-radius: var(--radius-xl);
  background-color: var(--color-dark);
  color: var(--color-on-dark);
  box-shadow: var(--shadow-window);
  animation: rise var(--dur-slow) var(--ease-out) both;
  animation-delay: 120ms;
}
.ledger-head {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  padding-bottom: var(--space-xs);
  border-bottom: 1px solid color-mix(in oklab, var(--color-on-dark) 12%, transparent);
}
.ledger-title {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-on-dark-soft);
}
.ledger-date {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: color-mix(in oklab, var(--color-on-dark-soft) 78%, transparent);
}
.ledger-spark {
  width: 72px;
  height: 20px;
  margin-left: auto;
  color: color-mix(in oklab, var(--color-teal) 82%, var(--color-on-dark));
}
.ledger-pill {
  padding: var(--space-3xs) var(--space-2xs);
  border-radius: var(--radius-pill);
  background: var(--color-coral);
  color: var(--color-coral-ink);
  font-size: 0.6875rem;
  font-weight: var(--weight-medium);
  white-space: nowrap;
}

.ledger-rows { list-style: none; margin: 0; padding: 0; }
.ledger-rows li {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) 84px 76px;
  align-items: center;
  gap: var(--space-2xs);
  padding: var(--space-sm) 0;
  border-bottom: 1px solid color-mix(in oklab, var(--color-on-dark) 9%, transparent);
}
.row-sku {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: color-mix(in oklab, var(--color-on-dark-soft) 72%, transparent);
}
.row-name {
  font-size: var(--text-xs);
  color: var(--color-on-dark);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row-state {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2xs);
  font-size: 0.6875rem;
  color: var(--color-on-dark-soft);
  white-space: nowrap;
}
.row-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--color-on-dark-soft) 70%, transparent);
}
.row-state.is-live { color: color-mix(in oklab, var(--color-success) 72%, var(--color-on-dark)); }
.row-state.is-live .row-dot { background: var(--color-success); }
.row-price {
  justify-self: end;
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-on-dark);
  font-variant-numeric: tabular-nums;
}

.ledger-foot {
  display: flex;
  align-items: baseline;
  gap: var(--space-md);
  padding-top: var(--space-sm);
}
.ledger-fact { display: inline-flex; align-items: baseline; gap: var(--space-2xs); }
.fact-v {
  font-family: var(--font-outlier);
  font-size: var(--text-sm);
  color: var(--color-on-dark);
  font-variant-numeric: tabular-nums;
}
.fact-k {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: color-mix(in oklab, var(--color-on-dark-soft) 76%, transparent);
}
.ledger-stamp {
  margin-left: auto;
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: color-mix(in oklab, var(--color-on-dark-soft) 72%, transparent);
}

/* ---- the sign-in sheet: cream, hairline, generous padding ---- */
.login-panel { display: flex; justify-content: flex-end; min-width: 0; }
.login-sheet {
  width: 100%;
  max-width: 420px;
  padding: var(--space-xl);
  border-radius: var(--radius-xl);
  background-color: var(--color-canvas);
  box-shadow: var(--edge-hair);
  animation: rise var(--dur-slow) var(--ease-out) both;
  animation-delay: 80ms;
}
.sheet-caption {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-muted);
}
.login-title {
  margin-top: var(--space-xs);
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-2xl);
  letter-spacing: var(--tracking-display);
  line-height: 1.1;
  color: var(--color-ink);
}
.sheet-lead {
  margin-top: var(--space-2xs);
  color: var(--color-muted);
  font-size: var(--text-sm);
  line-height: 1.6;
}

.login-form { margin-top: var(--space-lg); }
.login-form :deep(.el-form-item) { margin-bottom: var(--space-xs); }
.login-form :deep(.el-input__wrapper) { min-height: 48px; padding: 0 var(--space-sm); }
.login-form :deep(.el-input__inner) { font-size: var(--text-md); }

.login-button {
  width: 100%;
  height: 48px;
  min-height: 48px;
  margin-top: var(--space-2xs);
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  font-size: var(--text-md);
  border-radius: var(--radius-md);
}

.sheet-foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2xs);
  margin-top: var(--space-lg);
  padding-top: var(--space-sm);
  border-top: var(--rule-hair) solid var(--color-hairline);
}
.login-hint {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.sheet-stub {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: var(--color-muted);
  white-space: nowrap;
}

@media (max-width: 1080px) {
  .login-main { grid-template-columns: 1fr; gap: var(--space-lg); padding-top: var(--space-lg); }
  .login-showcase { gap: var(--space-md); }
  .ledger-window { max-width: 560px; }
  .login-panel { justify-content: flex-start; }
  .login-sheet { max-width: 520px; }
}

@media (max-width: 640px) {
  .login-header { min-height: 64px; padding: 0 var(--space-sm); }
  .brand-mono, .header-meta { display: none; }
  .login-main { padding: var(--space-md) var(--space-sm) var(--space-xl); gap: var(--space-md); }
  .showcase-title { font-size: 2rem; }
  .ledger-window { padding: var(--space-sm); border-radius: var(--radius-lg); }
  .ledger-rows li { grid-template-columns: 64px minmax(0, 1fr) 76px; }
  .row-price { display: none; }
  .ledger-foot { flex-wrap: wrap; gap: var(--space-2xs) var(--space-sm); }
  .ledger-stamp { margin-left: 0; }
  .login-sheet { padding: var(--space-md); }
}
</style>
