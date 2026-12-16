import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from './api'
import type { PendingReview } from './api'

export default function ReviewPrompt({ item, token, onComplete, onClose, notify }: { item: PendingReview; token: string; onComplete: (eventId: number, targetId: number) => void; onClose: () => void; notify: (message: string) => void }) {
  const [rating, setRating] = useState(5)
  const [busy, setBusy] = useState(false)
  const [comment, setComment] = useState('')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    try { await api.reviewEvent(item.eventId, item.target.id, rating, comment, token); notify('Köszönjük az értékelést!'); onComplete(item.eventId, item.target.id) }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült elküldeni az értékelést.') }
    finally { setBusy(false) }
  }
  const skip = async () => {
    setBusy(true)
    try { await api.skipReview(item.eventId, item.target.id, token); notify('Az értékelést kihagytad; az esemény 5 csillagos értékelést kap.'); onComplete(item.eventId, item.target.id) }
    catch (error) { notify(error instanceof Error ? error.message : 'Nem sikerült kihagyni az értékelést.') }
    finally { setBusy(false) }
  }
  return <div className="modal-backdrop review-backdrop"><section className="auth-modal review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title"><button className="modal-close icon-button" aria-label="Bezárás" onClick={onClose}>×</button><div className="auth-mark">★</div><span className="section-kicker">PROGRAM VÉGET ÉRT</span><h2 id="review-title">Értékeld a közös élményt</h2><p><b>{item.eventTitle}</b> · {item.target.username}</p><form className="auth-form" onSubmit={(event) => void submit(event)}><fieldset className="rating-picker"><legend>Hány csillagot érdemel?</legend><div>{[1, 2, 3, 4, 5].map((value) => <button type="button" className={value <= rating ? 'selected' : ''} key={value} onClick={() => setRating(value)} aria-label={`${value} csillag`}>★</button>)}</div></fieldset><label className="field">Rövid vélemény <span className="optional">(nem kötelező)</span><textarea rows={4} maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Mi volt jó az együttműködésben?" /></label><div className="review-actions"><button className="button button-outline" type="button" disabled={busy} onClick={() => void skip()}>Kihagyás · 5 csillag</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Mentés…' : 'Értékelés elküldése'}</button></div></form></section></div>
}
