<script setup lang="ts">
import axios from 'axios'
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listMembers, setMemberActive } from '../api/member'
import { useIsMobile } from '../composables/useIsMobile'
import type { MemberVO } from '../types/member'

const members = ref<MemberVO[]>([])
const total = ref(0)
const loading = ref(false)
const loadError = ref('')
const isMobile = useIsMobile()

const query = reactive({ phone: '', page: 1, pageSize: 20 })

function formatDate(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN', { hour12: false })
}

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string' && message) return message
    if (!error.response) return '无法连接服务器，请检查网络后重试'
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

async function load(): Promise<void> {
  loading.value = true
  loadError.value = ''
  try {
    const page = await listMembers({
      page: query.page,
      pageSize: query.pageSize,
      phone: query.phone.trim() || undefined,
    })
    members.value = page.items
    total.value = page.total
  } catch (error) {
    loadError.value = errorMessage(error, '会员列表加载失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

function search(): void {
  query.page = 1
  void load()
}

function reset(): void {
  query.phone = ''
  query.page = 1
  void load()
}

async function toggleActive(row: MemberVO): Promise<void> {
  const next = !row.active
  try {
    await ElMessageBox.confirm(
      next ? '启用后该会员可重新登录查看价格，是否继续？' : '停用后该会员会话立即失效且无法登录，是否继续？',
      next ? '确认启用会员' : '确认停用会员',
      { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' },
    )
  } catch (action) {
    if (action === 'cancel' || action === 'close') return
    return
  }
  try {
    await setMemberActive(row.id, next)
    ElMessage.success(next ? '会员已启用' : '会员已停用')
    await load()
  } catch (error) {
    ElMessage.error(errorMessage(error, '更新会员状态失败'))
  }
}

onMounted(load)
</script>

<template>
  <el-card>
    <template #header>
      <div class="member-header">
        <span>会员管理</span>
        <div class="head-actions">
          <span class="head-count">
            <strong>{{ total }}</strong>
            <span class="head-count-label">位会员</span>
          </span>
        </div>
      </div>
    </template>

    <el-form inline class="member-filter" @submit.prevent="search">
      <el-form-item label="手机号">
        <el-input
          v-model="query.phone"
          placeholder="输入手机号搜索"
          clearable
          maxlength="11"
          @keyup.enter="search"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-alert
      v-if="loadError"
      :title="loadError"
      type="error"
      show-icon
      :closable="false"
      class="member-alert"
    >
      <el-button link type="primary" @click="load">重试</el-button>
    </el-alert>

    <el-table v-if="!isMobile" v-loading="loading" :data="members" row-key="id">
      <template #empty>
        <el-empty description="暂无会员" />
      </template>
      <el-table-column prop="id" label="会员编号" width="110" />
      <el-table-column prop="phone" label="手机号" min-width="150" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="row.active ? 'success' : 'info'">
            {{ row.active ? '已启用' : '已停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" min-width="180">
        <template #default="{ row }">{{ formatDate(row.registeredAt) }}</template>
      </el-table-column>
      <el-table-column label="最近登录" min-width="180">
        <template #default="{ row }">{{ formatDate(row.lastLoginAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="110" fixed="right">
        <template #default="{ row }">
          <el-button link :type="row.active ? 'danger' : 'primary'" @click="toggleActive(row)">
            {{ row.active ? '停用' : '启用' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-else v-loading="loading" class="member-cards">
      <el-empty v-if="members.length === 0" description="暂无会员" />
      <article v-for="row in members" :key="row.id" class="member-card">
        <div class="card-head">
          <strong>{{ row.phone }}</strong>
          <el-tag :type="row.active ? 'success' : 'info'" size="small">
            {{ row.active ? '已启用' : '已停用' }}
          </el-tag>
        </div>
        <div class="card-meta">注册于 {{ formatDate(row.registeredAt) }}</div>
        <div class="card-meta">最近登录 {{ formatDate(row.lastLoginAt) }}</div>
        <div class="card-actions">
          <el-button link :type="row.active ? 'danger' : 'primary'" @click="toggleActive(row)">
            {{ row.active ? '停用' : '启用' }}
          </el-button>
        </div>
      </article>
    </div>

    <el-pagination
      v-if="total > 0"
      class="member-pagination"
      background
      layout="prev, pager, next, total"
      :total="total"
      :page-size="query.pageSize"
      :current-page="query.page"
      @current-change="(page: number) => { query.page = page; void load() }"
    />
  </el-card>
</template>

<style scoped>
.member-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* phone: each member is a slip of cotton with its own ruled lines */
.member-cards { display: grid; gap: var(--space-sm); }
.member-card {
  display: grid;
  gap: var(--space-2xs);
  padding: var(--space-md);
  border-radius: var(--radius-stock);
  background-color: var(--color-cotton);
  background-image: var(--tex-cotton);
  background-size: var(--grain-size);
  box-shadow: var(--edge-stock), var(--cast-stock);
}
.member-card .card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xs);
  padding-bottom: var(--space-xs);
  border-bottom: var(--rule-hair) solid var(--color-rule-soft);
}
.member-card .card-head strong {
  font-family: var(--font-outlier);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-ink);
}
.member-card .card-meta { color: var(--color-muted); font-size: var(--text-xs); }
.member-card .card-actions { display: flex; justify-content: flex-end; margin-top: var(--space-2xs); }

.category-tree-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-right: var(--space-2xs);
  border-radius: var(--radius-pill);
  background: var(--color-paper-2);
  color: var(--color-ink-2);
  box-shadow: inset 0 0 0 1px var(--color-rule);
  font-family: var(--font-outlier);
  font-size: 11px;
  line-height: 1;
}

.contact-qr-preview,
.card-qr {
  border-radius: var(--radius-input);
  box-shadow: 0 0 0 1px var(--color-rule);
}

</style>
