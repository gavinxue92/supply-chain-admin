<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const isAdmin = computed(() => auth.role === 'ADMIN')

const entries = computed(() =>
  [
    {
      path: '/products',
      label: '产品管理',
      slug: 'catalogue',
      icon: 'i-box',
      note: '维护产品、主图、分类归属与客服联系人',
    },
    {
      path: '/categories',
      label: '分类管理',
      slug: 'taxonomy',
      icon: 'i-grid',
      note: '一级与二级分类的层级、排序与启停',
    },
    ...(isAdmin.value
      ? [
          {
            path: '/contact',
            label: '客服配置',
            slug: 'service',
            icon: 'i-headset',
            note: '客服二维码、联系方式与负责范围',
          },
          {
            path: '/hot-keywords',
            label: '搜索热词',
            slug: 'keywords',
            icon: 'i-hash',
            note: '小程序搜索页的热词与排序',
          },
          {
            path: '/shop',
            label: '店铺信息',
            slug: 'storefront',
            icon: 'i-store',
            note: '店名、口号、地址、营业时间与联系方式',
          },
          {
            path: '/accounts',
            label: '账号管理',
            slug: 'accounts',
            icon: 'i-id',
            note: '管理员与运营编辑的账号、角色与状态',
          },
          {
            path: '/members',
            label: '会员管理',
            slug: 'members',
            icon: 'i-users',
            note: '会员列表、等级与活跃情况',
          },
        ]
      : []),
  ].slice(0, isAdmin.value ? 7 : 2),
)

const today = new Date()
const dateLine = today
  .toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  .replace(/\//g, '.')
const weekday = today.toLocaleDateString('zh-CN', { weekday: 'long' })

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜里好'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const roleLine = computed(() => (isAdmin.value ? '管理员 · 全部权限' : '运营编辑 · 内容权限'))

function go(path: string) {
  void router.push(path)
}
</script>

<template>
  <div class="workbench">
    <header class="bench-head">
      <h1 class="bench-title">{{ greeting }}，{{ auth.displayName }}</h1>
      <p class="bench-sub">
        今天的账都记在这处。选一个模块翻开，改动会留在账上，连同时间与签字。
      </p>
    </header>

    <div class="bench-meta">
      <span class="meta-value">{{ dateLine }}</span>
      <span class="meta-sep" aria-hidden="true"></span>
      <span class="meta-value">{{ weekday }}</span>
      <span class="meta-label">{{ roleLine }}</span>
    </div>

    <nav class="index-grid" aria-label="工作台入口">
      <button
        v-for="(entry, index) in entries"
        :key="entry.path"
        type="button"
        class="index-card"
        :style="{ '--i': index }"
        @click="go(entry.path)"
      >
        <span class="card-top">
          <span class="card-mark" aria-hidden="true">
            <svg class="app-icon"><use :href="`#${entry.icon}`" /></svg>
          </span>
          <span class="card-tab" aria-hidden="true"></span>
        </span>
        <span class="card-title">{{ entry.label }}</span>
        <span class="card-note">{{ entry.note }}</span>
        <span class="card-foot">
          <span class="card-slug">{{ entry.slug }}</span>
          <svg class="app-icon card-arrow" aria-hidden="true"><use href="#i-arrow-right" /></svg>
        </span>
      </button>

      <div v-if="isAdmin" class="index-slot" :style="{ '--i': entries.length }">
        <span class="slot-label">留一格</span>
        <span class="slot-note">下一条业务线会归进这里，编号接着往下排。</span>
      </div>
    </nav>

    <section class="bench-band" aria-label="当前班次">
      <div class="band-copy">
        <span class="band-label">本班</span>
        <p class="band-line">账只记两件事：谁改的，什么时候改的。</p>
      </div>
      <div class="band-facts">
        <span class="fact"><span class="fact-k">account</span><span class="fact-v">{{ auth.username }}</span></span>
        <span class="fact"><span class="fact-k">role</span><span class="fact-v">{{ isAdmin ? 'admin' : 'editor' }}</span></span>
      </div>
      <span class="band-press" aria-hidden="true">
        在岗
        <span class="band-press-sub">{{ isAdmin ? 'admin' : 'editor' }}</span>
      </span>
    </section>

    <p v-if="route.meta.title && route.meta.title !== '首页'" class="bench-note">
      {{ route.meta.title }}功能将在后续切片中实现
    </p>

    <footer class="bench-foot">
      <span>供应链管理后台</span>
      <span class="foot-rule" aria-hidden="true"></span>
      <span>v1.0 · 2026</span>
    </footer>
  </div>
</template>

<style scoped>
.workbench {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.bench-head { display: flex; flex-direction: column; gap: var(--space-2xs); max-width: 560px; }
.bench-title {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-3xl);
  line-height: 1.06;
  letter-spacing: -0.024em;
  color: var(--color-ink);
  animation: rise var(--dur-long) var(--ease-out) both;
}
.bench-sub {
  color: var(--color-body);
  font-size: var(--text-md);
  max-width: 520px;
  line-height: 1.65;
  animation: rise var(--dur-long) var(--ease-out) both;
  animation-delay: 40ms;
}

/* the day's line: mono facts, ruled above and below */
.bench-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2xs);
  padding: var(--space-2xs) 0;
  border-top: var(--rule-hair) solid var(--color-hairline);
  border-bottom: var(--rule-hair) solid var(--color-hairline);
  font-family: var(--font-outlier);
}
.meta-label {
  margin-left: auto;
  font-family: var(--font-body);
  font-size: var(--text-xs);
  letter-spacing: 0.02em;
  color: var(--color-muted);
}
.meta-value { font-size: var(--text-xs); color: var(--color-body-strong); font-variant-numeric: tabular-nums; }
.meta-sep { width: 1px; height: 11px; background: var(--color-hairline); }

/* ---- the index: cream cards, hairline only, colour on hover ---- */
.index-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-sm);
  counter-reset: card;
  margin-top: var(--space-2xs);
}
.index-card {
  counter-increment: card;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  min-height: 186px;
  padding: var(--space-md);
  border: 0;
  border-radius: var(--radius-lg);
  background-color: var(--color-canvas);
  color: var(--color-ink);
  text-align: left;
  cursor: pointer;
  box-shadow: var(--edge-hair);
  animation: rise var(--dur-long) var(--ease-out) both;
  animation-delay: calc(60ms + var(--i, 0) * 35ms);
  transition: background-color var(--dur-short) var(--ease-out), box-shadow var(--dur-short) var(--ease-out);
}
.index-card:hover {
  background-color: var(--color-surface-soft);
  box-shadow: inset 0 0 0 1px var(--color-hairline);
}
.index-card:active { background-color: var(--color-surface-card); }

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2xs);
}
/* the module's mark sits in a quiet tile */
.card-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background: var(--color-surface-soft);
  color: var(--color-body-strong);
  transition: background-color var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out);
}
.card-mark .app-icon { width: 18px; height: 18px; }
.index-card:hover .card-mark { background: var(--color-surface-card); color: var(--color-coral-active); }

/* the number is a caption, not a tab */
.card-tab {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: var(--color-muted-soft);
  white-space: nowrap;
}
.card-tab::before { content: counter(card, decimal-leading-zero); }

.card-title {
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  font-size: var(--text-title);
  letter-spacing: 0;
  line-height: 1.3;
  color: var(--color-ink);
}
.card-note {
  font-size: var(--text-sm);
  line-height: 1.55;
  color: var(--color-muted);
}
.card-foot {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  margin-top: auto;
  padding-top: var(--space-2xs);
  border-top: var(--rule-hair) solid var(--color-hairline-soft);
}
.card-slug {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: var(--color-muted);
}
.card-arrow {
  width: 14px;
  height: 14px;
  margin-left: auto;
  color: var(--color-muted);
  opacity: 0.6;
  transition: transform var(--dur-short) var(--ease-out), opacity var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out);
}
.index-card:hover .card-arrow { transform: translateX(3px); opacity: 1; color: var(--color-coral-active); }

/* the slot nobody has claimed: ruled, not filled */
.index-slot {
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  justify-content: flex-end;
  min-height: 186px;
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  box-shadow: inset 0 0 0 1px var(--color-hairline);
  animation: rise var(--dur-long) var(--ease-out) both;
  animation-delay: calc(60ms + var(--i, 0) * 35ms);
}
.slot-label {
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  font-size: var(--text-md);
  color: var(--color-body-strong);
}
.slot-note { font-size: var(--text-xs); line-height: 1.55; color: var(--color-muted); }

/* ---- the band: one dark product strip across the canvas ---- */
.bench-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-lg);
  margin-top: var(--space-2xs);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-lg);
  background-color: var(--color-dark);
  color: var(--color-on-dark);
  animation: rise var(--dur-long) var(--ease-out) both;
  animation-delay: 240ms;
}
.band-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.band-label {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: color-mix(in oklab, var(--color-on-dark) 74%, transparent);
}
.band-line {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-lg);
  letter-spacing: -0.01em;
  line-height: 1.35;
  color: var(--color-on-dark);
}

.band-facts {
  display: flex;
  flex: none;
  gap: var(--space-md);
  margin-left: auto;
  padding-left: var(--space-md);
  border-left: 1px solid color-mix(in oklab, var(--color-on-dark) 16%, transparent);
}
.fact { display: flex; flex-direction: column; gap: 2px; }
.fact-k {
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: color-mix(in oklab, var(--color-on-dark-soft) 84%, transparent);
}
.fact-v {
  font-family: var(--font-outlier);
  font-size: var(--text-sm);
  color: var(--color-on-dark);
  font-variant-numeric: tabular-nums;
}
.band-press {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3xs);
  flex: none;
  padding: var(--space-3xs) var(--space-2xs);
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--color-success) 18%, transparent);
  color: color-mix(in oklab, var(--color-success) 62%, var(--color-on-dark));
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  white-space: nowrap;
}
.band-press-sub {
  font-family: var(--font-outlier);
  font-size: 0.625rem;
  opacity: 0.85;
}

.bench-note { color: var(--color-muted); font-size: var(--text-sm); }

.bench-foot {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  margin-top: var(--space-2xs);
  padding-top: var(--space-2xs);
  border-top: var(--rule-hair) solid var(--color-hairline);
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: var(--color-muted);
}
.foot-rule { flex: 1; height: 1px; background: var(--color-hairline-soft); }

@media (max-width: 1180px) {
  .index-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 860px) {
  .index-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bench-band { flex-wrap: wrap; gap: var(--space-sm); }
  .band-facts { margin-left: 0; padding-left: 0; border-left: 0; }
  .band-press { margin-left: auto; }
}

@media (max-width: 560px) {
  .bench-title { font-size: var(--text-2xl); }
  .index-grid { grid-template-columns: 1fr; }
  .index-card, .index-slot { min-height: 0; }
  .meta-label { margin-left: 0; }
  .bench-band { flex-direction: column; align-items: flex-start; }
  .band-press { margin-left: 0; align-self: flex-end; }
  .bench-foot { flex-wrap: wrap; gap: 2px var(--space-2xs); }
  .foot-rule { display: none; }
}
</style>
