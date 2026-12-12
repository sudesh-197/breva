'use client'

import SplitText from './SplitText'
import { useRef, useState, useSyncExternalStore } from 'react'
import { cafeDirections, cafePhone } from './cafe-contact'

const cafeClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  hourCycle: 'h23',
})

function getHoursLabel() {
  const hour = Number(cafeClock.format(new Date()))
  return hour >= 7 && hour < 22
    ? 'Open now · until 10:00 PM'
    : 'Closed · opens at 7:00 AM'
}

function getServerLabel() {
  return 'Opening hours'
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000)
  return () => window.clearInterval(timer)
}

const actions = [
  { label: 'Book a table', href: '/visit#booking', icon: 'M5 3v4m8-4v4M3 7h12M5 5h8a2 2 0 0 1 2 2v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a2 2 0 0 1 2-2Z' },
  { label: 'WhatsApp us', href: `https://wa.me/${cafePhone.slice(1)}`, icon: 'M4 13.5 3 16l3.2-1a6.4 6.4 0 1 0-2.2-1.5Z' },
  { label: 'Directions', href: cafeDirections, icon: 'M14 7c0 3.5-5 7.5-5 7.5S4 10.5 4 7a5 5 0 0 1 10 0ZM11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z' },
  { label: 'Call', href: `tel:${cafePhone}`, icon: 'M6 3H4a1 1 0 0 0-1 1 11 11 0 0 0 11 11 1 1 0 0 0 1-1v-2l-3-1-1.5 1.5a8 8 0 0 1-5-5L7 6 6 3Z' },
]

export default function HoursBadge() {
  const label = useSyncExternalStore(subscribe, getHoursLabel, getServerLabel)
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <aside className="hours-badge" data-expanded={expanded} aria-label="Opening hours and contact" onKeyDown={event => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false)
        toggle.current?.focus()
      }
    }}>
      <button ref={toggle} type="button" className="hours-toggle" aria-expanded={expanded} aria-controls="hours-actions" onClick={() => setExpanded(!expanded)}>
        <span className="hours-status-dot" data-open={label.startsWith('Open now')} aria-hidden="true" />
        {label}
        <span className="hours-toggle-icon" aria-hidden="true">{expanded ? '×' : '⌃'}</span>
      </button>
      <ul className="hours-actions" id="hours-actions" hidden={!expanded}>
        {actions.map(({ label: action, href, icon }) => (
          <li key={action}><a href={href} onClick={() => setExpanded(false)}>
            <span className="hours-action-icon" aria-hidden="true"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg></span>
            <SplitText effect="roll">{action}</SplitText><span className="hours-action-arrow" aria-hidden="true">↗</span>
          </a></li>
        ))}
      </ul>
    </aside>
  )
}
