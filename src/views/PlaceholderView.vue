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
  .replace(/\//g, ' . ')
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
        今天的台账都在这张桌子上。选一处翻开，改动会留下时间与签字。
      </p>
    </header>

    <div class="bench-meta">
      <span class="meta-value">{{ dateLine }}</span>
      <span class="meta-sep" aria-hidden="true"></span>
      <span class="meta-value">{{ weekday }}</span>
      <span class="meta-sep" aria-hidden="true"></span>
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
        <span class="card-tab" aria-hidden="true"></span>
        <span class="card-title">{{ entry.label }}</span>
        <span class="card-note">{{ entry.note }}</span>
        <span class="card-foot">
          <span class="card-slug">{{ entry.slug }}</span>
          <svg class="app-icon card-arrow" aria-hidden="true"><use href="#i-arrow-right" /></svg>
        </span>
        <svg class="app-icon card-mark" aria-hidden="true"><use :href="`#${entry.icon}`" /></svg>
      </button>

      <div v-if="isAdmin" class="index-slot" :style="{ '--i': entries.length }">
        <span class="slot-label">留一格</span>
        <span class="slot-note">下一条业务线会归进这里，编号接着往下排。</span>
      </div>
    </nav>

    <section class="bench-band" aria-label="当前班次">
      <div class="band-copy">
        <span class="band-label">本班</span>
        <p class="band-line">台账只记两件事：谁改的，什么时候改的。</p>
      </div>
      <div class="band-facts">
        <span class="fact"><span class="fact-k">account</span><span class="fact-v">{{ auth.username }}</span></span>
        <span class="fact"><span class="fact-k">role</span><span class="fact-v">{{ isAdmin ? 'admin' : 'editor' }}</span></span>
      </div>
      <span class="band-press pressed-mark" aria-hidden="true">
        在岗
        <span class="pressed-sub">{{ isAdmin ? 'ADMIN' : 'EDITOR' }}</span>
      </span>
    </section>

    <p v-if="route.meta.title && route.meta.title !== '首页'" class="bench-note">
      {{ route.meta.title }}功能将在后续切片中实现
    </p>

    <footer class="bench-foot">
      <span>供应链管理后台 · 台账</span>
      <span class="foot-rule" aria-hidden="true"></span>
      <span>v1.0 · 2026</span>
    </footer>
  </div>
</template>

<style scoped>
.workbench {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.bench-head { display: flex; flex-direction: column; gap: var(--space-xs); max-width: 40ch; }
.bench-title {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-3xl);
  line-height: 1.04;
  letter-spacing: -0.032em;
  color: var(--color-ink);
  animation: set-down var(--dur-long) var(--ease-spring) both;
}
.bench-sub {
  color: var(--color-ink-2);
  font-size: var(--text-sm);
  max-width: 38ch;
  animation: set-down var(--dur-long) var(--ease-spring) both;
  animation-delay: 60ms;
}

/* the day's line: mono facts, ruled above and below */
.bench-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-xs);
  padding: var(--space-xs) 0;
  border-top: var(--rule-hair) solid var(--color-rule);
  border-bottom: var(--rule-hair) solid var(--color-rule);
  font-family: var(--font-outlier);
}
.meta-label { font-size: var(--text-xs); color: var(--color-muted); }
.meta-value { font-size: var(--text-xs); color: var(--color-ink); font-variant-numeric: tabular-nums; }
.meta-sep { width: 1px; height: 12px; background: var(--color-rule); }
.bench-meta .meta-label:last-child { margin-left: auto; }

/* ---- the index: a card per destination, filed in a grid ---- */
.index-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-md);
  counter-reset: card;
  margin-top: var(--space-xs);
}
.index-card {
  counter-increment: card;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  min-height: 178px;
  padding: var(--space-lg) var(--space-md) var(--space-sm);
  border: 0;
  border-radius: var(--radius-stock);
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  color: var(--color-ink);
  text-align: left;
  cursor: pointer;
  box-shadow: var(--edge-stock), var(--cast-stock);
  animation: set-down var(--dur-long) var(--ease-spring) both;
  animation-delay: calc(80ms + var(--i, 0) * 40ms);
  transition: transform var(--dur-short) var(--ease-out), box-shadow var(--dur-short) var(--ease-out);
}
.index-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--edge-stock), var(--cast-stock-lift);
}
.index-card:active {
  transform: translateY(1px);
  box-shadow: var(--press-groove);
}

/* the corner tab: a slightly deeper grade of stock, printed with the number */
.card-tab {
  position: absolute;
  top: 0;
  left: 0;
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 var(--space-xs);
  border-radius: var(--radius-stock) 0 6px 0;
  background: var(--color-paper-2);
  box-shadow: inset 0 -1px 0 oklch(var(--shade) / 0.12);
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

.card-tab::before { content: counter(card, decimal-leading-zero); }

.card-title {
  margin-top: var(--space-2xs);
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-display);
  line-height: 1.15;
  color: var(--color-ink);
}
.card-note {
  font-size: var(--text-xs);
  line-height: 1.5;
  color: var(--color-ink-2);
  max-width: 26ch;
}
.card-foot {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin-top: auto;
  padding-top: var(--space-xs);
  border-top: var(--rule-hair) solid var(--color-rule-soft);
}
.card-slug {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.card-arrow {
  width: 14px;
  height: 14px;
  margin-left: auto;
  color: var(--color-ink-2);
  opacity: 0.4;
  transition: transform var(--dur-short) var(--ease-out), opacity var(--dur-short) var(--ease-out);
}
.index-card:hover .card-arrow { transform: translateX(3px); opacity: 1; }

/* the module's mark sits in the top-right, quiet as a printed crest */
.card-mark {
  position: absolute;
  top: var(--space-md);
  right: var(--space-md);
  width: 20px;
  height: 20px;
  color: var(--color-ink-2);
  opacity: 0.28;
  transition: opacity var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out);
}
.index-card:hover .card-mark { opacity: 0.7; color: var(--color-accent-deep); }

/* the slot nobody has claimed: ruled, not filled */
.index-slot {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  justify-content: flex-end;
  min-height: 178px;
  padding: var(--space-lg) var(--space-md) var(--space-md);
  border-radius: var(--radius-stock);
  border: var(--rule-hair) dashed var(--color-rule);
  animation: set-down var(--dur-long) var(--ease-spring) both;
  animation-delay: calc(80ms + var(--i, 0) * 40ms);
}
.slot-label {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-md);
  letter-spacing: var(--tracking-display);
  color: var(--color-ink-2);
}
.slot-note { font-size: var(--text-xs); line-height: 1.5; color: var(--color-muted); }

/* ---- the board: one ink band across the desk ---- */
.bench-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-lg);
  margin-top: var(--space-xs);
  padding: var(--space-lg);
  border-radius: var(--radius-stock);
  background-color: var(--band-bg);
  background-image: var(--tex-felt);
  background-size: 240px 240px;
  color: var(--band-ink);
  box-shadow: var(--cast-stock);
  animation: set-down var(--dur-long) var(--ease-spring) both;
  animation-delay: 300ms;
}
.band-copy { display: flex; flex-direction: column; gap: var(--space-2xs); min-width: 0; }
.band-label {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--band-mono);
}
.band-line {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-section);
  letter-spacing: var(--tracking-display);
  line-height: 1.25;
}

.band-facts {
  display: flex;
  flex: none;
  gap: var(--space-lg);
  margin-left: auto;
  padding-left: var(--space-lg);
  border-left: var(--rule-hair) solid oklch(var(--lit) / 0.18);
}
.fact { display: flex; flex-direction: column; gap: 1px; }
.fact-k {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--band-mono);
}
.fact-v {
  font-family: var(--font-outlier);
  font-size: var(--text-sm);
  color: var(--band-ink);
  font-variant-numeric: tabular-nums;
}
.band-press {
  flex: none;
  color: var(--color-accent);
  font-size: var(--text-md);
  text-shadow: 0 1px 0 oklch(var(--deep) / 0.8);
}
.band-press .pressed-sub { color: color-mix(in oklab, var(--color-accent) 78%, var(--band-ink)); }

.bench-note { color: var(--color-muted); font-size: var(--text-sm); }

.bench-foot {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
  padding-top: var(--space-sm);
  border-top: var(--rule-hair) solid var(--color-rule);
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.foot-rule { flex: 1; height: 1px; background: var(--color-rule-soft); }

@media (max-width: 1180px) {
  .index-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 860px) {
  .index-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bench-band { flex-wrap: wrap; gap: var(--space-md); }
  .band-facts { margin-left: 0; padding-left: 0; border-left: 0; }
  .band-press { margin-left: auto; }
}

@media (max-width: 560px) {
  .bench-title { font-size: var(--text-2xl); }
  .index-grid { grid-template-columns: 1fr; }
  .index-card, .index-slot { min-height: 0; }
  .bench-meta .meta-label:last-child { margin-left: 0; }
  .bench-band { flex-direction: column; align-items: flex-start; }
  .band-press { margin-left: 0; align-self: flex-end; }
  .bench-foot { flex-wrap: wrap; gap: var(--space-2xs) var(--space-sm); }
  .foot-rule { display: none; }
}
</style>
