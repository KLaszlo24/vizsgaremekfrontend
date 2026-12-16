import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { api } from './api'
import type { ChatMessage, Conversation, EventItem, Profile, User } from './api'
import './App.css'
import './Chat.css'

type View = 'home' | 'search' | 'create' | 'saved' | 'profile' | 'messages'
const categories = ['Mindegyik', 'Sport & Mozgás', 'Wellness', 'Kikapcsolódás', 'Természet']
const images = [
  'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1100&q=85',
]
const profileImage = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=85'
const avatarChoices = [
  profileImage,
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=85',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=85',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=85',
]
const previewEvents: EventItem[] = [
  { id: -1, title: 'Foci est', description: 'Barátságos focizás minden szinten. Csatlakozz egy jó hangulatú közös játékhoz!', category: 'Sport & Mozgás', startsAt: '2026-12-20T18:00:00.000Z', endsAt: '2026-12-20T20:00:00.000Z', location: 'Városligeti műfüves pálya', capacity: 20, price: 0, organizerId: 1, organizer: { id: 1, username: 'Tamás', communityName: 'Mozgás Közösség' }, _count: { registrations: 12 }, imageUrl: images[0] },
  { id: -2, title: 'Jóga a Margit-szigeten', description: 'Lassíts le, töltődj fel, és jógázz velünk a szabadban.', category: 'Wellness', startsAt: '2026-12-21T18:00:00.000Z', endsAt: '2026-12-21T19:15:00.000Z', location: 'Margit-sziget, Nagyrét', capacity: 25, price: 0, organizerId: 1, organizer: { id: 1, username: 'Tamás', communityName: 'Lelki Harmónia Közösség' }, _count: { registrations: 15 }, imageUrl: images[1] },
  { id: -3, title: 'Társasjáték este', description: 'Ismerkedj meg új társasokkal és emberekkel egy közös játékesten.', category: 'Kikapcsolódás', startsAt: '2026-12-22T18:00:00.000Z', endsAt: '2026-12-22T21:00:00.000Z', location: 'Közösségi Pont, 1052 Budapest', capacity: 25, price: 1500, organizerId: 1, organizer: { id: 1, username: 'Tamás', communityName: 'Kikapcsolódás Közösség' }, _count: { registrations: 10 }, imageUrl: images[2] },
  { id: -4, title: 'Túra a Pilisben', description: 'Közös túra gyönyörű panorámával, barátságos tempóban.', category: 'Természet', startsAt: '2026-12-27T08:00:00.000Z', endsAt: '2026-12-27T14:00:00.000Z', location: 'Találkozó: Hűvösvölgy', capacity: 25, price: 0, organizerId: 1, organizer: { id: 1, username: 'Tamás', communityName: 'Természetjárók Közösség' }, _count: { registrations: 18 }, imageUrl: images[3] },
]
const categoryTone = (value: string) => value.includes('Sport') ? 'green' : value.includes('Wellness') ? 'pink' : value.includes('Természet') ? 'teal' : 'yellow'
const dateText = (date: string) => new Intl.DateTimeFormat('hu-HU', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(date))
const timeText = (date: string) => new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit' }).format(new Date(date))

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    home: 'M3 10.8 12 3l9 7.8V21h-6v-6H9v6H3z', search: 'm20 20-4.3-4.3M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z', plus: 'M12 5v14M5 12h14', heart: 'M20.8 8.7c0 5.2-8.8 10.3-8.8 10.3S3.2 13.9 3.2 8.7a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z', user: 'M20 21a8 8 0 0 0-16 0M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4', users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10-4a4 4 0 0 1-3 3.87', calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z', pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z', arrow: 'M5 12h14m-7-7 7 7-7 7', close: 'm18 6-12 12M6 6l12 12', logout: 'M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7', message: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z', spark: 'm12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z', game: 'M6 12h4m-2-2v4m7-3h.01M18 11h.01M6 7h12a4 4 0 0 1 3.9 4.9l-1 4a3 3 0 0 1-4.7 1.7L13 15H11l-3.2 2.6a3 3 0 0 1-4.7-1.7l-1-4A4 4 0 0 1 6 7Z', leaf: 'M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Zm-14 14 9-9', check: 'm5 12 4 4L19 6',
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] || paths.spark} /></svg>
}

function AppView() {
  const [view, setView] = useState<View>('home')
  const [events, setEvents] = useState<EventItem[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [savedIds, setSavedIds] = useState<number[]>([])
  const [joinedIds, setJoinedIds] = useState<number[]>([])
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('kozossegi-token'))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Mindegyik')
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [toast, setToast] = useState('')
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null)
  const [selected, setSelected] = useState<EventItem | null>(null)
  const [profileTab, setProfileTab] = useState('Következő program')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [messageDraft, setMessageDraft] = useState('')
  const [avatarEditorOpen, setAvatarEditorOpen] = useState(false)
  const [avatarDraft, setAvatarDraft] = useState('')
  const [avatarSaving, setAvatarSaving] = useState(false)

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3200) }
  const loadEvents = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: '1', pageSize: '50' })
      if (query.trim()) params.set('search', query.trim())
      if (category !== 'Mindegyik') params.set('category', category)
      setEvents((await api.events(`?${params}`)).items); setApiError('')
    } catch (error) { setEvents([]); setApiError(error instanceof Error ? error.message : 'Nem sikerült betölteni a programokat.') }
    finally { setLoading(false) }
  }, [query, category])
  const loadAccount = useCallback(async (activeToken: string) => {
    try {
      const [me, profileData, bookmarks, registrations, chats] = await Promise.all([api.me(activeToken), api.profile(activeToken), api.bookmarks(activeToken), api.registrations(activeToken), api.conversations(activeToken).catch(() => [])])
      setUser({ ...me, communityName: profileData.communityName, avatarUrl: profileData.avatarUrl }); setProfile(profileData); setSavedIds(bookmarks.map((item) => item.event.id)); setJoinedIds(registrations.map((item) => item.event.id)); setConversations(chats)
    } catch { localStorage.removeItem('kozossegi-token'); setToken(null); setUser(null) }
  }, [])
  useEffect(() => { const timer = window.setTimeout(() => { void loadEvents() }, 0); return () => window.clearTimeout(timer) }, [loadEvents])
  useEffect(() => { if (token) { const timer = window.setTimeout(() => { void loadAccount(token) }, 0); return () => window.clearTimeout(timer) } }, [token, loadAccount])
  useEffect(() => {
    if (!token || activeConversationId === null) return
    let mounted = true
    const refresh = async () => {
      try {
        const [result, chats] = await Promise.all([api.messages(activeConversationId, token), api.conversations(token)])
        if (mounted) { setChatMessages(result.items); setConversations(chats) }
      }
      catch (error) { if (mounted) notify(error instanceof Error ? error.message : 'Nem sikerült betölteni az üzeneteket.') }
    }
    void refresh()
    const interval = window.setInterval(() => { void refresh() }, 5000)
    return () => { mounted = false; window.clearInterval(interval) }
  }, [token, activeConversationId])

  const currentAvatar = user?.avatarUrl || profile?.avatarUrl || profileImage

  const visibleEvents = useMemo(() => {
    let list = events.length ? events : apiError && !query.trim() ? previewEvents : []
    if (query.trim()) { const q = query.toLocaleLowerCase('hu'); list = list.filter((event) => `${event.title} ${event.location} ${event.description}`.toLocaleLowerCase('hu').includes(q)) }
    if (category !== 'Mindegyik') list = list.filter((event) => event.category === category)
    return list
  }, [events, query, category, apiError])
  const savedEvents = visibleEvents.filter((event) => savedIds.includes(event.id))
  const joinedEvents = visibleEvents.filter((event) => joinedIds.includes(event.id))

  const bookmark = async (event: EventItem) => {
    if (event.id < 0) { notify('Ez egy előnézeti program. Csatlakozz a backendhez a mentéshez.'); return }
    if (!token) { setAuthMode('login'); return }
    const saved = savedIds.includes(event.id)
    try { await (saved ? api.unbookmark(event.id, token) : api.bookmark(event.id, token)); setSavedIds((ids) => saved ? ids.filter((id) => id !== event.id) : [...ids, event.id]); notify(saved ? 'Eltávolítottuk a mentettek közül.' : 'Elmentettük ezt a programot.') }
    catch (error) { notify(error instanceof Error ? error.message : 'A mentés nem sikerült.') }
  }
  const join = async (event: EventItem) => {
    if (event.id < 0) { notify('Ez egy előnézeti program. Csatlakozz a backendhez a jelentkezéshez.'); return }
    if (!token) { setAuthMode('login'); return }
    const joined = joinedIds.includes(event.id)
    try {
      await (joined ? api.leave(event.id, token) : api.join(event.id, token))
      setJoinedIds((ids) => joined ? ids.filter((id) => id !== event.id) : [...ids, event.id])
      setEvents((items) => items.map((item) => item.id === event.id ? { ...item, _count: { registrations: Math.max(0, (item._count?.registrations || 0) + (joined ? -1 : 1)) } } : item))
      notify(joined ? 'Visszavontad a jelentkezésed.' : 'Sikeresen jelentkeztél a programra!'); setSelected(null); void loadAccount(token)
    } catch (error) { notify(error instanceof Error ? error.message : 'A jelentkezés nem sikerült.') }
  }
  const openConversation = async (participantId: number) => {
    if (!token) { setAuthMode('login'); return }
    if (participantId < 1) { notify('Az előnézeti programok szervezőivel nem lehet üzenetet váltani.'); return }
    if (participantId === user?.id) { notify('Saját magadnak nem küldhetsz üzenetet.'); return }
    try {
      const conversation = await api.startConversation(participantId, token)
      setActiveConversationId(conversation.id)
      setView('messages')
      setSelected(null)
      const updated = await api.conversations(token)
      setConversations(updated)
    } catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült elindítani a beszélgetést.') }
  }
  const selectConversation = async (conversationId: number) => {
    setActiveConversationId(conversationId)
    setChatMessages([])
  }
  const sendChatMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = messageDraft.trim()
    if (!token || activeConversationId === null || !body) return
    try {
      const sent = await api.sendMessage(activeConversationId, body, token)
      setChatMessages((messages) => [...messages, sent])
      setMessageDraft('')
      setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, lastMessage: sent, updatedAt: sent.createdAt, messageCount: item.messageCount + 1 } : item).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)))
    } catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült elküldeni az üzenetet.') }
  }
  const saveAvatar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) { setAuthMode('login'); return }
    const cleanUrl = avatarDraft.trim()
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) { notify('Adj meg teljes, http:// vagy https:// kezdetű kép-URL-t.'); return }
    setAvatarSaving(true)
    try {
      const updated = await api.updateProfile(cleanUrl || null, token)
      setUser((current) => current ? { ...current, avatarUrl: updated.avatarUrl } : current)
      setProfile((current) => current ? { ...current, avatarUrl: updated.avatarUrl } : current)
      setAvatarEditorOpen(false)
      notify(cleanUrl ? 'A profilképed frissült.' : 'Visszaállítottad az alapértelmezett profilképet.')
    } catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült menteni a profilképet.') }
    finally { setAvatarSaving(false) }
  }
  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget)
    try {
      const result = authMode === 'register'
        ? await api.register({ email: String(data.get('email')), password: String(data.get('password')), username: String(data.get('username')), communityName: String(data.get('communityName') || 'Közösség') })
        : await api.login(String(data.get('email')), String(data.get('password')))
      localStorage.setItem('kozossegi-token', result.accessToken); setToken(result.accessToken); setUser(result.user); setAuthMode(null); notify('Sikeres bejelentkezés!')
    } catch (error) { notify(error instanceof Error ? error.message : 'A bejelentkezés nem sikerült.') }
  }
  const submitEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!token) { setAuthMode('login'); return }
    const data = new FormData(event.currentTarget)
    const startsAt = new Date(`${data.get('date')}T${data.get('startTime')}`).toISOString()
    const endsAt = new Date(`${data.get('date')}T${data.get('endTime')}`).toISOString()
    try {
      await api.createEvent({ title: String(data.get('title')), description: String(data.get('description')), imageUrl: String(data.get('imageUrl') || '') || undefined, category: String(data.get('category')), startsAt, endsAt, location: String(data.get('location')), capacity: Number(data.get('capacity')), price: Number(data.get('price') || 0) }, token)
      setView('home'); setQuery(''); setCategory('Mindegyik'); notify('A programod sikeresen létrejött.'); await loadEvents()
    } catch (error) { notify(error instanceof Error ? error.message : 'A program létrehozása nem sikerült.') }
  }
  const logout = () => { localStorage.removeItem('kozossegi-token'); setToken(null); setUser(null); setProfile(null); setSavedIds([]); setJoinedIds([]); setConversations([]); setActiveConversationId(null); setView('home'); notify('Sikeresen kijelentkeztél.') }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView('home') }}><span className="brand-symbol"><Icon name="users" size={23} /></span><span>Közösségi<span className="brand-light">Pont</span></span></a>
      <div className="side-label">FELFEDEZÉS</div><nav className="side-nav" aria-label="Fő navigáció">{([['home', 'Kezdőlap', 'home'], ['search', 'Keresés', 'search'], ['saved', 'Mentett programok', 'heart']] as [View, string, string][]).map(([id, label, icon]) => <button key={id} className={`side-link ${view === id ? 'active' : ''}`} onClick={() => setView(id)}><Icon name={icon} /><span>{label}</span>{id === 'saved' && savedIds.length > 0 && <span className="nav-count">{savedIds.length}</span>}</button>)}</nav>
      <div className="side-label side-label-spaced">SAJÁT OLDAL</div><nav className="side-nav"><button className={`side-link ${view === 'create' ? 'active' : ''}`} onClick={() => user ? setView('create') : setAuthMode('login')}><Icon name="plus" /><span>Program létrehozása</span></button><button className={`side-link ${view === 'messages' ? 'active' : ''}`} onClick={() => user ? setView('messages') : setAuthMode('login')}><Icon name="message" /><span>Üzenetek</span>{conversations.length > 0 && <span className="nav-count">{conversations.length}</span>}</button><button className={`side-link ${view === 'profile' ? 'active' : ''}`} onClick={() => user ? setView('profile') : setAuthMode('login')}><Icon name="user" /><span>Profilom</span></button></nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><span className="note-icon"><Icon name="spark" /></span><strong>Találkozz, kapcsolódj!</strong><p>A legjobb élmények közösen születnek.</p></div>{user ? <button className="account-mini" onClick={() => setView('profile')}><img src={currentAvatar} alt="" /><span><b>{user.username}</b><small>{user.communityName}</small></span><Icon name="arrow" size={17} /></button> : <button className="account-mini" onClick={() => setAuthMode('login')}><span className="avatar-fallback"><Icon name="user" /></span><span><b>Jelentkezz be</b><small>Csatlakozz a közösséghez</small></span><Icon name="arrow" size={17} /></button>}</div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="mobile-brand"><span className="brand-symbol"><Icon name="users" size={22} /></span>KözösségiPont</div><div className="top-search"><Icon name="search" size={19} /><input value={query} onChange={(event) => { setLoading(true); setQuery(event.target.value); setView('search') }} placeholder="Keress programokat, helyszíneket..." aria-label="Program keresése" /><kbd>⌘ K</kbd></div><div className="top-actions">{user && <button className={`icon-button chat-shortcut ${view === 'messages' ? 'active' : ''}`} aria-label="Üzenetek" onClick={() => setView('messages')}><Icon name="message" /><i /></button>}<button className="icon-button notification-button" aria-label="Értesítések" onClick={() => notify('Nincs új értesítésed.')}><Icon name="bell" /><i /></button>{user ? <button className="top-user" onClick={() => setView('profile')}><img src={currentAvatar} alt="" /><span>{user.username}</span></button> : <button className="button button-outline login-button" onClick={() => setAuthMode('login')}>Bejelentkezés</button>}</div></header>
      <main className="content">
        {(view === 'home' || view === 'search' || view === 'saved') && <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> A város, ahol együtt élünk</div><h1>{view === 'saved' ? 'Mentett programok' : view === 'search' ? 'Találd meg a programod' : 'Közösségi programok'}</h1><p className="page-subtitle">{view === 'saved' ? 'Azok az élmények, amelyeket félretettél magadnak.' : 'Fedezz fel közös élményeket, és ismerj meg hozzád hasonló embereket.'}</p></div><button className="button button-primary create-top" onClick={() => user ? setView('create') : setAuthMode('login')}><Icon name="plus" size={18} /> Új program</button></section>
          {view !== 'saved' && <section className="feature-banner"><div className="feature-copy"><span className="feature-kicker"><Icon name="spark" size={15} /> KÖZÖS ÉLMÉNYEK, VALÓDI KAPCSOLÓDÁS</span><h2>Találj társakat ahhoz,<br />amit igazán szeretsz.</h2><p>Sport, feltöltődés, kaland — a következő kedvenc programod csak egy kattintásra van.</p><button className="feature-button" onClick={() => document.getElementById('programok')?.scrollIntoView({ behavior: 'smooth' })}>Programok felfedezése <Icon name="arrow" size={17} /></button></div><div className="feature-art"><span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" /><div className="art-image art-image-one" style={{ backgroundImage: `url(${images[0]})` }} /><div className="art-image art-image-two" style={{ backgroundImage: `url(${images[1]})` }} /><div className="art-image art-image-three" style={{ backgroundImage: `url(${images[2]})` }} /><div className="floating-badge"><span><Icon name="users" size={17} /></span><b>Jó társaság<br /><small>mindig akad</small></b></div></div></section>}
          {view !== 'saved' && <section className="category-section"><div className="section-heading"><div><h2>Fedezd fel kategóriák szerint</h2><p>Válaszd ki, mihez lenne kedved</p></div></div><div className="category-list">{categories.map((item, index) => <button key={item} onClick={() => { setLoading(true); setCategory(item) }} className={`category-chip ${category === item ? 'selected' : ''}`}><span className={`category-icon tone-${['purple', 'green', 'pink', 'yellow', 'teal'][index]}`}><Icon name={['spark', 'users', 'leaf', 'game', 'leaf'][index]} size={17} /></span>{item}</button>)}</div></section>}
          <section className="events-section" id="programok"><div className="events-heading"><div><span className="section-kicker">{view === 'saved' ? 'A TE LISTÁD' : 'KÖZELGŐ ESEMÉNYEK'}</span><h2>{view === 'saved' ? 'Félretett programjaid' : 'Programok a közeledben'}</h2><p>{loading ? 'Programok betöltése…' : `${view === 'saved' ? savedEvents.length : visibleEvents.length} izgalmas lehetőség vár rád`}</p></div><button className="text-button" onClick={() => { setView('search'); setQuery('') }}>Összes program <Icon name="arrow" size={16} /></button></div>
            {apiError && <div className="api-alert"><span className="alert-mark">i</span><span><b>A backend jelenleg nem elérhető.</b> {apiError}</span><button onClick={() => { setLoading(true); void loadEvents() }}>Újrapróbálom</button></div>}
            {loading ? <div className="loading-grid">{[1, 2, 3].map((item) => <div className="skeleton-card" key={item} />)}</div> : <div className="event-grid">{(view === 'saved' ? savedEvents : visibleEvents).map((event) => <EventCard key={event.id} event={event} saved={savedIds.includes(event.id)} onBookmark={() => void bookmark(event)} onOpen={() => setSelected(event)} />)}</div>}
            {!loading && (view === 'saved' ? savedEvents : visibleEvents).length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name={view === 'saved' ? 'heart' : 'search'} size={25} /></span><h3>{view === 'saved' ? 'Még nincs elmentett programod' : 'Most nincs ilyen program'}</h3><p>{view === 'saved' ? 'A programkártyák szív ikonjára kattintva ide gyűjtheted a kedvenceidet.' : 'Próbálj más keresést vagy kategóriát választani.'}</p><button className="button button-outline" onClick={() => { setCategory('Mindegyik'); setQuery(''); setView('home') }}>Programok megtekintése</button></div>}
          </section>
        </>}
        {view === 'create' && <section className="form-page"><button className="back-link" onClick={() => setView('home')}>← Vissza a programokhoz</button><div className="form-title"><span className="form-title-icon"><Icon name="plus" size={22} /></span><div><span className="section-kicker">HOZD ÖSSZE A KÖZÖSSÉGET</span><h1>Új program létrehozása</h1><p>Töltsd ki az adatokat, és hívd meg a többieket is.</p></div></div><form className="event-form" onSubmit={(event) => void submitEvent(event)}><div className="form-grid"><label className="field field-wide">Program neve<input name="title" placeholder="pl. Foci est a Városligetben" required minLength={3} maxLength={150} /></label><label className="field">Kategória<select name="category" required>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label className="field">Helyszín<input name="location" placeholder="pl. Városligeti műfüves pálya" required minLength={2} /></label><label className="field">Dátum<input name="date" type="date" required /></label><div className="time-fields"><label className="field">Kezdés<input name="startTime" type="time" required /></label><label className="field">Befejezés<input name="endTime" type="time" required /></label></div><label className="field">Férőhelyek száma<input name="capacity" type="number" min="1" max="10000" placeholder="20" required /></label><label className="field">Részvételi díj (Ft)<input name="price" type="number" min="0" placeholder="0" /></label><label className="field field-wide">Kép URL-je <span className="optional">(nem kötelező)</span><input name="imageUrl" type="url" placeholder="https://..." /></label><label className="field field-wide">Rövid leírás<textarea name="description" placeholder="Mesélj pár szóban a programról..." minLength={5} maxLength={5000} rows={4} required /></label></div><div className="form-footer"><p>A kép feltöltése helyett egy publikus kép URL-jét add meg.</p><button className="button button-primary" type="submit"><Icon name="plus" size={18} /> Program közzététele</button></div></form></section>}
        {view === 'messages' && <ChatPage user={user} conversations={conversations} activeConversationId={activeConversationId} messages={chatMessages} draft={messageDraft} onDraftChange={setMessageDraft} onSelect={(id) => void selectConversation(id)} onBack={() => setActiveConversationId(null)} onSubmit={(event) => void sendChatMessage(event)} />}
        {view === 'profile' && <section className="profile-page"><div className="profile-topline"><div><span className="section-kicker">SAJÁT KÖZÖSSÉGED</span><h1>Profil</h1></div>{user && <button className="icon-button settings-button" aria-label="Kijelentkezés" onClick={logout}><Icon name="logout" /></button>}</div>{user ? <><div className="profile-card"><button className="profile-avatar-button" onClick={() => { setAvatarDraft(currentAvatar); setAvatarEditorOpen(true) }} aria-label="Profilkép módosítása"><img className="profile-avatar" src={currentAvatar} alt="Profilkép" /><span><Icon name="plus" size={14} /></span></button><div className="profile-main"><h2>{user.username}</h2><p className="community-name"><Icon name="users" size={17} /> {user.communityName}</p><div className="profile-stats"><div><b>{profile?.stats?.organizedPrograms ?? profile?.events?.length ?? 0}</b><span>Program</span></div><div><b>{profile?.stats?.registrations ?? joinedIds.length}</b><span>Csatlakozó</span></div><div><b>{savedIds.length}</b><span>Mentett</span></div></div></div></div><div className="profile-tabs">{['Következő program', 'Jelentkezéseim', 'Korábbi programjaim'].map((tab) => <button key={tab} onClick={() => setProfileTab(tab)} className={profileTab === tab ? 'active' : ''}>{tab}</button>)}</div><div className="profile-events-heading"><span className="profile-ball">✦</span><div><h2>{profileTab === 'Jelentkezéseim' ? 'Amikhez csatlakozol' : profileTab === 'Korábbi programjaim' ? 'Korábbi programjaid' : 'Következő programod'}</h2><p>Mindig van egy új élmény a láthatáron.</p></div></div>{profileTab === 'Jelentkezéseim' ? <div className="event-grid">{joinedEvents.map((event) => <EventCard key={event.id} event={event} saved={savedIds.includes(event.id)} onBookmark={() => void bookmark(event)} onOpen={() => setSelected(event)} />)}</div> : <div className="event-grid">{(profileTab === 'Korábbi programjaim' ? [] : profile?.events || []).map((event) => <EventCard key={event.id} event={event} saved={savedIds.includes(event.id)} onBookmark={() => void bookmark(event)} onOpen={() => setSelected(event)} />)}</div>}{((profileTab === 'Jelentkezéseim' && joinedEvents.length === 0) || (profileTab !== 'Jelentkezéseim' && (profileTab === 'Korábbi programjaim' || !profile?.events?.length))) && <div className="empty-state profile-empty"><span className="empty-icon"><Icon name="calendar" size={24} /></span><h3>Még nincs itt program</h3><p>Csatlakozz egy programhoz, vagy hozz létre egyet, és itt találod majd.</p><button className="button button-primary" onClick={() => setView('home')}>Programok felfedezése</button></div>}</> : <div className="profile-signin"><span className="empty-icon"><Icon name="user" size={25} /></span><h2>Jelentkezz be a profilodhoz</h2><p>A programjaid, jelentkezéseid és mentéseid egy helyen várnak.</p><button className="button button-primary" onClick={() => setAuthMode('login')}>Bejelentkezés</button></div>}</section>}
      </main>
    </div>
    <nav className="mobile-nav" aria-label="Mobil navigáció">{([['home', 'Kezdőlap', 'home'], ['search', 'Keresés', 'search'], ['create', 'Új program', 'plus'], ['saved', 'Mentett', 'heart'], ['profile', 'Profil', 'user']] as [View, string, string][]).map(([id, label, icon]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => (id === 'create' || id === 'profile') && !user ? setAuthMode('login') : setView(id)}><Icon name={icon} size={21} /><span>{label}</span></button>)}</nav>
    {selected && <EventModal event={selected} saved={savedIds.includes(selected.id)} joined={joinedIds.includes(selected.id)} onClose={() => setSelected(null)} onBookmark={() => void bookmark(selected)} onJoin={() => void join(selected)} onMessage={() => void openConversation(selected.organizerId)} />}
    {avatarEditorOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAvatarEditorOpen(false) }}><section className="auth-modal avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-title"><button className="modal-close icon-button" aria-label="Bezárás" onClick={() => setAvatarEditorOpen(false)}><Icon name="close" /></button><div className="auth-mark"><Icon name="user" size={24} /></div><span className="section-kicker">SZEMÉLYRE SZABÁS</span><h2 id="avatar-title">Profilkép kiválasztása</h2><p>Válassz egy mintaképet, vagy illessz be publikus kép-URL-t.</p><div className="avatar-choices">{avatarChoices.map((url) => <button type="button" key={url} className={`avatar-choice ${avatarDraft === url ? 'selected' : ''}`} onClick={() => setAvatarDraft(url)} aria-label="Profilkép kiválasztása"><img src={url} alt="" />{avatarDraft === url && <span><Icon name="check" size={15} /></span>}</button>)}</div><form className="auth-form" onSubmit={(event) => void saveAvatar(event)}><label className="field">Kép URL-je<input type="url" value={avatarDraft} onChange={(event) => setAvatarDraft(event.target.value)} placeholder="https://..." /></label><div className="avatar-form-actions"><button className="text-button" type="button" onClick={() => setAvatarDraft('')}>Alapértelmezett kép</button><button className="button button-primary" type="submit" disabled={avatarSaving}>{avatarSaving ? 'Mentés…' : 'Kép mentése'}</button></div></form><p className="avatar-help">A backend jelenleg kép-URL-t ment, fájlfeltöltést nem.</p></section></div>}
    {authMode && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthMode(null) }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close icon-button" aria-label="Bezárás" onClick={() => setAuthMode(null)}><Icon name="close" /></button><div className="auth-mark"><Icon name="users" size={25} /></div><span className="section-kicker">KÖZÖSSÉGÜNK VÁR</span><h2 id="auth-title">{authMode === 'register' ? 'Csatlakozz hozzánk!' : 'Jó újra látni!'}</h2><p>{authMode === 'register' ? 'Hozd létre a fiókodat, és fedezd fel a közös élményeket.' : 'Lépj be, és folytasd a közös élmények felfedezését.'}</p><form className="auth-form" onSubmit={(event) => void submitAuth(event)}>{authMode === 'register' && <><label className="field">Felhasználónév<input name="username" required minLength={3} maxLength={50} placeholder="A neved" /></label><label className="field">Közösség neve<input name="communityName" maxLength={100} placeholder="pl. Mozgás Közösség" /></label></>}<label className="field">E-mail cím<input name="email" type="email" required placeholder="nev@email.hu" /></label><label className="field">Jelszó<input name="password" type="password" required minLength={authMode === 'register' ? 8 : 1} maxLength={128} placeholder={authMode === 'register' ? 'Legalább 8 karakter' : 'Jelszavad'} /></label><button className="button button-primary auth-submit" type="submit">{authMode === 'register' ? 'Regisztráció' : 'Bejelentkezés'} <Icon name="arrow" size={17} /></button></form><div className="auth-switch">{authMode === 'register' ? 'Már van fiókod?' : 'Még nincs fiókod?'} <button onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}>{authMode === 'register' ? 'Jelentkezz be' : 'Regisztrálj'}</button></div></section></div>}
    {toast && <div className="toast-message"><span><Icon name="check" size={17} /></span>{toast}</div>}
  </div>
}

function EventCard({ event, saved, onBookmark, onOpen }: { event: EventItem; saved: boolean; onBookmark: () => void; onOpen: () => void }) {
  const photo = event.imageUrl || images[Math.abs(event.id) % images.length]
  return <article className="event-card"><div className="event-image-wrap"><button className="event-image-button" onClick={onOpen} aria-label={`${event.title} részletei`}><img src={photo} alt={event.title} /><span className={`category-badge tone-${categoryTone(event.category)}`}><Icon name={categoryTone(event.category) === 'yellow' ? 'game' : categoryTone(event.category) === 'teal' ? 'leaf' : categoryTone(event.category) === 'pink' ? 'spark' : 'users'} size={15} />{event.category}</span></button><button className={`image-bookmark ${saved ? 'saved' : ''}`} onClick={onBookmark} aria-label={saved ? 'Eltávolítás a mentettek közül' : 'Program mentése'}><Icon name="heart" size={19} /></button></div><button className="event-card-body" onClick={onOpen}><div className="event-title-line"><h3>{event.title}</h3><span className={`price-pill ${event.price ? 'paid' : ''}`}>{event.price ? `FIZETŐS · ${event.price.toLocaleString('hu-HU')} Ft` : 'INGYENES'}</span></div><p className="event-description">{event.description}</p><div className="event-meta"><span><Icon name="calendar" size={16} />{dateText(event.startsAt)} · {timeText(event.startsAt)} – {timeText(event.endsAt)}</span><span><Icon name="pin" size={16} />{event.location}</span><span><Icon name="users" size={16} />{event._count?.registrations ?? 0} / {event.capacity} fő</span></div><div className="event-card-footer"><span className="organizer"><img src={event.organizer?.avatarUrl || profileImage} alt="" /><span><b>Szervező: {event.organizer?.username || 'Közösség'}</b><small>{event.organizer?.communityName || `${event.category} Közösség`}</small></span></span><span className="card-arrow"><Icon name="arrow" size={17} /></span></div></button></article>
}

function EventModal({ event, saved, joined, onClose, onBookmark, onJoin, onMessage }: { event: EventItem; saved: boolean; joined: boolean; onClose: () => void; onBookmark: () => void; onJoin: () => void; onMessage: () => void }) {
  const photo = event.imageUrl || images[Math.abs(event.id) % images.length]
  return <div className="modal-backdrop" onMouseDown={(click) => { if (click.target === click.currentTarget) onClose() }}><section className="event-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title"><div className="event-modal-image" style={{ backgroundImage: `linear-gradient(0deg, rgba(20,18,33,.7), transparent 70%), url("${photo}")` }}><button className="modal-close icon-button" aria-label="Bezárás" onClick={onClose}><Icon name="close" /></button><span className={`category-badge tone-${categoryTone(event.category)}`}>{event.category}</span><h2 id="event-modal-title">{event.title}</h2></div><div className="event-modal-content"><p className="event-modal-description">{event.description}</p><div className="modal-facts"><span><Icon name="calendar" />{dateText(event.startsAt)} · {timeText(event.startsAt)} – {timeText(event.endsAt)}</span><span><Icon name="pin" />{event.location}</span><span><Icon name="users" />{event._count?.registrations ?? 0} / {event.capacity} fő</span><span><Icon name="users" />Szervező: {event.organizer?.username || 'Közösség'} · {event.organizer?.communityName || `${event.category} Közösség`}</span></div><div className="modal-actions"><button className="button button-outline" onClick={onMessage}><Icon name="message" size={18} />Üzenet a szervezőnek</button><button className="button button-primary" onClick={onJoin}>{joined ? 'Jelentkezés visszavonása' : 'Jelentkezem'} <Icon name="arrow" size={17} /></button></div><div className="modal-save-row"><button className="text-button" onClick={onBookmark}><Icon name="heart" size={17} />{saved ? 'Mentve' : 'Program mentése'}</button></div></div></section></div>
}

function ChatPage({ user, conversations, activeConversationId, messages, draft, onDraftChange, onSelect, onBack, onSubmit }: {
  user: User | null
  conversations: Conversation[]
  activeConversationId: number | null
  messages: ChatMessage[]
  draft: string
  onDraftChange: (value: string) => void
  onSelect: (id: number) => void
  onBack: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const active = conversations.find((conversation) => conversation.id === activeConversationId)
  if (!user) return <div className="profile-signin"><span className="empty-icon"><Icon name="message" size={25} /></span><h2>Jelentkezz be az üzenetekhez</h2><p>A beszélgetéseidet a közösségi programok résztvevőivel itt találod.</p></div>
  return <section className={`chat-page ${active ? 'has-active' : ''}`}>
    <div className="chat-heading"><div><span className="section-kicker">KAPCSOLATBAN</span><h1>Üzenetek</h1><p>Beszélgess a közösség tagjaival.</p></div><span className="chat-count">{conversations.length} beszélgetés</span></div>
    <div className="chat-layout">
      <aside className="conversation-list"><div className="conversation-list-title"><b>Beszélgetések</b><span>{conversations.length}</span></div>{conversations.length ? conversations.map((conversation) => <button key={conversation.id} className={`conversation-item ${conversation.id === activeConversationId ? 'active' : ''}`} onClick={() => onSelect(conversation.id)}><img src={conversation.participant.avatarUrl || profileImage} alt="" /><span className="conversation-summary"><b>{conversation.participant.username}</b><small>{conversation.lastMessage?.body || 'A beszélgetés elkezdődött'}</small></span><time>{conversation.lastMessage ? new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit' }).format(new Date(conversation.lastMessage.createdAt)) : ''}</time></button>) : <div className="conversation-empty"><span className="empty-icon"><Icon name="message" size={22} /></span><b>Még nincs beszélgetésed</b><p>Nyiss meg egy programot, és írj a szervezőnek.</p></div>}</aside>
      <section className="chat-room">
        {active ? <><header className="chat-room-header"><button className="chat-back icon-button" onClick={onBack} aria-label="Vissza a beszélgetésekhez">←</button><img src={active.participant.avatarUrl || profileImage} alt="" /><span><b>{active.participant.username}</b><small>{active.participant.communityName}</small></span><span className="online-dot" title="Üzenetek ellenőrzése 5 másodpercenként" /></header><div className="chat-messages" aria-live="polite">{messages.length ? messages.map((message) => { const mine = message.senderId === user.id; return <div className={`chat-message-row ${mine ? 'mine' : ''}`} key={message.id}>{!mine && <img src={message.sender.avatarUrl || active.participant.avatarUrl || profileImage} alt="" />}<div className="chat-message-bubble"><p>{message.body}</p><time>{new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit' }).format(new Date(message.createdAt))}</time></div></div> }) : <div className="chat-first-message"><span className="empty-icon"><Icon name="message" size={22} /></span><b>Kezdd el a beszélgetést!</b><p>Írj egy kedves üzenetet {active.participant.username} számára.</p></div>}</div><form className="chat-compose" onSubmit={onSubmit}><input aria-label="Üzenet" value={draft} onChange={(event) => onDraftChange(event.target.value)} placeholder="Írd meg az üzeneted…" maxLength={2000} required /><button className="button button-primary" type="submit" disabled={!draft.trim()}><Icon name="arrow" size={18} /><span>Küldés</span></button></form></> : <div className="chat-placeholder"><span className="empty-icon"><Icon name="message" size={25} /></span><h2>Válassz beszélgetést</h2><p>Válassz egy beszélgetést a listából, vagy írj egy program szervezőjének.</p></div>}
      </section>
    </div>
  </section>
}

export default AppView
