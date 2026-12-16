import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from './api'

export default function FeedbackPage({ token, notify }: { token: string | null; notify: (message: string) => void }) {
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) { notify('A visszajelzéshez előbb jelentkezz be.'); return }
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setBusy(true)
    try { await api.feedback(String(form.get('subject')), String(form.get('message')), token); formElement.reset(); notify('Köszönjük! A visszajelzésed eljutott az adminhoz.') }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült elküldeni a visszajelzést.') }
    finally { setBusy(false) }
  }
  return <section className="form-page feedback-page"><button className="back-link" type="button" onClick={() => history.back()}>← Vissza</button><div className="form-title"><span className="form-title-icon">✉</span><div><span className="section-kicker">SEGÍTS JOBBÁ TENNI</span><h1>Visszajelzés az adminnak</h1><p>Ötletet, hibát vagy kérdést közvetlenül elküldhetsz a csapatnak.</p></div></div><form className="event-form" onSubmit={(event) => void submit(event)}><div className="form-grid"><label className="field field-wide">Tárgy<input name="subject" minLength={3} maxLength={150} placeholder="Röviden, miről szól a visszajelzés?" required /></label><label className="field field-wide">Üzenet<textarea name="message" minLength={10} maxLength={4000} rows={7} placeholder="Írd le részletesen a visszajelzésed…" required /></label></div><div className="form-footer"><p>A visszajelzés az adminisztrációs felületen jelenik meg.</p><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Küldés…' : 'Visszajelzés elküldése'}</button></div></form></section>
}
