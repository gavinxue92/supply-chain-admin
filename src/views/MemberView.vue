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
        <span class="member-total">共 {{ total }} 位会员</span>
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

.member-total {
  color: var(--app-text-muted);
  font-size: 13px;
}

.member-filter {
  margin-bottom: 12px;
}

.member-alert {
  margin-bottom: 12px;
}

.member-pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.member-cards {
  display: grid;
  gap: 10px;
}

.member-card {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-meta {
  color: var(--app-text-muted);
  font-size: 12px;
}

.card-actions {
  padding-top: 6px;
  border-top: 1px dashed var(--app-border);
}
</style>
