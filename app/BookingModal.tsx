'use client'

import SplitText from './SplitText'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import groups from './menu/dishes.json'
import { cafePhone } from './cafe-contact'
import './booking-modal.css'

const EMAIL = 'hello@molacafe.co'
const STEPS = ['Table', 'Details', 'Food', 'Confirm']
// [opens, closes] by weekday, Sunday first (matches the opening hours on the Visit page)
const HOURS: [number, number][] = [[8.5, 20], [7.5, 22], [7.5, 22], [7.5, 22], [7.5, 22], [7.5, 23], [8.5, 23]]
const DISHES = groups.flatMap(g => g.items.map(i => ({ ...i, cost: Number(i.price.replace(/\D/g, '')) })))
const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const clock = (h: number) => `${Math.floor(h) % 12 || 12}:${h % 1 ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`
const istNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))

function slots(d: Date, now: Date) {
  const [open, close] = HOURS[d.getDay()] // last seating is an hour before closing, as the kitchen closes
  const min = key(d) === key(now) ? now.getHours() + now.getMinutes() / 60 + 0.5 : 0
  const out: number[] = []
  for (let h = open; h <= close - 1; h += 0.5) if (h >= min) out.push(h)
  return out
}

const blank = { date: '', time: null as number | null, guests: 2, name: '', phone: '' }
const Arrow = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Tick = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>

export default function BookingModal() {
  const dlg = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLFormElement>(null)
  const drag = useRef<{ y: number; dy: number } | null>(null)
  const dir = useRef(1)
  const doneRef = useRef(false)
  const [now, setNow] = useState<Date | null>(null)
  const [form, setForm] = useState(blank)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [step, setStep] = useState(0)
  const [review, setReview] = useState(false)
  const [done, setDone] = useState(false)
  const [dd, setDd] = useState(false)
  const [closing, setClosing] = useState(false)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [shake, setShake] = useState(0)
  doneRef.current = done

  const show = useCallback(() => {
    setNow(istNow()); setClosing(false)
    if (dlg.current && !dlg.current.open) { dlg.current.showModal(); document.documentElement.classList.add('bk-lock') }
  }, [])
  const hide = useCallback(() => {
    setClosing(true)
    setTimeout(() => {
      dlg.current?.close(); document.documentElement.classList.remove('bk-lock')
      panel.current?.style.setProperty('--dy', '0px'); setClosing(false); setDd(false)
      if (doneRef.current) { setForm(blank); setCart({}); setStep(0); setReview(false); setDone(false) }
    }, 240)
  }, [])

  useEffect(() => {
    // Every "Book a table" link/button on the site opens this popup (the link's own href stays as the no-JS fallback)
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const el = (e.target as Element).closest?.('a,button')
      if (el && !el.closest('dialog.bk') && /^book a table/i.test(el.textContent?.trim() ?? '')) { e.preventDefault(); show() }
    }
    document.addEventListener('click', onClick)
    if (location.hash === '#booking') show()
    return () => document.removeEventListener('click', onClick)
  }, [show])

  const days = now ? Array.from({ length: 30 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() + i); return d })
    .filter(d => slots(d, now).length).slice(0, 14) : []
  const day = days.find(d => key(d) === form.date)
  const times = day && now ? slots(day, now) : []
  const items = DISHES.filter(d => cart[d.name])
  const total = items.reduce((s, d) => s + d.cost * cart[d.name], 0)
  const set = (patch: Partial<typeof blank>) => { setForm(f => ({ ...f, ...patch })); setErrs({}) }
  const qty = (name: string, by: number) => setCart(c => {
    const n = (c[name] || 0) + by, x = { ...c }
    if (n <= 0) delete x[name]; else x[name] = Math.min(n, 20)
    return x
  })

  function check(s: number) {
    const e: Record<string, string> = {}
    if (s === 0) { if (!form.date) e.date = 'Pick a day.'; else if (form.time == null) e.time = 'Pick a time.' }
    if (s === 1) {
      if (form.name.trim().length < 2) e.name = 'Please tell us your name.'
      const n = form.phone.replace(/\D/g, '')
      if (n.length < 10 || n.length > 13) e.phone = 'Enter a phone number we can reach you on.'
    }
    setErrs(e)
    if (Object.keys(e).length) { setShake(k => k + 1); return false }
    return true
  }
  const next = () => { if (!check(step)) return; dir.current = 1; if (step === 2) setReview(true); else setStep(step + 1) }
  const back = () => { dir.current = -1; setErrs({}); if (review) setReview(false); else setStep(step - 1) }
  const edit = (s: number) => { dir.current = -1; setReview(false); setStep(s) }

  const dayLabel = day?.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) ?? ''
  const mail = () => {
    const lines = [`Date: ${dayLabel}`, `Time: ${clock(form.time ?? 0)}`, `Guests: ${form.guests}`, `Name: ${form.name.trim()}`, `Phone: ${form.phone.trim()}`]
    if (items.length) lines.push('Pre-order: ' + items.map(d => `${cart[d.name]} × ${d.name}`).join(', '), `Estimated total: ${inr(total)} (service not included)`)
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Table request')}&body=${encodeURIComponent(lines.join('\n'))}`
  }

  const down = (e: PointerEvent) => { if (!matchMedia('(max-width: 767px)').matches || (e.target as Element).closest('.bk-x')) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, dy: 0 } }
  const move = (e: PointerEvent) => { const g = drag.current; if (!g) return; g.dy = Math.max(0, e.clientY - g.y); panel.current?.style.setProperty('--dy', g.dy + 'px'); panel.current?.classList.add('dragging') }
  const up = () => { const g = drag.current, p = panel.current; drag.current = null; if (!g || !p) return; p.classList.remove('dragging'); if (g.dy > 110) hide(); else p.style.setProperty('--dy', '0px') }

  const cur = review ? 3 : step
  const st = (i: number) => done || i < cur ? 'done' : i === cur ? 'now' : 'todo'
  const title = done ? 'See you soon.' : review ? 'Does this look right?' : ['When are you coming?', 'Who’s booking?', 'Hungry already?'][step]
  const eyebrow = done ? '(Booked)' : review ? '(04) — Confirm' : `(0${step + 1}) — ${STEPS[step]}`

  return <dialog ref={dlg} className="bk" data-state={closing ? 'closing' : 'open'} aria-labelledby="bk-title"
    onCancel={e => { e.preventDefault(); hide() }} onClick={e => { if (e.target === e.currentTarget) hide() }}>
    <form ref={panel} className="bk-panel" noValidate onSubmit={e => { e.preventDefault(); if (done) return; if (review) { mail(); setDone(true) } else next() }}>
      <div className="bk-main">
      <div className="bk-head" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span className="bk-grab" aria-hidden="true" />
        <div className="bk-top">
          <div><p className="bk-eyebrow"><SplitText effect="track">{eyebrow}</SplitText></p><h2 id="bk-title">{title}</h2></div>
          <button type="button" className="bk-x" aria-label="Close booking" onClick={hide}>×</button>
        </div>
        <ol className="bk-road" aria-label="Booking progress">{STEPS.map((s, i) => <li key={s} data-s={st(i)} aria-current={st(i) === 'now' ? 'step' : undefined}>
          <span className="bk-dot">{st(i) === 'done' ? <Tick /> : i + 1}</span><span className="bk-lab">{s}</span>
          {i < 3 && <i className="bk-line"><b /></i>}
        </li>)}</ol>
      </div>

      <div className="bk-body">{now && (done ? <div className="bk-done">
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" /><path d="m19 33 9 9 18-20" /></svg>
        <p>Press send in the email that just opened and we’ll confirm your table by phone. Nothing opened? Open it again, or call us.</p>
      </div> : <div key={review ? 'r' : step} className="bk-step" data-dir={dir.current > 0 ? 'fwd' : 'back'} data-shake={shake}>
        {!review && step === 0 && <>
          <div className="bk-f"><span>Day</span>
            <div className="bk-dates" role="group" aria-label="Day">{days.map((d, i) => <button key={key(d)} type="button" className="bk-chip bk-date" aria-pressed={form.date === key(d)}
              onClick={() => set({ date: key(d), time: slots(d, now).includes(form.time ?? -1) ? form.time : null })}>
              <small>{i === 0 && key(d) === key(now) ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>{d.getDate()}</b><small>{d.toLocaleDateString('en-GB', { month: 'short' })}</small>
            </button>)}</div>{errs.date && <p className="bk-err" role="alert">{errs.date}</p>}</div>
          <div className="bk-f"><span>Time</span>
            {day ? <div className="bk-tgroups" role="group" aria-label="Time">{([['Morning', 0, 12], ['Afternoon', 12, 17], ['Evening', 17, 24]] as const).map(([n, lo, hi]) => {
              const g = times.filter(h => h >= lo && h < hi)
              return g.length > 0 && <div key={n}><p className="bk-sub">{n}</p><div className="bk-times">{g.map(h => <button key={h} type="button" className="bk-chip" aria-pressed={form.time === h} onClick={() => set({ time: h })}>{clock(h)}</button>)}</div></div>
            })}</div>
              : <p className="bk-hint">Pick a day first.</p>}{errs.time && <p className="bk-err" role="alert">{errs.time}</p>}</div>
          <div className="bk-f"><span>Guests</span>
            <div className="bk-guests" role="group" aria-label="Guests">{[1, 2, 3, 4, 5, 6, 7, 8].map(n => <button key={n} type="button" className="bk-chip bk-n" aria-pressed={form.guests === n} onClick={() => set({ guests: n })}>{n}</button>)}</div>
            <p className="bk-hint">Up to 8 people. Bigger group? <a href={`tel:${cafePhone}`}><SplitText effect="roll">Call us</SplitText></a>.</p></div>
        </>}

        {!review && step === 1 && <>
          <label className="bk-f"><span>Name</span><input value={form.name} onChange={e => set({ name: e.target.value })} autoComplete="name" placeholder="Your name" aria-invalid={!!errs.name} autoFocus />{errs.name && <p className="bk-err" role="alert">{errs.name}</p>}</label>
          <label className="bk-f"><span>Phone</span><input value={form.phone} onChange={e => set({ phone: e.target.value })} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" aria-invalid={!!errs.phone} />{errs.phone && <p className="bk-err" role="alert">{errs.phone}</p>}</label>
          <p className="bk-hint">We’ll only use this to confirm your table.</p>
        </>}

        {!review && step === 2 && <>
          <p className="bk-hint bk-lead">Optional. Pick anything from our menu to have it noted with your booking, or skip this step.</p>
          <button type="button" className="bk-dd" aria-expanded={dd} aria-controls="bk-dd-list" onClick={() => setDd(!dd)}>
            <span>{items.length ? `${items.length} dish${items.length > 1 ? 'es' : ''} selected` : 'Choose dishes from our menu'}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="bk-dd-wrap" data-open={dd}><div id="bk-dd-list" className="bk-dd-list" role="listbox" aria-multiselectable="true" aria-label="Menu dishes">
            {groups.map(g => <div key={g.name} role="group" aria-label={g.name}><p className="bk-cat">{g.name}</p>{g.items.map(i => <button key={i.name} type="button" role="option" className="bk-opt"
              aria-selected={!!cart[i.name]} tabIndex={dd ? 0 : -1} onClick={() => qty(i.name, cart[i.name] ? -cart[i.name] : 1)}>
              <span className="bk-tick"><Tick /></span><span className="bk-opt-name">{i.name}{i.tags.length > 0 && <small>{i.tags.join(' · ')}</small>}</span><em><SplitText effect="count">{i.price}</SplitText></em>
            </button>)}</div>)}
          </div></div>
          {items.length > 0 && <ul className="bk-cart">{items.map(d => <li key={d.name}>
            <span>{d.name}<small>{d.price} each</small></span>
            <em className="bk-line-total"><SplitText effect="count">{inr(d.cost * cart[d.name])}</SplitText></em>
            <div className="bk-qty" role="group" aria-label={`Quantity of ${d.name}`}>
              <button type="button" aria-label={`One less ${d.name}`} onClick={() => qty(d.name, -1)}>−</button><output>{cart[d.name]}</output>
              <button type="button" aria-label={`One more ${d.name}`} onClick={() => qty(d.name, 1)}>+</button>
            </div></li>)}</ul>}
          {items.length > 0 && <p className="bk-subtotal"><span>Subtotal</span><b><SplitText effect="count">{inr(total)}</SplitText></b></p>}
        </>}

        {review && <>
          <dl className="bk-sum">{([['Day', dayLabel, 0], ['Time', clock(form.time ?? 0), 0], ['Guests', String(form.guests), 0], ['Name', form.name.trim(), 1], ['Phone', form.phone.trim(), 1]] as const).map(([l, v, s]) =>
            <div key={l}><dt>{l}</dt><dd>{v}</dd><button type="button" className="bk-edit" aria-label={`Edit ${l}`} onClick={() => edit(s)}>Edit</button></div>)}</dl>
          <div className="bk-sum-food"><div className="bk-sum-head"><span>Pre-order</span><button type="button" className="bk-edit" onClick={() => edit(2)}>{items.length ? 'Edit' : 'Add'}</button></div>
            {items.length ? <><ul>{items.map(d => <li key={d.name}><span>{cart[d.name]} × {d.name}</span><em><SplitText effect="count">{inr(d.cost * cart[d.name])}</SplitText></em></li>)}</ul>
              <p className="bk-total"><span>Estimated total</span><b><SplitText effect="count">{inr(total)}</SplitText></b></p><p className="bk-hint">Service not included. Paid at the café.</p></>
              : <p className="bk-hint">No dishes. You can order when you arrive.</p>}
            {!items.length && <p className="bk-total"><span>Estimated total</span><b>{inr(0)}</b></p>}</div>
        </>}
      </div>)}</div>

      <div className="bk-foot">{done ? <>
        <button type="button" className="bk-ghost" onClick={mail}>Open email again</button>
        <a className="bk-ghost" href={`tel:${cafePhone}`}><SplitText effect="roll">Call us</SplitText></a>
        <button type="button" className="bk-go" onClick={hide}>Done</button>
      </> : <>
        {(step > 0 || review) && <button type="button" className="bk-ghost" onClick={back}>Back</button>}
        <button type="submit" className="bk-go">{review ? 'Send request' : step === 2 ? (items.length ? 'Review' : 'Skip & review') : 'Continue'}<Arrow /></button>
      </>}</div>
      </div>
      <aside className="bk-aside" aria-label="Your booking summary">
        <p className="bk-eyebrow"><SplitText effect="track">Your booking</SplitText></p>
        <dl className="bk-mini">{[['Day', dayLabel], ['Time', form.time == null ? '' : clock(form.time)], ['Guests', String(form.guests)], ['Name', form.name.trim()], ['Phone', form.phone.trim()]].map(([l, v]) =>
          <div key={l}><dt>{l}</dt><dd data-empty={!v}>{v || '—'}</dd></div>)}</dl>
        <p className="bk-eyebrow"><SplitText effect="track">Your order</SplitText></p>
        {items.length ? <ul className="bk-mini-food">{items.map(d => <li key={d.name}><span>{d.name}<small>× {cart[d.name]}</small></span><em><SplitText effect="count">{inr(d.cost * cart[d.name])}</SplitText></em></li>)}</ul>
          : <p className="bk-hint">Nothing added. Food is optional.</p>}
        <div className="bk-aside-total"><span>Estimated total</span><b><SplitText effect="count">{inr(total)}</SplitText></b><small>{items.length ? `${items.length} dish${items.length > 1 ? 'es' : ''} · service not included` : 'Pay at the café'}</small></div>
      </aside>
    </form>
  </dialog>
}
