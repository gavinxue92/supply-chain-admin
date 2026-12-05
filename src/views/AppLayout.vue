<script setup lang="ts">
import axios from 'axios'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../stores/auth'
import { useIsMobile } from '../composables/useIsMobile'
import type { AccountApiResult } from '../types/account'

type MenuIcon = 'box' | 'grid' | 'headset' | 'hash' | 'store' | 'id' | 'users'
interface MenuItem {
  index: string
  label: string
  icon: MenuIcon
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const themeStorageKey = 'supply-chain-admin-theme'
function readDarkPreference(): boolean {
  try {
    return localStorage.getItem(themeStorageKey) === 'dark'
  } catch {
    return false
  }
}

const darkMode = ref(readDarkPreference())
const collapsed = ref(false)

const isMobile = useIsMobile()
/** 手机上侧边栏是浮层抽屉，这个开关只在 isMobile 时生效 */
const drawerOpen = ref(false)

// 抽屉打开时锁住页面滚动，否则手指滑的是背后的列表
watch(drawerOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open && isMobile.value ? 'hidden' : ''
})

// 手机上点导航跳转后必须收起抽屉，否则会盖住刚打开的页面
watch(
  () => route.path,
  () => {
    drawerOpen.value = false
  },
)

// 切到桌面宽度时把抽屉状态复位，避免溢出到桌面布局
watch(isMobile, (mobile) => {
  if (!mobile) {
    drawerOpen.value = false
    document.body.style.overflow = ''
  }
})

watch(
  darkMode,
  (value) => {
    document.documentElement.classList.toggle('dark', value)
    try {
      localStorage.setItem(themeStorageKey, value ? 'dark' : 'light')
    } catch {
      // 隐私模式下忽略主题持久化失败。
    }
  },
  { immediate: true },
)

const menuItems = computed<MenuItem[]>(() => [
  { index: '/products', label: '产品管理', icon: 'box' },
  { index: '/categories', label: '分类管理', icon: 'grid' },
  ...(auth.role === 'ADMIN'
    ? ([
        { index: '/contact', label: '客服配置', icon: 'headset' },
        { index: '/hot-keywords', label: '搜索热词', icon: 'hash' },
        { index: '/shop', label: '店铺信息', icon: 'store' },
        { index: '/accounts', label: '账号管理', icon: 'id' },
        { index: '/members', label: '会员管理', icon: 'users' },
      ] as MenuItem[])
    : []),
])

const roleLabel = computed(() => (auth.role === 'ADMIN' ? '管理员' : '运营编辑'))
const currentTitle = computed(() => String(route.meta.title ?? ''))

const avatarInitials = computed(() => {
  const name = auth.displayName.trim()
  if (!name) return '?'
  if (/[^\x00-\x7F]/.test(name)) return name.slice(0, 2)
  const parts = name.split(/[\s_.@-]+/).filter(Boolean)
  return parts.length > 1
    ? parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : name.slice(0, 2).toUpperCase()
})

/** 台面上的钟：值班的人随时知道现在几点 */
const now = ref(new Date())
const clockLabel = computed(() =>
  now.value.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
)
const dateLabel = computed(() =>
  now.value.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }).replace(/\//g, '.'),
)
let clockTimer: number | undefined

const userMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

function onDocumentClick(event: MouseEvent) {
  if (
    userMenuOpen.value &&
    userMenuRef.value &&
    !userMenuRef.value.contains(event.target as Node)
  ) {
    userMenuOpen.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (drawerOpen.value) drawerOpen.value = false
  if (userMenuOpen.value) userMenuOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
  clockTimer = window.setInterval(() => {
    now.value = new Date()
  }, 20000)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
  if (clockTimer) window.clearInterval(clockTimer)
  document.body.style.overflow = ''
})

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value
}

function toggleDrawer() {
  drawerOpen.value = !drawerOpen.value
}

const nicknameDialogVisible = ref(false)
const nicknameSaving = ref(false)
const nicknameError = ref('')
const nicknameForm = reactive({ nickname: '' })

function navigate(index: string) {
  drawerOpen.value = false
  if (route.path !== index) void router.push(index)
}

function toggleDarkMode() {
  darkMode.value = !darkMode.value
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
}

function openNicknameDialog() {
  userMenuOpen.value = false
  nicknameForm.nickname = auth.nickname ?? ''
  nicknameError.value = ''
  nicknameDialogVisible.value = true
}

function nicknameErrorMessage(error: unknown): string {
  if (axios.isAxiosError<AccountApiResult<unknown>>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string' && message.length > 0) return message
    if (!error.response) return '无法连接服务器，请检查网络后重试'
  }
  if (error instanceof Error && error.message) return error.message
  return '更新昵称失败，请稍后重试'
}

async function submitNickname() {
  if (nicknameSaving.value) return
  const value = nicknameForm.nickname.trim()
  if (value.length > 50) {
    nicknameError.value = '昵称不能超过 50 个字符'
    return
  }
  nicknameSaving.value = true
  try {
    await auth.updateNickname(value || null)
    nicknameDialogVisible.value = false
    ElMessage.success('昵称已更新')
  } catch (error) {
    nicknameError.value = nicknameErrorMessage(error)
  } finally {
    nicknameSaving.value = false
  }
}

async function logout() {
  userMenuOpen.value = false
  await ElMessageBox.confirm('确认退出当前账号？', '退出登录', {
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await auth.logout()
    await router.replace({ name: 'login' })
  }).catch(() => undefined)
}
</script>

<template>
  <div class="app-shell" :class="{ 'is-board-collapsed': collapsed && !isMobile }">

    <aside
      class="app-aside app-board"
      :class="{
        'is-collapsed': collapsed && !isMobile,
        'is-drawer': isMobile,
        'is-open': isMobile && drawerOpen,
      }"
    >
      <div class="header-brand board-head" :class="{ 'is-collapsed': collapsed && !isMobile }">
        <span class="board-mark" aria-hidden="true">
          <svg class="app-icon"><use href="#i-leaf" /></svg>
        </span>
        <span v-if="!collapsed || isMobile" class="board-wordmark">
          <span class="board-name">供应链管理</span>
          <span class="board-strap">scm / 台账</span>
        </span>
      </div>

      <nav class="app-nav" aria-label="主导航">
        <button
          v-for="(item, position) in menuItems"
          :key="item.index"
          type="button"
          class="nav-item"
          :class="{ 'is-active': route.path === item.index }"
          :title="collapsed && !isMobile ? item.label : undefined"
          @click="navigate(item.index)"
        >
          <span class="nav-index" aria-hidden="true">{{ String(position + 1).padStart(2, '0') }}</span>
          <svg class="app-icon" aria-hidden="true"><use :href="`#i-${item.icon}`" /></svg>
          <span v-if="!collapsed || isMobile" class="nav-label">{{ item.label }}</span>
        </button>
      </nav>

      <div class="board-foot">
        <button
          type="button"
          class="board-action"
          :title="darkMode ? '切换浅色模式' : '切换深色模式'"
          @click="toggleDarkMode"
        >
          <svg class="app-icon" aria-hidden="true">
            <use :href="darkMode ? '#i-sun' : '#i-moon'" />
          </svg>
          <span v-if="!collapsed || isMobile" class="board-action-label">
            {{ darkMode ? '浅色模式' : '深色模式' }}
          </span>
        </button>
        <button
          v-if="!isMobile"
          type="button"
          class="board-action"
          :title="collapsed ? '展开侧边栏' : '收起侧边栏'"
          @click="toggleCollapsed"
        >
          <svg class="app-icon" aria-hidden="true">
            <use :href="collapsed ? '#i-panel-open' : '#i-panel'" />
          </svg>
          <span v-if="!collapsed" class="board-action-label">收起</span>
        </button>
        <span v-if="!collapsed || isMobile" class="board-version">v1.0 · 2026</span>
      </div>
    </aside>

    <div class="app-canvas">
      <header class="app-header">
        <button
          v-if="isMobile"
          type="button"
          class="drawer-toggle"
          :aria-expanded="drawerOpen"
          :aria-label="drawerOpen ? '关闭导航菜单' : '打开导航菜单'"
          @click.stop="toggleDrawer"
        >
          <svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <el-breadcrumb separator="/" class="header-breadcrumb">
          <el-breadcrumb-item :to="{ name: 'home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item v-if="currentTitle && route.name !== 'home'">{{ currentTitle }}</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="header-right">
          <span class="header-clock" aria-hidden="true">
            <span class="clock-time">{{ clockLabel }}</span>
            <span class="clock-date">{{ dateLabel }}</span>
          </span>
          <div ref="userMenuRef" class="user-menu">
            <button
              type="button"
              class="user-trigger"
              :class="{ 'is-open': userMenuOpen }"
              aria-haspopup="menu"
              :aria-expanded="userMenuOpen"
              @click="toggleUserMenu"
            >
              <span class="user-avatar">{{ avatarInitials }}</span>
              <span class="user-meta">
                <span class="user-name">{{ auth.displayName }}</span>
                <span class="user-role">{{ roleLabel }}</span>
              </span>
              <svg class="app-icon user-chevron" :class="{ 'is-open': userMenuOpen }" aria-hidden="true">
                <use href="#i-chevron-down" />
              </svg>
            </button>

            <div v-if="userMenuOpen" class="user-dropdown" role="menu">
              <div class="dropdown-profile">
                <span class="dropdown-name">{{ auth.displayName }}</span>
                <span class="dropdown-subtitle">{{ auth.username }}</span>
              </div>
              <div class="dropdown-divider"></div>
              <button type="button" class="dropdown-item" role="menuitem" @click="openNicknameDialog">
                <svg class="app-icon" aria-hidden="true"><use href="#i-edit" /></svg>
                <span>修改昵称</span>
              </button>
              <div class="dropdown-divider"></div>
              <button type="button" class="dropdown-item is-danger" role="menuitem" @click="logout">
                <svg class="app-icon" aria-hidden="true"><use href="#i-logout" /></svg>
                <span>退出登录</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="app-main">
        <router-view />
      </main>
    </div>

    <div
      v-if="isMobile && drawerOpen"
      class="aside-scrim"
      aria-hidden="true"
      @click="drawerOpen = false"
    />

    <el-dialog v-model="nicknameDialogVisible" title="修改昵称" width="440px" destroy-on-close>
      <el-form label-width="80px" @submit.prevent="submitNickname">
        <el-form-item label="昵称">
          <el-input
            v-model="nicknameForm.nickname"
            placeholder="请输入昵称，最多 50 个字符；留空可清除昵称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-alert
          v-if="nicknameError"
          :title="nicknameError"
          type="error"
          show-icon
          :closable="false"
        />
      </el-form>
      <template #footer>
        <el-button @click="nicknameDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="nicknameSaving" @click="submitNickname">
          保存昵称
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.app-shell {
  --board-w: 244px;
  display: flex;
  align-items: stretch;
  min-height: 100svh;
  background: transparent;
}
.app-shell.is-board-collapsed { --board-w: 76px; }

/* ---- the board: one ink panel clamp to the left edge of the desk ---- */
.app-board {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: var(--z-sticky-nav);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  width: var(--board-w);
  padding: var(--space-lg) var(--space-sm) var(--space-md);
  background-color: var(--color-board);
  background-image: var(--tex-board);
  background-size: 160px 160px;
  color: var(--color-board-type);
  box-shadow: 1px 0 0 oklch(var(--lit) / 0.08), 10px 0 26px -22px oklch(var(--deep) / 0.9);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.board-head {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 0 var(--space-xs) var(--space-md);
  border-bottom: var(--rule-hair) solid oklch(var(--lit) / 0.14);
  min-width: 0;
}
.board-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 4px;
  background-color: var(--color-board-type);
  color: var(--color-board);
}
.board-mark .app-icon { width: 18px; height: 18px; stroke-width: 1.5; }
.board-wordmark { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.board-name {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: var(--text-md);
  line-height: 1.2;
  letter-spacing: var(--tracking-display);
  color: var(--color-board-type);
  white-space: nowrap;
}
.board-strap {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-board-muted);
  white-space: nowrap;
}

/* ---- the index: each destination is a tab filed against the board ---- */
.app-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  min-height: 0;
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  min-height: 40px;
  padding: 0 var(--space-xs);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--color-board-muted);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--dur-short) var(--ease-out), background-color var(--dur-short) var(--ease-out), transform var(--dur-short) var(--ease-out);
}
.nav-item .app-icon { color: currentColor; opacity: 0.85; }
.nav-item:hover {
  color: var(--color-board-type);
  background: oklch(var(--lit) / 0.07);
}
.nav-item.is-active {
  color: var(--color-ink);
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), 6px 5px 12px -8px oklch(var(--deep) / 0.8);
  transform: translateX(10px);
}
.nav-item.is-active .app-icon { color: var(--color-accent-deep); opacity: 1; }
.nav-index {
  width: 2ch;
  flex: none;
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
  opacity: 0.62;
}
.nav-label { overflow: hidden; text-overflow: ellipsis; }

.app-board.is-collapsed .board-head { justify-content: center; padding-inline: 0; }
.app-board.is-collapsed .nav-item { justify-content: center; padding: 0; }
.app-board.is-collapsed .nav-index { display: none; }
.app-board.is-collapsed .nav-item.is-active { transform: none; }

/* ---- the foot of the board: two small actions and the version, ruled off ---- */
.board-foot {
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  margin-top: auto;
  padding-top: var(--space-sm);
  border-top: var(--rule-hair) solid oklch(var(--lit) / 0.14);
}
.board-action {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  min-height: 36px;
  padding: 0 var(--space-xs);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--color-board-muted);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out);
}
.board-action:hover { color: var(--color-board-type); background: oklch(var(--lit) / 0.07); }
.board-action .app-icon { width: 16px; height: 16px; }
.app-board.is-collapsed .board-action { justify-content: center; padding: 0; }
.board-version {
  padding: var(--space-2xs) var(--space-xs) 0;
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: oklch(var(--lit) / 0.34);
}

/* ---- the canvas: letterhead, then the sheet you are working on ---- */
.app-canvas {
  flex: 1;
  min-width: 0;
  margin-left: var(--board-w);
  display: flex;
  flex-direction: column;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  min-height: 64px;
  padding: 0 var(--space-xl);
  background: var(--app-header-bg);
  backdrop-filter: blur(6px);
  border-bottom: var(--rule-hair) solid color-mix(in oklab, var(--color-rule) 80%, transparent);
}

.drawer-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hit-target);
  height: var(--hit-target);
  border: 0;
  border-radius: var(--radius-input);
  background-color: var(--color-cotton);
  color: var(--color-ink);
  cursor: pointer;
  box-shadow: var(--edge-stock), var(--cast-stock);
}
.drawer-toggle:active { transform: translateY(1px); box-shadow: var(--shadow-key-press); }

.header-breadcrumb {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.header-breadcrumb :deep(.el-breadcrumb__item) { float: none; display: inline-flex; align-items: center; }
.header-breadcrumb :deep(.el-breadcrumb__inner) { font-weight: 500; }
.header-breadcrumb :deep(.el-breadcrumb__inner.is-link:hover) { color: var(--color-ink); }

.header-right {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex: none;
}

.header-clock {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-2xs);
  padding-right: var(--space-sm);
  border-right: var(--rule-hair) solid var(--color-rule);
  font-family: var(--font-outlier);
  color: var(--color-ink-2);
}
.clock-time {
  font-size: var(--text-xs);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.clock-date {
  font-size: var(--text-xs);
  color: var(--color-muted);
}

.user-menu { position: relative; }

.user-trigger {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-height: 40px;
  padding: var(--space-3xs) var(--space-2xs) var(--space-3xs) var(--space-3xs);
  border: 0;
  border-radius: var(--radius-input);
  background: transparent;
  color: var(--color-ink);
  white-space: nowrap;
  cursor: pointer;
  text-align: left;
  transition: background-color var(--dur-short) var(--ease-out), box-shadow var(--dur-short) var(--ease-out);
}
.user-trigger:hover,
.user-trigger.is-open {
  background-color: var(--color-paper-2);
  box-shadow: inset 0 0 0 1px var(--color-rule);
}

.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 50%;
  background-color: var(--color-cotton);
  color: var(--color-ink);
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--text-xs);
  box-shadow: inset 0 0 0 1px var(--color-rule), 0 1px 2px -1px var(--cast-tint);
}

.user-meta { display: flex; flex-direction: column; gap: 0; min-width: 0; }
.user-name {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 12ch;
}
.user-role {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.user-chevron {
  width: 14px;
  height: 14px;
  color: var(--color-muted);
  transition: transform var(--dur-short) var(--ease-out);
}
.user-chevron.is-open { transform: rotate(180deg); }

/* the dropdown is another slip of cotton laid on the desk */
.user-dropdown {
  position: absolute;
  top: calc(100% + var(--space-xs));
  right: 0;
  z-index: var(--z-dropdown);
  min-width: 220px;
  padding: var(--space-2xs);
  border-radius: var(--radius-stock);
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock-lift);
  animation: set-down var(--dur-short) var(--ease-out) both;
}
.dropdown-profile { display: flex; flex-direction: column; gap: 2px; padding: var(--space-xs) var(--space-sm); }
.dropdown-name {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--text-sm);
  color: var(--color-ink);
}
.dropdown-subtitle {
  font-family: var(--font-outlier);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.dropdown-divider {
  height: 1px;
  margin: var(--space-2xs) 0;
  background: var(--color-rule-soft);
}
.dropdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  width: 100%;
  min-height: 40px;
  padding: 0 var(--space-sm);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--color-ink-2);
  font-size: var(--text-sm);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.dropdown-item:hover { background: var(--color-paper-2); color: var(--color-ink); }
.dropdown-item.is-danger { color: var(--color-error); }
.dropdown-item.is-danger:hover { background: color-mix(in oklab, var(--color-error) 8%, var(--color-paper)); }
.dropdown-item .app-icon { width: 18px; height: 18px; }

.app-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: var(--space-xl) var(--space-xl) var(--space-2xl);
  animation: fade-in var(--dur-mid) var(--ease-out) both;
}
/* a column flex parent turns `margin-inline: auto` into a shrink-to-fit cross size,
   so the child needs a definite width or a wrapped page collapses to its content */
.app-main > * { width: 100%; max-width: 1240px; margin-inline: auto; }
/* the ledger is a whole sheet of stock, not a card that stops where the rows stop:
   it takes the rest of the desk instead of leaving the canvas half empty */
.app-main > :deep(.el-card) { flex: 1 1 auto; }

.aside-scrim {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-sticky-nav) - 10);
  background: color-mix(in oklab, var(--color-ink) 40%, transparent);
  animation: fade-in var(--dur-short) var(--ease-out) both;
}

@media (max-width: 1180px) {
  .clock-date { display: none; }
  .app-shell { --board-w: 220px; }
  .app-header { padding-inline: var(--space-lg); }
  .app-main { padding-inline: var(--space-lg); }
}

@media (max-width: 900px) {
  .app-shell { --board-w: 0px; }
  .app-canvas { margin-left: 0; }
  .app-header { min-height: 60px; padding-inline: var(--space-md); }
  .app-main { padding: var(--space-lg) var(--space-md) var(--space-xl); }

  .app-board {
    width: 272px;
    transform: translateX(-102%);
    transition: transform var(--dur-mid) var(--ease-out);
    box-shadow: 1px 0 0 oklch(var(--lit) / 0.08), 18px 0 40px -20px oklch(var(--deep) / 0.9);
    padding-top: calc(var(--space-lg) + var(--app-safe-top));
  }
  .app-board.is-drawer.is-open { transform: none; }
}

@media (max-width: 560px) {
  .header-clock { display: none; }
  /* the name stays and the initials go: on a phone the avatar alone reads as a pair of clipped characters */
  .user-avatar { display: none; }
  .user-role { display: none; }
  .user-trigger { padding-left: var(--space-sm); }
  .user-name { max-width: 5em; }
}
</style>
