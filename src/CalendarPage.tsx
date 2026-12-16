import type { EventItem } from './api'

type CalendarEvent = Pick<EventItem, 'id' | 'title' | 'description' | 'startsAt' | 'endsAt' | 'location'> & { category?: string }

function googleDate(value: string) {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function googleCalendarUrl(event: CalendarEvent) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${googleDate(event.startsAt)}/${googleDate(event.endsAt)}`,
    details: event.description,
    location: event.location,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function downloadCalendar(events: CalendarEvent[]) {
  const lines = events.flatMap((event) => [
    'BEGIN:VEVENT',
    `UID:kozossegi-${event.id}@kozossegipont`,
    `DTSTAMP:${googleDate(new Date().toISOString())}`,
    `DTSTART:${googleDate(event.startsAt)}`,
    `DTEND:${googleDate(event.endsAt)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.description)}`,
    `LOCATION:${escapeIcs(event.location)}`,
    'END:VEVENT',
  ])
  const blob = new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KozossegiPont//HU\r\nCALSCALE:GREGORIAN\r\n${lines.join('\r\n')}\r\nEND:VCALENDAR`], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'sajat-kozossegi-naptaram.ics'
  anchor.click()
  URL.revokeObjectURL(url)
}

export default function CalendarPage({ events, subscribeUrl, instructions, notify }: { events: CalendarEvent[]; subscribeUrl: string; instructions: string; notify: (message: string) => void }) {
  const ordered = [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
  const grouped = ordered.reduce<Record<string, CalendarEvent[]>>((groups, event) => {
    const day = new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(event.startsAt))
    groups[day] = [...(groups[day] || []), event]
    return groups
  }, {})

  return <section className="calendar-page">
    <header className="calendar-heading"><div><span className="section-kicker">A TE PROGRAMJAID</span><h1>Saját naptáram</h1><p>A közelgő jelentkezéseid és saját szervezésű programjaid egy helyen.</p></div><div className="calendar-heading-actions"><button className="button button-outline" onClick={() => downloadCalendar(ordered)} disabled={!ordered.length}>↓ .ics export</button><button className="button button-primary" onClick={() => { if (!subscribeUrl) { notify('A naptárhivatkozás még nem töltődött be.'); return } void navigator.clipboard.writeText(subscribeUrl).then(() => notify('A frissülő Google Naptár-hivatkozást a vágólapra másoltuk.')).catch(() => notify('Nem sikerült a vágólapra másolni. Másold ki a lent látható hivatkozást.')) }} disabled={!subscribeUrl}>Google Naptár összekötése</button></div></header>
    <div className="calendar-connect-note"><span>↗</span><div><p>{instructions || 'Google Naptárban válaszd a Más naptárak hozzáadása → URL alapján lehetőséget, majd illeszd be a hivatkozást.'}</p>{subscribeUrl && /^http:\/\/localhost/i.test(subscribeUrl) && <p className="calendar-local-warning">A backend most localhost-os feedet adott. Google Naptárhoz állítsd be a backend API_PUBLIC_URL értékét nyilvános HTTPS címre.</p>}{subscribeUrl && <a href={subscribeUrl} target="_blank" rel="noreferrer">Naptár-feed megnyitása</a>}{subscribeUrl && <code>{subscribeUrl}</code>}</div></div>
    {ordered.length ? <div className="calendar-timeline">{Object.entries(grouped).map(([day, dayEvents]) => <section className="calendar-day" key={day}><h2><span />{day}</h2><div className="calendar-day-events">{dayEvents.map((event) => <article className="calendar-event" key={event.id}><div className="calendar-event-time"><b>{new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit' }).format(new Date(event.startsAt))}</b><span>{new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit' }).format(new Date(event.endsAt))}</span></div><div className="calendar-event-detail"><span className="calendar-event-category">{event.category || 'Saját program'}</span><h3>{event.title}</h3><p>{event.location}</p></div><a className="calendar-google-link" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">+ Hozzáadás</a></article>)}</div></section>)}</div> : <div className="empty-state calendar-empty"><span className="empty-icon">▦</span><h3>Még üres a naptárad</h3><p>Jelentkezz programokra, vagy hozz létre sajátot — ezek itt fognak megjelenni.</p></div>}
  </section>
}
