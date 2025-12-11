export type DashboardData = {
  familyRecordExists: boolean
  govFines: number
  trafficViolations: number
  hasVehicle: boolean
  hasDrivingLicense: boolean
  drivingLicenseStatus: 'سارية' | 'منتهية'
}

export type Order = {
  id: string
  serviceKey: string
  serviceName: string
  status: string
  paid: boolean
  createdAt: string
}

export type User = {
  username: string
  password: string
  nationalAddress: string
  dashboard: DashboardData
  orders: Order[]
}

const USERS_KEY = 'absher_users'
const CURRENT_USER_KEY = 'absher_current_user'

export function getUsers(): User[] {
  const raw = localStorage.getItem(USERS_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as User[]
  } catch {
    return []
  }
}

export function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getCurrentUsername(): string | null {
  return localStorage.getItem(CURRENT_USER_KEY)
}

export function setCurrentUser(username: string) {
  localStorage.setItem(CURRENT_USER_KEY, username)
}

export function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY)
}

export function getCurrentUser(): User | null {
  const username = getCurrentUsername()
  if (!username) return null
  return getUsers().find((u) => u.username === username) ?? null
}

export function upsertUser(user: User) {
  const users = getUsers()
  const idx = users.findIndex((u) => u.username === user.username)
  if (idx >= 0) {
    users[idx] = user
  } else {
    users.push(user)
  }
  saveUsers(users)
}

export function updateCurrentUser(next: Partial<User>) {
  const current = getCurrentUser()
  if (!current) return
  const updated: User = { ...current, ...next }
  upsertUser(updated)
}

export function saveDashboard(dashboard: DashboardData) {
  const current = getCurrentUser()
  if (!current) return
  const updated: User = { ...current, dashboard }
  upsertUser(updated)
}

export function addOrderForCurrentUser(order: Order) {
  const current = getCurrentUser()
  if (!current) return
  const updated: User = { ...current, orders: [...current.orders, order] }
  upsertUser(updated)
}

export const defaultDashboard: DashboardData = {
  familyRecordExists: false,
  govFines: 0,
  trafficViolations: 0,
  hasVehicle: false,
  hasDrivingLicense: false,
  drivingLicenseStatus: 'منتهية',
}

/**
 * Get current user's dashboard data
 * Returns null if no user is logged in
 */
export function getCurrentUserDashboard(): DashboardData | null {
  const user = getCurrentUser()
  return user?.dashboard || null
}

/**
 * Chat history storage functions
 */
const CHAT_KEY_PREFIX = 'absher_chat_history_'

export type ChatMessage = {
  id: string
  sender: 'bot' | 'user'
  text: string
}

export function loadChatHistory(username: string): ChatMessage[] {
  const key = `${CHAT_KEY_PREFIX}${username}`
  const raw = localStorage.getItem(key)
  if (!raw) return []
  try {
    return JSON.parse(raw) as ChatMessage[]
  } catch {
    return []
  }
}

export function saveChatHistory(username: string, messages: ChatMessage[]): void {
  const key = `${CHAT_KEY_PREFIX}${username}`
  localStorage.setItem(key, JSON.stringify(messages))
}

export function clearChatHistory(username: string): void {
  const key = `${CHAT_KEY_PREFIX}${username}`
  localStorage.removeItem(key)
}
