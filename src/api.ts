const defaultApiBase = `${window.location.protocol}//${window.location.hostname}:3000/api`
const API_BASE = (import.meta.env.VITE_API_URL || defaultApiBase).replace(/\/$/, '')

export type User = {
  id: number
  email: string
  username: string
  communityName: string
  avatarUrl?: string | null
  createdAt?: string
  role?: 'USER' | 'ADMIN'
  isBanned?: boolean
}

export type EventItem = {
  id: number
  title: string
  description: string
  imageUrl?: string | null
  category: string
  startsAt: string
  endsAt: string
  location: string
  capacity: number
  price: number
  organizerId: number
  organizer?: { id: number; username: string; communityName: string; avatarUrl?: string | null }
  _count?: { registrations: number }
}

export type Profile = User & {
  stats?: { organizedPrograms: number; registrations: number; averageRating?: number | null; reviewCount?: number }
  events?: EventItem[]
  reviews?: EventReview[]
}
export type PublicProfile = Omit<User, 'email'> & {
  stats?: { organizedPrograms: number; registrations: number; averageRating?: number | null; reviewCount?: number }
  events?: EventItem[]
  reviews?: EventReview[]
}

export type EventCategory = { id: number; name: string; isActive?: boolean }
export type EventReview = {
  id: number
  eventId: number
  authorId: number
  targetId: number
  rating: number
  comment: string | null
  isSkipped: boolean
  createdAt: string
  author?: Pick<User, 'id' | 'username' | 'avatarUrl'>
  event?: Pick<EventItem, 'id' | 'title'>
}
export type PendingReview = { eventId: number; eventTitle: string; target: Pick<User, 'id' | 'username' | 'avatarUrl'> }
export type AdminReport = { id: number; eventId: number; reason: string; status: string; adminNote?: string | null; createdAt: string; event?: { id: number; title: string; organizer?: { id: number; username: string } }; reporter?: { id: number; username: string; email: string } }
export type AdminFeedback = { id: number; subject: string; message: string; status: string; createdAt: string; user?: { id: number; username: string; email: string } }
export type HolidayNotice = { title: string; message: string }
export type CalendarData = { events: Array<Pick<EventItem, 'id' | 'title' | 'description' | 'startsAt' | 'endsAt' | 'location'>>; googleCalendarSubscribeUrl: string; instructions: string }

export type ChatParticipant = Pick<User, 'id' | 'username' | 'communityName' | 'avatarUrl'>
export type ChatMessage = {
  id: number
  conversationId: number
  senderId: number
  body: string
  createdAt: string
  sender: ChatParticipant
}
export type Conversation = {
  id: number
  participant: ChatParticipant
  lastMessage: ChatMessage | null
  messageCount: number
  updatedAt: string
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  } catch {
    throw new Error(`Nem érhető el az API (${API_BASE}). Ellenőrizd, hogy a backend fut-e, és a hálózatról elérhető-e.`)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.message
    throw new Error(Array.isArray(message) ? message.join(' ') : message || 'Váratlan hiba történt.')
  }
  return data as T
}

export const api = {
  events: (params = '', token?: string | null) => request<{ items: EventItem[]; total: number }>(`/events${params}`, {}, token),
  event: (id: number, token?: string | null) => request<EventItem>(`/events/${id}`, {}, token),
  categories: () => request<EventCategory[]>('/events/categories'),
  login: (email: string, password: string) => request<{ accessToken: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (body: { email: string; username: string; password: string; communityName: string }) => request<{ accessToken: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: (token: string) => request<User>('/auth/me', {}, token),
  profile: (token: string) => request<Profile>('/users/me', {}, token),
  userProfile: (id: number) => request<PublicProfile>(`/users/${id}`),
  searchUsers: (search: string) => request<Array<Pick<User, 'id' | 'username' | 'communityName' | 'avatarUrl'>>>(`/users?search=${encodeURIComponent(search)}`),
  updateProfile: (avatarUrl: string | null, token: string) => request<Pick<User, 'id' | 'username' | 'communityName' | 'avatarUrl'>>('/users/me', { method: 'PATCH', body: JSON.stringify({ avatarUrl }) }, token),
  registrations: (token: string) => request<Array<{ event: EventItem }>>('/events/mine/registrations', {}, token),
  bookmarks: (token: string) => request<Array<{ event: EventItem }>>('/events/mine/bookmarks', {}, token),
  createEvent: (body: Omit<EventItem, 'id' | 'organizerId' | 'organizer' | '_count'>, token: string) => request<EventItem>('/events', { method: 'POST', body: JSON.stringify(body) }, token),
  deleteEvent: (id: number, token: string) => request<{ message: string }>(`/events/${id}`, { method: 'DELETE' }, token),
  reportEvent: (id: number, reason: string, token: string) => request<{ id: number }>(`/events/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) }, token),
  pendingReviews: (token: string) => request<PendingReview[]>('/events/mine/reviews', {}, token),
  reviewEvent: (eventId: number, targetId: number, rating: number, comment: string, token: string) => request<EventReview>(`/events/${eventId}/reviews`, { method: 'POST', body: JSON.stringify({ targetId, rating, comment }) }, token),
  skipReview: (eventId: number, targetId: number, token: string) => request<EventReview>(`/events/${eventId}/reviews/${targetId}/skip`, { method: 'POST' }, token),
  join: (id: number, token: string) => request<{ message: string }>(`/events/${id}/join`, { method: 'POST' }, token),
  leave: (id: number, token: string) => request<{ message: string }>(`/events/${id}/join`, { method: 'DELETE' }, token),
  bookmark: (id: number, token: string) => request<{ message: string }>(`/events/${id}/bookmark`, { method: 'POST' }, token),
  unbookmark: (id: number, token: string) => request<{ message: string }>(`/events/${id}/bookmark`, { method: 'DELETE' }, token),
  calendar: (token: string) => request<CalendarData>('/calendar/mine', {}, token),
  holidays: () => request<HolidayNotice[]>('/notifications/holidays'),
  feedback: (subject: string, message: string, token: string) => request<{ id: number }>('/feedback', { method: 'POST', body: JSON.stringify({ subject, message }) }, token),
  adminCategories: (token: string) => request<EventCategory[]>('/admin/categories', {}, token),
  createCategory: (name: string, token: string) => request<EventCategory>('/admin/categories', { method: 'POST', body: JSON.stringify({ name }) }, token),
  updateCategory: (id: number, body: { name?: string; isActive?: boolean }, token: string) => request<EventCategory>(`/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),
  deleteCategory: (id: number, token: string) => request<EventCategory | { message: string }>(`/admin/categories/${id}`, { method: 'DELETE' }, token),
  adminReports: (token: string) => request<AdminReport[]>('/admin/reports', {}, token),
  resolveReport: (id: number, status: 'OPEN' | 'REVIEWED' | 'DISMISSED', adminNote: string, token: string) => request<AdminReport>(`/admin/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status, adminNote }) }, token),
  adminDeleteEvent: (id: number, token: string) => request<{ message: string }>(`/admin/events/${id}`, { method: 'DELETE' }, token),
  banUser: (id: number, isBanned: boolean, token: string) => request<User>(`/admin/users/${id}/ban`, { method: 'PATCH', body: JSON.stringify({ isBanned }) }, token),
  adminDeleteUser: (id: number, token: string) => request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE' }, token),
  adminFeedback: (token: string) => request<AdminFeedback[]>('/admin/feedback', {}, token),
  resolveFeedback: (id: number, status: 'OPEN' | 'REVIEWED' | 'CLOSED', token: string) => request<AdminFeedback>(`/admin/feedback/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, token),
  conversations: (token: string) => request<Conversation[]>('/chat/conversations', {}, token),
  startConversation: (participantId: number, token: string) => request<Pick<Conversation, 'id' | 'participant' | 'updatedAt'>>('/chat/conversations', { method: 'POST', body: JSON.stringify({ participantId }) }, token),
  messages: (conversationId: number, token: string) => request<{ items: ChatMessage[]; total: number }>(`/chat/conversations/${conversationId}/messages?page=1&pageSize=100`, {}, token),
  sendMessage: (conversationId: number, body: string, token: string) => request<ChatMessage>(`/chat/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify({ body }) }, token),
}
