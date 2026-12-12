'use client'

import SplitText from './SplitText'
import { useEffect, useRef, useState } from 'react'

const sections = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'Coffee', href: '/coffee' },
  { label: 'Visit', href: '/visit' },
]

export default function Navigation({ bookingPage = false }: { bookingPage?: boolean }) {
  const [open, setOpen] = useState(false)
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false)
  const bookingHref = bookingPage ? '#booking' : '/visit'
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY)

    function onScroll() {
      const currentY = Math.max(0, window.scrollY)
      if (currentY === previousY) return
      setHiddenOnScroll(currentY > previousY)
      previousY = currentY
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={hiddenOnScroll && !open ? 'navbar-scrolled-down' : undefined} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <a className="brand" href="/" aria-label="Breva Café & Kitchen">
        <strong className="brand-wordmark">Breva</strong>
        <span>Café &amp; Kitchen</span>
      </a>
      <nav id="navigation" className={open ? 'open' : ''} aria-label="Main navigation">
        {sections.map(({ label, href }) => <a href={href} key={href} onClick={() => setOpen(false)}><SplitText effect="roll">{label}</SplitText></a>)}
        <a className="mobile-book" href={bookingHref} onClick={() => setOpen(false)}><SplitText effect="roll">Book a table</SplitText></a>
      </nav>
      <a className="book" href={bookingHref}><SplitText effect="roll">Book a table</SplitText></a>
      <button ref={toggle} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
        <img src="/menu.svg" alt="" width="18" height="18" />
      </button>
    </header>
  )
}
