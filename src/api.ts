const defaultApiBase = `${window.location.protocol}//${window.location.hostname}:3000/api`
const API_BASE = (import.meta.env.VITE_API_URL || defaultApiBase).replace(/\/$/, '')

export type User = {
  id: number
  email: string
  username: string
  communityName: string
  avatarUrl?: string | null
  createdAt?: string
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
  stats?: { organizedPrograms: number; registrations: number }
  events?: EventItem[]
}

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
  login: (email: string, password: string) => request<{ accessToken: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (body: { email: string; username: string; password: string; communityName: string }) => request<{ accessToken: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: (token: string) => request<User>('/auth/me', {}, token),
  profile: (token: string) => request<Profile>('/users/me', {}, token),
  updateProfile: (avatarUrl: string | null, token: string) => request<Pick<User, 'id' | 'username' | 'communityName' | 'avatarUrl'>>('/users/me', { method: 'PATCH', body: JSON.stringify({ avatarUrl }) }, token),
  registrations: (token: string) => request<Array<{ event: EventItem }>>('/events/mine/registrations', {}, token),
  bookmarks: (token: string) => request<Array<{ event: EventItem }>>('/events/mine/bookmarks', {}, token),
  createEvent: (body: Omit<EventItem, 'id' | 'organizerId' | 'organizer' | '_count'>, token: string) => request<EventItem>('/events', { method: 'POST', body: JSON.stringify(body) }, token),
  join: (id: number, token: string) => request<{ message: string }>(`/events/${id}/join`, { method: 'POST' }, token),
  leave: (id: number, token: string) => request<{ message: string }>(`/events/${id}/join`, { method: 'DELETE' }, token),
  bookmark: (id: number, token: string) => request<{ message: string }>(`/events/${id}/bookmark`, { method: 'POST' }, token),
  unbookmark: (id: number, token: string) => request<{ message: string }>(`/events/${id}/bookmark`, { method: 'DELETE' }, token),
  conversations: (token: string) => request<Conversation[]>('/chat/conversations', {}, token),
  startConversation: (participantId: number, token: string) => request<Pick<Conversation, 'id' | 'participant' | 'updatedAt'>>('/chat/conversations', { method: 'POST', body: JSON.stringify({ participantId }) }, token),
  messages: (conversationId: number, token: string) => request<{ items: ChatMessage[]; total: number }>(`/chat/conversations/${conversationId}/messages?page=1&pageSize=100`, {}, token),
  sendMessage: (conversationId: number, body: string, token: string) => request<ChatMessage>(`/chat/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify({ body }) }, token),
}
