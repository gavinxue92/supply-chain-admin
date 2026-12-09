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
  note: string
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
  { index: '/products', label: '产品管理', icon: 'box', note: '目录与上下架' },
  { index: '/categories', label: '分类管理', icon: 'grid', note: '层级与排序' },
  ...(auth.role === 'ADMIN'
    ? ([
        { index: '/contact', label: '客服配置', icon: 'headset', note: '二维码与联系方式' },
        { index: '/hot-keywords', label: '搜索热词', icon: 'hash', note: '小程序搜索词' },
        { index: '/shop', label: '店铺信息', icon: 'store', note: '店名与营业信息' },
        { index: '/accounts', label: '账号管理', icon: 'id', note: '角色与状态' },
        { index: '/members', label: '会员管理', icon: 'users', note: '等级与活跃' },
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

/** 顶栏的钟：值班的人随时知道现在几点 */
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
        <span class="board-mark brand-mark" aria-hidden="true">
          <svg class="brand-spike" viewBox="0 0 24 24">
            <path d="M12 2.6v18.8M2.6 12h18.8M5.4 5.4l13.2 13.2M18.6 5.4 5.4 18.6" />
          </svg>
        </span>
        <span v-if="!collapsed || isMobile" class="board-wordmark">
          <span class="board-name">供应链管理</span>
          <span class="board-strap">运营管理端</span>
        </span>
      </div>

      <nav class="app-nav" aria-label="主导航">
        <span v-if="!collapsed || isMobile" class="nav-group">工作台</span>
        <button
          v-for="item in menuItems"
          :key="item.index"
          type="button"
          class="nav-item"
          :class="{ 'is-active': route.path === item.index }"
          :title="collapsed && !isMobile ? item.label : undefined"
          @click="navigate(item.index)"
        >
          <span class="nav-bar" aria-hidden="true"></span>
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
  --board-w: 252px;
  display: flex;
  align-items: stretch;
  min-height: 100svh;
  background: transparent;
}
.app-shell.is-board-collapsed { --board-w: 80px; }

/* ---- the rail: dark product chrome, flush to the left edge ---- */
.app-board {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: var(--z-sticky-nav);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  width: var(--board-w);
  padding: var(--space-md) var(--space-2xs);
  background-color: var(--color-dark);
  color: var(--color-on-dark);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.board-head {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  padding: 0 var(--space-2xs) var(--space-md);
  border-bottom: 1px solid color-mix(in oklab, var(--color-on-dark) 12%, transparent);
  min-width: 0;
}
/* the mark stays dark: it is printed on a cream tile, never inverted */
.board-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: var(--radius-md);
  background-color: var(--color-canvas);
  color: var(--color-ink);
}
.brand-spike {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
}
.board-wordmark { display: flex; flex-direction: column; gap: var(--space-3xs); min-width: 0; }
.board-name {
  font-family: var(--font-display);
  font-weight: var(--display-weight);
  font-size: 1.0625rem;
  line-height: 1.15;
  letter-spacing: 0.01em;
  color: var(--color-on-dark);
  white-space: nowrap;
}
.board-strap {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  letter-spacing: 0;
  color: var(--color-on-dark-soft);
  white-space: nowrap;
}

/* ---- navigation: quiet rows, the active one lifted to a raised surface ---- */
.app-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
}
.nav-group {
  padding: var(--space-2xs) var(--space-2xs) var(--space-3xs);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  letter-spacing: 0;
  color: color-mix(in oklab, var(--color-on-dark-soft) 80%, transparent);
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  width: 100%;
  min-height: 40px;
  padding: 0 var(--space-2xs);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-on-dark-soft);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.nav-bar {
  position: absolute;
  left: 0;
  top: 50%;
  width: 2px;
  height: 18px;
  border-radius: 2px;
  background: var(--color-coral);
  transform: translateY(-50%) scaleY(0);
  transform-origin: center;
  transition: transform var(--dur-short) var(--ease-out);
}
.nav-item .app-icon { width: 18px; height: 18px; opacity: 0.9; }
.nav-item:hover {
  color: var(--color-on-dark);
  background: color-mix(in oklab, var(--color-on-dark) 7%, transparent);
}
.nav-item.is-active {
  color: var(--color-on-dark);
  background: var(--color-dark-elevated);
}
.nav-item.is-active .nav-bar { transform: translateY(-50%) scaleY(1); }
.nav-item.is-active .app-icon { opacity: 1; }
.nav-label { overflow: hidden; text-overflow: ellipsis; }

.app-board.is-collapsed .board-head { justify-content: center; padding-inline: 0; }
.app-board.is-collapsed .nav-item { justify-content: center; padding: 0; }
.app-board.is-collapsed .nav-bar { display: none; }

/* ---- foot: two quiet actions and the version ---- */
.board-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: auto;
  padding-top: var(--space-sm);
  border-top: 1px solid color-mix(in oklab, var(--color-on-dark) 12%, transparent);
}
.board-action {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  width: 100%;
  min-height: 36px;
  padding: 0 var(--space-2xs);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-on-dark-soft);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out);
}
.board-action:hover { color: var(--color-on-dark); background: color-mix(in oklab, var(--color-on-dark) 7%, transparent); }
.board-action .app-icon { width: 16px; height: 16px; }
.app-board.is-collapsed .board-action { justify-content: center; padding: 0; }
.board-version {
  padding: var(--space-2xs) var(--space-2xs) 0;
  font-family: var(--font-outlier);
  font-size: 0.6875rem;
  color: color-mix(in oklab, var(--color-on-dark-soft) 62%, transparent);
}

/* ---- the canvas: a cream field with a letterhead rule ---- */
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
  gap: var(--space-sm);
  min-height: 68px;
  padding: 0 var(--space-xl);
  background: var(--app-header-bg);
  backdrop-filter: blur(8px);
  border-bottom: var(--rule-hair) solid var(--color-hairline);
}

.drawer-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hit-target);
  height: var(--hit-target);
  border: 0;
  border-radius: var(--radius-md);
  background-color: var(--color-canvas);
  color: var(--color-ink);
  cursor: pointer;
  box-shadow: var(--edge-hair);
}
.drawer-toggle:active { background-color: var(--color-surface-soft); }

.header-breadcrumb {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.header-breadcrumb :deep(.el-breadcrumb__item) { float: none; display: inline-flex; align-items: center; }
.header-breadcrumb :deep(.el-breadcrumb__inner) { font-weight: var(--weight-medium); }
.header-breadcrumb :deep(.el-breadcrumb__inner.is-link:hover) { color: var(--color-coral-active); }
.header-breadcrumb :deep(.el-breadcrumb__separator) { color: var(--color-hairline); margin: 0 var(--space-2xs); }

.header-right {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex: none;
}

.header-clock {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-3xs);
  padding-right: var(--space-sm);
  border-right: var(--rule-hair) solid var(--color-hairline);
  font-family: var(--font-outlier);
  color: var(--color-body-strong);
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
.clock-date::before { content: "· "; }

.user-menu { position: relative; }

.user-trigger {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  min-height: 44px;
  padding: var(--space-3xs);
  border: 0;
  border-radius: var(--radius-lg);
  background: transparent;
  color: var(--color-ink);
  white-space: nowrap;
  cursor: pointer;
  text-align: left;
  transition: background-color var(--dur-short) var(--ease-out);
}
.user-trigger:hover,
.user-trigger.is-open {
  background-color: var(--color-surface-soft);
}

.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 50%;
  background-color: var(--color-surface-card);
  color: var(--color-ink);
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  font-size: var(--text-xs);
}

.user-meta { display: flex; flex-direction: column; gap: var(--space-3xs); min-width: 0; }
.user-name {
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 12ch;
}
.user-role {
  font-size: 0.6875rem;
  color: var(--color-muted);
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.user-chevron {
  width: 14px;
  height: 14px;
  color: var(--color-muted);
  transition: transform var(--dur-short) var(--ease-out);
}
.user-chevron.is-open { transform: rotate(180deg); }

/* the dropdown is a cream sheet lifted just off the canvas */
.user-dropdown {
  position: absolute;
  top: calc(100% + var(--space-2xs));
  right: 0;
  z-index: var(--z-dropdown);
  min-width: 232px;
  padding: var(--space-3xs);
  border-radius: var(--radius-lg);
  background-color: var(--color-canvas);
  box-shadow: var(--edge-hair), var(--shadow-pop);
  animation: rise var(--dur-short) var(--ease-out) both;
}
.dropdown-profile { display: flex; flex-direction: column; gap: 2px; padding: var(--space-2xs) var(--space-xs); }
.dropdown-name {
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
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
  margin: 4px 0;
  background: var(--color-hairline);
}
.dropdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  width: 100%;
  min-height: 40px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-body-strong);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.dropdown-item:hover { background: var(--color-surface-soft); color: var(--color-ink); }
.dropdown-item.is-danger { color: var(--color-error); }
.dropdown-item.is-danger:hover { background: color-mix(in oklab, var(--color-error) 8%, var(--color-canvas)); }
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
.app-main > * { width: 100%; max-width: var(--container); margin-inline: auto; }
/* the ledger takes the rest of the canvas instead of stopping where the rows stop */
.app-main > :deep(.el-card) { flex: 1 1 auto; }

.aside-scrim {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-sticky-nav) - 10);
  background: color-mix(in oklab, var(--color-dark) 48%, transparent);
  animation: fade-in var(--dur-short) var(--ease-out) both;
}

@media (max-width: 1180px) {
  .clock-date { display: none; }
  .app-shell { --board-w: 236px; }
  .app-header { padding-inline: var(--space-lg); }
  .app-main { padding-inline: var(--space-lg); }
}

@media (max-width: 900px) {
  .app-shell { --board-w: 0px; }
  .app-canvas { margin-left: 0; }
  .app-header { min-height: 60px; padding-inline: var(--space-sm); }
  .app-main { padding: var(--space-md) var(--space-sm) var(--space-xl); }

  .app-board {
    width: 280px;
    transform: translateX(-102%);
    transition: transform var(--dur-mid) var(--ease-out);
    box-shadow: var(--shadow-pop);
    padding-top: calc(var(--space-md) + var(--app-safe-top));
  }
  .app-board.is-drawer.is-open { transform: none; }
}

@media (max-width: 560px) {
  .header-clock { display: none; }
  /* the name stays and the initials go: on a phone the avatar alone reads as a pair of clipped characters */
  .user-avatar { display: none; }
  .user-role { display: none; }
  .user-trigger { padding-left: var(--space-2xs); }
  .user-name { max-width: 5em; }
}
</style>
