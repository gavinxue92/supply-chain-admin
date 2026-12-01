import { request } from '../utils/request'
import type { MemberApiResult, MemberPage } from '../types/member'

export interface MemberListQuery {
  page: number
  pageSize: number
  phone?: string
}

export async function listMembers(query: MemberListQuery): Promise<MemberPage> {
  const response = await request.get<MemberApiResult<MemberPage>>('/admin/members', {
    params: query,
  })
  if (!response.data.success) {
    throw new Error(response.data.message || '获取会员列表失败')
  }
  return response.data.data
}

export async function setMemberActive(id: number, active: boolean): Promise<void> {
  const response = await request.patch<MemberApiResult<null>>(
    `/admin/members/${id}/active`,
    { active },
  )
  if (!response.data.success) {
    throw new Error(response.data.message || '更新会员状态失败')
  }
}
