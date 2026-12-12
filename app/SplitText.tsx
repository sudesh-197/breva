'use client'

import { useEffect, useRef, useState } from 'react'

type Effect = 'rise' | 'title' | 'quote' | 'track' | 'roll' | 'count' | 'scroll'

function useFirstView(effect: Effect) {
  const ref = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || !window.IntersectionObserver) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let seen = reduced.matches
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      seen = true
      setActive(!reduced.matches)
    }, { rootMargin: effect === 'scroll' ? '0px 0px 140px' : '0px' })
    function update() {
      observer.disconnect()
      setActive(effect === 'roll' && seen && !reduced.matches)
      if (!seen && !reduced.matches) observer.observe(element!)
    }
    update()
    reduced.addEventListener('change', update)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [effect])
  return { ref, active }
}

type Props = {
  children: string
  mode?: 'lines' | 'words' | 'chars'
  effect?: Effect
  offset?: number
}

export default function SplitText({ children, mode = 'words', effect = 'rise', offset = 0 }: Props) {
  const { ref, active } = useFirstView(effect)
  const [finished, setFinished] = useState(false)
  const counter = useRef<HTMLSpanElement>(null)
  const running = active && !finished

  useEffect(() => {
    const element = ref.current
    if (!running || effect !== 'scroll' || !element) return
    const observer = new IntersectionObserver(entries => {
      // Words on the same visual line share a top edge.
      const wordsPerLine = new Map<number, number>()
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const word = entry.target as HTMLElement
        const line = Math.round(entry.boundingClientRect.top)
        const index = wordsPerLine.get(line) ?? 0
        word.style.animationDelay = `${200 + index * 55}ms`
        word.dataset.visible = 'true'
        wordsPerLine.set(line, index + 1)
        observer.unobserve(word)
      }
    })
    for (const word of element.children) observer.observe(word)
    return () => observer.disconnect()
  }, [children, effect, ref, running])

  useEffect(() => {
    if (!running || effect !== 'count') return
    const target = Number(children.replace(/[,₹]/g, ''))
    const format = new Intl.NumberFormat('en-IN')
    const start = performance.now()
    let frame: number
    function tick(now: number) {
      const progress = Math.min(1, Math.max(0, (now - start) / 850))
      if (progress === 1 || !counter.current) return setFinished(true)
      const value = Math.round(target * (1 - (1 - progress) ** 3))
      counter.current.textContent = (children.startsWith('₹') ? '₹' : '') + format.format(value)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [children, running, effect])

  const kind = mode === 'lines' ? 'lines' : mode === 'chars' ? 'chars' : effect
  const parts = !running ? [] : mode === 'chars' ? Array.from(children)
    : mode === 'lines' ? children.split('\n') : children.split(/(\s+)/)
  const last = parts.reduce((end, part, index) => part.trim() ? index : end, -1)
  const step = mode === 'lines' ? 90 : mode === 'chars' ? 70 : effect === 'title' ? 65 : 38
  return <span ref={ref} className="split" data-fx={running ? kind : undefined}
    role={running ? 'group' : undefined} aria-label={running ? children : undefined}>
    {!running ? children : effect === 'roll' ? (
      <span aria-hidden="true" data-copy={children}>{children}</span>
    ) : effect === 'track' || effect === 'count' ? (
      <span aria-hidden="true">
        <span className="split-size">{children}</span>
        <span className="split-overlay" ref={counter} onAnimationEnd={() => setFinished(true)}>{children}</span>
      </span>
    ) : parts.map((part, index) => {
      if (!part.trim()) return part
      const order = offset + (mode === 'words' ? index / 2 : index)
      if (effect === 'scroll') {
        return <span key={index} aria-hidden="true">{part}</span>
      }
      return <span key={index} aria-hidden="true" className="split-piece"
        style={{ animationDelay: Math.min(order * step, 950) + 'ms' }}
        onAnimationEnd={index === last ? () => setFinished(true) : undefined}>
        {part}
      </span>
    })}
  </span>
}
