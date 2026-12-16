import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import type { AdminFeedback, AdminReport, EventCategory, EventItem } from './api'

type AdminTab = 'reports' | 'events' | 'users' | 'categories' | 'feedback'
type SearchUser = { id: number; username: string; communityName: string; avatarUrl?: string | null; isBanned?: boolean }

export default function AdminPanel({ token, notify, onCategoriesChanged }: { token: string; notify: (message: string) => void; onCategoriesChanged: (categories: string[]) => void }) {
  const [tab, setTab] = useState<AdminTab>('reports')
  const [reports, setReports] = useState<AdminReport[]>([])
  const [feedback, setFeedback] = useState<AdminFeedback[]>([])
  const [categories, setCategories] = useState<EventCategory[]>([])
  const [users, setUsers] = useState<SearchUser[]>([])
  const [search, setSearch] = useState('')
  const [eventSearch, setEventSearch] = useState('')
  const [events, setEvents] = useState<EventItem[]>([])
  const [categoryName, setCategoryName] = useState('')
  const [busy, setBusy] = useState(false)

  const loadAdminData = useCallback(async () => {
    setBusy(true)
    try {
      const [nextReports, nextFeedback, nextCategories] = await Promise.all([api.adminReports(token), api.adminFeedback(token), api.adminCategories(token)])
      setReports(nextReports); setFeedback(nextFeedback); setCategories(nextCategories); onCategoriesChanged(nextCategories.filter((item) => item.isActive !== false).map((item) => item.name))
    } catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült betölteni az adminadatokat.') }
    finally { setBusy(false) }
  }, [token, notify, onCategoriesChanged])
  useEffect(() => { const timer = window.setTimeout(() => { void loadAdminData() }, 0); return () => window.clearTimeout(timer) }, [loadAdminData])

  const searchUsers = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (search.trim().length < 2) { setUsers([]); return }
    setBusy(true)
    try { setUsers(await api.searchUsers(search.trim()) as SearchUser[]) }
    catch (error) { notify(error instanceof Error ? error.message : 'A keresés nem sikerült.') }
    finally { setBusy(false) }
  }
  const searchEvents = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    try { setEvents((await api.events(`?page=1&pageSize=50&search=${encodeURIComponent(eventSearch.trim())}`)).items) }
    catch (error) { notify(error instanceof Error ? error.message : 'A programkeresés nem sikerült.') }
    finally { setBusy(false) }
  }
  const removeEvent = async (event: EventItem) => {
    if (!window.confirm(`Adminisztrátorként törlöd ezt a programot: „${event.title}”?`)) return
    try { await api.adminDeleteEvent(event.id, token); setEvents((items) => items.filter((item) => item.id !== event.id)); notify('A program adminisztrátori törlése megtörtént.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült törölni a programot.') }
  }

  const createCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try { const category = await api.createCategory(categoryName.trim(), token); setCategories((items) => [...items, category].sort((a, b) => a.name.localeCompare(b.name, 'hu'))); onCategoriesChanged([...categories.filter((item) => item.isActive !== false).map((item) => item.name), category.name]); setCategoryName(''); notify('A kategória létrejött.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült létrehozni a kategóriát.') }
  }

  const toggleCategory = async (category: EventCategory) => {
    try { const updated = await api.updateCategory(category.id, { isActive: category.isActive === false }, token); const next = categories.map((item) => item.id === category.id ? updated : item); setCategories(next); onCategoriesChanged(next.filter((item) => item.isActive !== false).map((item) => item.name)); notify(updated.isActive === false ? 'A kategória inaktiválva.' : 'A kategória újra aktív.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült módosítani a kategóriát.') }
  }
  const deleteCategory = async (category: EventCategory) => {
    if (!window.confirm(`Törlöd vagy inaktiválod ezt a kategóriát: ${category.name}?`)) return
    try { await api.deleteCategory(category.id, token); const next = categories.map((item) => item.id === category.id ? { ...item, isActive: false } : item); setCategories(next); onCategoriesChanged(next.filter((item) => item.isActive !== false).map((item) => item.name)); notify('A kategória eltávolítása megtörtént.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült törölni a kategóriát.') }
  }
  const resolveReport = async (report: AdminReport, status: 'REVIEWED' | 'DISMISSED') => {
    const note = window.prompt('Admin megjegyzés (opcionális):', '') ?? ''
    try { const updated = await api.resolveReport(report.id, status, note, token); setReports((items) => items.map((item) => item.id === report.id ? updated : item)); notify('A jelentés állapotát frissítettük.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült frissíteni a jelentést.') }
  }
  const resolveFeedback = async (item: AdminFeedback, status: 'REVIEWED' | 'CLOSED') => {
    try { const updated = await api.resolveFeedback(item.id, status, token); setFeedback((items) => items.map((entry) => entry.id === item.id ? updated : entry)); notify('A visszajelzés állapotát frissítettük.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült frissíteni a visszajelzést.') }
  }
  const banUser = async (person: SearchUser) => {
    const isBanned = !person.isBanned
    try { await api.banUser(person.id, isBanned, token); setUsers((items) => items.map((item) => item.id === person.id ? { ...item, isBanned } : item)); notify(isBanned ? 'A felhasználót letiltottuk.' : 'A felhasználó tiltását feloldottuk.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült módosítani a tiltást.') }
  }
  const removeUser = async (person: SearchUser) => {
    if (!window.confirm(`Véglegesen törlöd ${person.username} felhasználót és kapcsolódó adatait?`)) return
    try { await api.adminDeleteUser(person.id, token); setUsers((items) => items.filter((item) => item.id !== person.id)); notify('A felhasználó törölve.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült törölni a felhasználót.') }
  }
  const removeReportedEvent = async (report: AdminReport) => {
    if (!report.event || !window.confirm(`Törlöd a jelentett programot: ${report.event.title}?`)) return
    try { await api.adminDeleteEvent(report.event.id, token); notify('A jelentett program törölve.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült törölni a programot.') }
  }

  return <section className="admin-page">
    <header className="admin-heading"><div><span className="section-kicker">RENDSZERFELÜGYELET</span><h1>Adminisztráció</h1><p>Jelentések, közösségi tagok, kategóriák és visszajelzések kezelése.</p></div><button className="button button-outline" onClick={() => void loadAdminData()}>{busy ? 'Frissítés…' : 'Frissítés'}</button></header>
    <nav className="admin-tabs">{([['reports', `Jelentések (${reports.length})`], ['events', 'Programok'], ['users', 'Felhasználók'], ['categories', `Kategóriák (${categories.length})`], ['feedback', `Visszajelzések (${feedback.length})`]] as [AdminTab, string][]).map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}</nav>
    {tab === 'reports' && <div className="admin-list">{reports.length ? reports.map((report) => <article className="admin-card" key={report.id}><div className="admin-card-top"><span className={`admin-status status-${report.status.toLowerCase()}`}>{report.status}</span><time>{new Date(report.createdAt).toLocaleString('hu-HU')}</time></div><h2>{report.event?.title || `Törölt program · #${report.eventId}`}</h2><p className="admin-card-by">Bejelentő: {report.reporter?.username || 'Ismeretlen'} · {report.reporter?.email || ''}</p><p>{report.reason}</p>{report.adminNote && <blockquote>{report.adminNote}</blockquote>}<div className="admin-card-actions"><button className="button button-outline" onClick={() => void resolveReport(report, 'REVIEWED')}>Megvizsgálva</button><button className="button button-outline" onClick={() => void resolveReport(report, 'DISMISSED')}>Elutasítás</button>{report.event && <button className="button button-danger" onClick={() => void removeReportedEvent(report)}>Program törlése</button>}</div></article>) : <AdminEmpty text="Nincs bejelentés." />}</div>}
    {tab === 'events' && <><form className="admin-search" onSubmit={(event) => void searchEvents(event)}><input value={eventSearch} onChange={(event) => setEventSearch(event.target.value)} placeholder="Keresés programcím, leírás vagy helyszín szerint…" /><button className="button button-primary">Keresés</button></form><div className="admin-list">{events.map((event) => <article className="admin-category-row" key={event.id}><div><b>{event.title}</b><small>{event.organizer?.username || 'Szervező'} · {event.location} · {new Date(event.startsAt).toLocaleString('hu-HU')}</small></div><button className="button button-danger" onClick={() => void removeEvent(event)}>Program törlése</button></article>)}{!events.length && <AdminEmpty text="Keress programokat az adminisztrátori kezeléshez." />}</div></>}
    {tab === 'users' && <><form className="admin-search" onSubmit={(event) => void searchUsers(event)}><input value={search} onChange={(event) => setSearch(event.target.value)} minLength={2} placeholder="Keresés felhasználónév szerint…" /><button className="button button-primary">Keresés</button></form><div className="admin-list">{users.map((person) => <article className="admin-user-row" key={person.id}><img src={person.avatarUrl || undefined} alt="" /><div><b>{person.username}</b><small>{person.communityName}</small></div><button className="button button-outline" onClick={() => void banUser(person)}>{person.isBanned ? 'Tiltás feloldása' : 'Letiltás'}</button><button className="button button-danger" onClick={() => void removeUser(person)}>Törlés</button></article>)}{!users.length && <AdminEmpty text="Írj be legalább 2 karaktert a kereséshez." />}</div></>}
    {tab === 'categories' && <><form className="admin-search" onSubmit={(event) => void createCategory(event)}><input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} minLength={2} maxLength={80} placeholder="Új kategória neve…" required /><button className="button button-primary">Kategória hozzáadása</button></form><div className="admin-list">{categories.map((category) => <article className="admin-category-row" key={category.id}><div><b>{category.name}</b><small>{category.isActive === false ? 'Inaktív' : 'Aktív'}</small></div><button className="button button-outline" onClick={() => void toggleCategory(category)}>{category.isActive === false ? 'Aktiválás' : 'Inaktiválás'}</button><button className="button button-danger" onClick={() => void deleteCategory(category)}>Törlés</button></article>)}</div></>}
    {tab === 'feedback' && <div className="admin-list">{feedback.length ? feedback.map((item) => <article className="admin-card" key={item.id}><div className="admin-card-top"><span className={`admin-status status-${item.status.toLowerCase()}`}>{item.status}</span><time>{new Date(item.createdAt).toLocaleString('hu-HU')}</time></div><h2>{item.subject}</h2><p className="admin-card-by">{item.user?.username} · {item.user?.email}</p><p>{item.message}</p><div className="admin-card-actions"><button className="button button-outline" onClick={() => void resolveFeedback(item, 'REVIEWED')}>Megvizsgálva</button><button className="button button-outline" onClick={() => void resolveFeedback(item, 'CLOSED')}>Lezárás</button></div></article>) : <AdminEmpty text="Nincs visszajelzés." />}</div>}
  </section>
}

function AdminEmpty({ text }: { text: string }) { return <div className="empty-state"><h3>{text}</h3></div> }
