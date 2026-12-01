export interface MemberVO {
  id: number
  phone: string
  active: boolean
  registeredAt: string
  lastLoginAt: string | null
}

export interface MemberPage {
  items: MemberVO[]
  total: number
  page: number
  pageSize: number
}

export interface MemberApiResult<T> {
  success: boolean
  message?: string
  data: T
}
