'use client'

import { useEffect } from 'react'

const TOP = 'main > section, .menu-frame > section, .cafe > section'
const SEL = `${TOP}, .coffee-grid article, .review-card, .questions details, .reserve-banner > *`

// Fades content up as it scrolls into view. Anything already on screen is left alone.
export default function Motion() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { (e.target as HTMLElement).dataset.reveal = 'in'; io.unobserve(e.target) }
    }), { threshold: 0.06, rootMargin: '0px 0px -6% 0px' })
    const seen = new WeakSet<Element>()
    const scan = () => document.querySelectorAll<HTMLElement>(SEL).forEach(el => {
      if (seen.has(el) || el.id === 'home' || el.id === 'story') return
      seen.add(el)
      if (el.getBoundingClientRect().top < innerHeight) return
      const order = el.matches(TOP) ? 0 : Array.from(el.parentElement!.children).filter(c => c.matches(SEL)).indexOf(el)
      el.style.setProperty('--rv', String(Math.min(order, 4)))
      el.dataset.reveal = 'out'
      io.observe(el)
    })
    scan()
    const later = setTimeout(scan, 600) // pick up anything swapped in after hydration
    return () => { clearTimeout(later); io.disconnect() }
  }, [])
  return null
}
