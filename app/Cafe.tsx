'use client'

import SplitText from './SplitText'
import { useSyncExternalStore, type CSSProperties, type FormEvent, type PointerEvent } from 'react'
import Navigation from './Navigation'
import BookingForm from './BookingForm'
import { cafeDirections, cafePhone, cafePhoneLabel } from './cafe-contact'

import groups from './menu/dishes.json'

function subscribeCategory(update: () => void) {
  window.addEventListener('popstate', update)
  return () => window.removeEventListener('popstate', update)
}

function HomeMenu({node, base}: {node: DesignNode; base: number}) {
  const selected = useSyncExternalStore(subscribeCategory,
    () => new URLSearchParams(location.search).get('category') ?? 'Coffee', () => 'Coffee')
  const group = groups.find(item => item.name === selected) ?? groups[0]
  const frame = node.children![0]
  const [header, panel] = frame.children!
  const controls = header.children![1]
  const unit = (value: number) => value * 100 / base + 'cqw'
  const [controlsX, controlsY, controlsWidth] = controls.box
  const desktopGutter = `min(${frame.box[0]}px, ${unit(frame.box[0])})`
  function choose(name: string) {
    if (name !== group.name) {
      const url = new URL(location.href)
      url.searchParams.set('category', name)
      history.pushState(null, '', url)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }
  return <>
    {layer({...frame, children:[{...header, children:header.children?.filter(child => child !== controls)}]}, 0, base)}
    <div className="category-choices" role="group" aria-label="Menu categories" style={base === 1440
      ? { right: frame.box[0] + frame.box[2] - controlsX - controlsWidth, top: `min(${controlsY}px, ${unit(controlsY)})`, width: controlsWidth }
      : { left: unit(frame.box[0] + controlsX), top: unit(controlsY), width: unit(controlsWidth) }}>
      {groups.map((item, index) => (
        <button key={item.name} className="category-choice" type="button" aria-pressed={group.name === item.name}
          onClick={() => choose(item.name)} style={{ width: controls.children![index].box[2] }}>
          <span aria-hidden="true" className="category-icon" style={{ maskImage: `url('/menu/${item.name.toLowerCase()}-icon.svg')` }} />
          {item.name}
        </button>
      ))}
    </div>
    <div id="home-menu-panel" className="home-menu-panel" style={{marginTop:base === 1440 ? `min(${panel.box[1]}px, ${unit(panel.box[1])})` : unit(panel.box[1]),width:base === 1440 ? `calc(100% - ${desktopGutter} * 2)` : unit(panel.box[2]),minHeight:base === 1440 ? `min(${panel.box[3]}px, ${unit(panel.box[3])})` : unit(panel.box[3])}}>
      <div className="home-menu-dishes">{group.items.map(item => <article key={item.name}>
        <strong>{item.name} {item.tags.length > 0 && <small>{item.tags.join(' · ')}</small>}<i/><SplitText effect="count">{item.price}</SplitText></strong>
        <p>{item.description}</p>
      </article>)}<p className="home-menu-note">V vegetarian · GF gluten-free. Prices in Indian rupees, service not included.</p></div>
      <div key={group.name} className="home-menu-photo" style={{backgroundImage:`linear-gradient(transparent 45%,rgba(20,16,13,.86)),url("/menu/${group.name === 'Breakfast' ? 'breakfast.webp' : group.name.toLowerCase()+'-desktop.jpg'}")`}}>
        <h3><SplitText>{group.name}</SplitText></h3><p>{group.description}</p>
      </div>
    </div>
  </>
}

export interface DesignNode {
  name: string
  box: number[]
  href?: string
  text?: string
  asset?: string
  style?: CSSProperties
  children?: DesignNode[]
}

const sections = ['home', 'today', 'press', 'story', 'menu', 'favourites', 'coffee', 'events', 'visit', 'reviews', 'journal', 'gallery', 'reserve', 'contact']
const labels = ['Breva Café & Kitchen', 'Today at Breva', 'Press', 'Our story', 'The menu', 'What people order', 'Our coffee', 'Evenings at Breva', 'Visit and book', 'What regulars say', 'From the journal', 'Follow along', 'Save me a seat', 'Newsletter and contact']
const mq = '(max-width: 767px)'
function subscribe(fn: () => void) {
  const query = matchMedia(mq)
  query.addEventListener('change', fn)
  return () => query.removeEventListener('change', fn)
}
function words(node: DesignNode): string {
  return node.text ?? node.children?.map(words).filter(Boolean).join(' ') ?? ''
}
function emailRequest(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  const values = new FormData(event.currentTarget)
  const newsletter = values.has('email')
  const subject = newsletter ? 'Monday letters subscription request' : 'Table request'
  const body = Array.from(values.entries()).map(([key, value]) => key + ': ' + value).join('\n')
  location.href = 'mailto:hello@molacafe.co?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
}
const instagramUrl = 'https://www.instagram.com/brevacafe/'

function destination(label: string) {
  if (/book a table/i.test(label)) return '/visit'
  if (/see the menu/i.test(label)) return '/menu'
  if (/call us/i.test(label) || label === cafePhoneLabel) return `tel:${cafePhone}`
  if (/get directions/i.test(label)) return cafeDirections
  if (/follow @brevacafe/i.test(label)) return instagramUrl
  return undefined
}

function positionFeaturedCursor(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === 'touch') return
  const card = event.currentTarget
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--featured-cursor-x', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--featured-cursor-y', `${event.clientY - bounds.top}px`)
}


function layer(node: DesignNode, index: number, base: number, heroHeight?: number, textGroup = false, parentWidth: number | null = base, heading?: { order: number; hero: boolean }, link = false) {
  const unit = (n: number) => (n * 100 / base) + 'cqw'
  // Keep the desktop reference's vertical rhythm and glyph spacing on wide screens.
  const metric = (n: number) => base === 1440
    ? (n < 0 ? 'max(' : 'min(') + n + 'px, ' + unit(n) + ')'
    : unit(n)
  const horizontal = textGroup ? metric : unit
  const [x,y,w,h] = node.box
  const s = node.style ?? {}
  const style: CSSProperties = { ...s, position: 'absolute', left: horizontal(x), top: metric(y), width: horizontal(w), height: metric(h) }
  if (base === 1440 && parentWidth && !textGroup) {
    const right = parentWidth - x - w
    const relative = (value: number) => `${value * 100 / parentWidth}%`
    style.left = x >= 0 && x <= 64 ? metric(x) : relative(x)
    style.width = relative(w)
    if (x >= 0 && x <= 64 && Math.abs(right - x) < 0.05) {
      style.width = `calc(100% - ${metric(x)} * 2)`
    } else if (x >= 0 && right >= -0.05 && right <= 64 && x > right) {
      style.left = undefined
      style.right = metric(Math.max(0, right))
      if (w <= 320) style.width = metric(w)
    }
  }
  if (heroHeight && h === heroHeight) style.height = '100%'
  if (heroHeight && y + h > heroHeight * .75 && y > 0) { style.top = 'auto'; style.bottom = metric(heroHeight - y - h) }
  for (const key of ['fontSize','borderRadius','letterSpacing'] as const) {
    const val = s[key]
    if (typeof val === 'number') style[key] = metric(val)
  }
  if (typeof s.lineHeight === 'string' && s.lineHeight.endsWith('px')) style.lineHeight = metric(parseFloat(s.lineHeight))
  if (node.name === 'Link' && node.children?.[0]?.name.startsWith('Image - Fresh bread')) {
    return <a key={index} className="hero-badge" href="/menu" style={style} aria-label="View the menu. Fresh bread and slow coffee since 2023.">
      <svg viewBox="0 0 156 156" aria-hidden="true">
        <g className="hero-badge-lettering">
          <path id="hero-badge-ring" d="M18 103a65 65 0 1 1 120-50 65 65 0 1 1-120 50" fill="none" />
          <text fill="currentColor" fontSize="11.7">
            <textPath href="#hero-badge-ring" textLength="400" lengthAdjust="spacing">FRESH BREAD · SLOW COFFEE · SINCE 2023 · </textPath>
          </text>
        </g>
        <circle cx="78" cy="78" r="23.4" fill="#f6ede4" />
        <path d="M74 82l8-8m-7 0h7v7" fill="none" stroke="#14100d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  }
  if (node.asset) return <img key={index} className={node.name === 'Image' && w >= 200 && h >= 100 ? 'art art-photo' : 'art'} style={style} src={'/cafe/' + node.asset + '.png'} alt="" loading={heroHeight ? 'eager' : 'lazy'} />
  if (node.text !== undefined) {
    const text = node.text
    const content = heading?.hero
      ? <SplitText mode="lines">{text}</SplitText>
      : text === 'Breva' && Number(s.fontSize) > 60 ? <SplitText mode="lines" offset={1}>{text}</SplitText>
      : link && text.length > 1 ? <SplitText effect="roll">{text}</SplitText>
      : /^₹[\d,]+$/.test(text) ? <SplitText effect="count">{text}</SplitText>
      : /^\(.+\)$/.test(text) ? <SplitText effect="track">{text}</SplitText>
      : heading ? <SplitText offset={heading.order++}>{text}</SplitText> : text
    return <span key={index} className="copy" style={{ ...style, width: `calc(${style.width} + 1px)` }}>{content}</span>
  }
  if (node.name === 'Paragraph' && node.children?.[0]?.text === '(' && node.children.every(c => c.text)) {
    return layer({ ...node, text: node.children.map(c => c.text).join(''), style: node.children[0].style }, index, base, undefined, textGroup, parentWidth)
  }
  if (node.name === 'Footer wordmark') {
    const [wordmark, ...borders] = node.children!
    return <div key={index} className="footer-wordmark" style={{ ...style, overflow: 'visible' }} aria-hidden="true">
      <span><SplitText mode="chars">{words(wordmark)}</SplitText></span>
      {borders.map((border, i) => layer(border, i, base, undefined, false, w))}
    </div>
  }
  if (node.name === 'Opening hours list') {
    return <dl key={index} className="opening-schedule" style={{...style, fontSize:unit(14), paddingTop:unit(18)}}>
      {node.children?.map(row => {
        const [day, hours] = row.children ?? []
        if (!day || !hours) return null
        return <div key={words(day)}><dt>{words(day)}</dt><dd>{words(hours)}</dd></div>
      })}
    </dl>
  }
  if (node.name === 'Form' && words(node).includes('Subscribe')) {
    return <form key={index} className="newsletter-form" onSubmit={emailRequest} style={style}>
      <input type="email" name="email" aria-label="Your email" placeholder="Your email" autoComplete="email" required />
      <button type="submit">Subscribe <span aria-hidden="true">→</span></button>
    </form>
  }

  if (node.name === 'Form' && words(node).includes('Request a table')) {
    return <BookingForm key={index} style={{ ...style, height: 'auto' }} />
  }

  const childParentWidth = parentWidth === null || node.name === 'Container:transform' ? null : w
  if (/^Heading [123]$/.test(node.name)) heading = { order: 0, hero: words(node) === "Slow coffee, seasonal plates." }
  const children = node.children?.map((child,i) => layer(child,i,base,heroHeight && h === heroHeight ? heroHeight : undefined, textGroup || /^(Heading |Paragraph$|Text$)/.test(node.name), childParentWidth, heading, link || (node.name === 'Link' && !node.href)))
  if (node.name === 'Footer legal bar') return <div key={index} className="footer-legal-bar" style={style}>{children}</div>
  if (node.name === 'Email Input') return <input key={index} type="email" required name="email" aria-label="Your email" placeholder="Your email" style={{...style, fontSize:unit(15),paddingInline:unit(14)}} />
  if (node.name === 'Form') return <form key={index} onSubmit={emailRequest} style={style}>{children}</form>
  if (node.name === 'Button') return <button key={index} type="submit" style={style}>{children}</button>
  const href = node.name === 'Link' ? node.href ?? destination(words(node)) : undefined
  if (node.href === '/menu') {
    return <a key={index} className="featured-menu-card" href={node.href} style={style}
      onPointerOver={positionFeaturedCursor} onPointerMove={positionFeaturedCursor}>
      {children}
      <span className="featured-menu-cursor" aria-hidden="true">View <span>↗</span></span>
    </a>
  }
  if (href === instagramUrl) {
    return <a key={index} className="instagram-follow" href={href} style={{ ...style, fontSize: metric(14), paddingInline: metric(20) }}>
      <SplitText effect="roll">{words(node)}</SplitText>
    </a>
  }
  if (href) return <a key={index} href={href} style={style}>{children}</a>
  const Heading = node.name.match(/^Heading ([1-6])$/) ? ('h' + node.name.slice(-1)) as 'h1' : undefined
  if (Heading) return <Heading key={index} style={style} aria-label={words(node)}>{children}</Heading>
  return <div key={index} className={node.name === 'Container:transform' ? 'design-transform' : undefined} style={style}>{children}</div>
}

function isSectionOutline(node: DesignNode, parent: DesignNode) {
  return node.name === 'Text' && !node.text && !node.children?.length && !node.asset &&
    node.box[0] === 0 && node.box[1] === 0 && node.box[2] === parent.box[2] &&
    Math.abs(node.box[3] - parent.box[3]) < 0.05 && node.style?.boxShadow?.startsWith('inset 0 0 0 ')
}

function sectionLayers(section: DesignNode) {
  const frame = section.children?.[0]
  if (!frame?.children?.some(child => isSectionOutline(child, frame))) return section.children
  return section.children?.filter(child => !isSectionOutline(child, section))
}

function desktopHomepageLayers(section: DesignNode, sectionId: string) {
  const [frame, ...otherLayers] = section.children ?? []
  if (!frame || frame.box[2] !== 1416) return section.children

  const frameChildren = frame.children?.filter(child => !isSectionOutline(child, frame)).map(child => {
    if (child.box[2] !== frame.box[2]) return child
    const edge = sectionId === 'contact' && child.box[1] === 0 ? '-0.667px' : '0.667px'
    return {
      ...child,
      children: child.children?.map(layer => isSectionOutline(layer, child)
        ? { ...layer, style: { ...layer.style, boxShadow: `inset 0 ${edge} var(--homepage-divider)` } }
        : layer),
    }
  })
  return [{ ...frame, children: frameChildren }, ...otherLayers.filter(child => !isSectionOutline(child, section))]
}

function homepageLayers(section: DesignNode, sectionId: string, small: boolean) {
  const layers = small ? sectionLayers(section) : desktopHomepageLayers(section, sectionId)
  if (sectionId !== 'favourites' || !layers?.length) return layers

  const [frame, ...remaining] = layers
  const [heading, cards, ...frameLayers] = frame.children!
  return [{
    ...frame,
    children: [heading, {
      ...cards,
      children: cards.children?.map(card => card.name === 'Link' ? { ...card, href: '/menu' } : card),
    }, ...frameLayers],
  }, ...remaining]
}

export function DesignSection({desktop,mobile,label,id}: {desktop:DesignNode; mobile:DesignNode; label:string; id?:string}) {
  const small = useSyncExternalStore(subscribe, () => matchMedia(mq).matches, () => false)
  const base = small ? 390 : 1440
  const node = small ? mobile : desktop
  return <section id={id} aria-label={label} style={{...node.style, height:small ? node.box[3]*100/base+'cqw' : 'min('+node.box[3]+'px, '+node.box[3]*100/base+'cqw)'}}>
    {sectionLayers(node)?.map((child,index) => layer(child,index,base))}
  </section>
}

function HomeReviews({ node, base }: { node: DesignNode; base: number }) {
  const frame = node.children![0]
  const [heading, row] = frame.children!
  const headingHeight = `${heading.box[3] * 100 / base}cqw`

  return <>
    {layer({ ...frame, children: [heading] }, 0, base)}
    <div className="review-cards" style={{ marginTop: base === 1440 ? `min(${heading.box[3]}px, ${headingHeight})` : headingHeight }}>
      {row.children?.filter(card => card.children?.length === 3).map(card => {
        const [, quote, attribution] = card.children!
        const [name, source] = attribution.children!
        return <figure className="review-card" key={words(name)}>
          <div className="review-stars" role="img" aria-label="5 out of 5 stars">☆☆☆☆☆</div>
          <blockquote><SplitText effect="quote">{words(quote)}</SplitText></blockquote>
          <figcaption><strong>{words(name)}</strong><span>{words(source)}</span></figcaption>
        </figure>
      })}
    </div>
  </>
}

function ReserveBanner() {
  return <section id="reserve" aria-labelledby="reserve-title">
    <div className="reserve-banner">
      <p>Open every day from early morning</p>
      <h2 id="reserve-title"><SplitText>Save me a seat by the</SplitText> <span><SplitText offset={6}>window.</SplitText></span></h2>
      <div className="reserve-actions">
        <a className="reserve-book" href={destination('Book a table')}><SplitText effect="roll">Book a table</SplitText> <span aria-hidden="true">→</span></a>
        <a className="reserve-call" href={destination('Call us')}><SplitText effect="roll">Call us</SplitText></a>
      </div>
    </div>
  </section>
}

const story = [
  'We roast on Mondays, bake before sunrise,',
  'and keep the menu short so everything on',
  'it is good.',
].join('\n')

export default function Cafe({desktop,mobile}: {desktop:DesignNode[]; mobile:DesignNode[]}) {
  const small = useSyncExternalStore(subscribe, () => matchMedia(mq).matches, () => false)
  const base = small ? 390 : 1440
  return <><Navigation /><main className="cafe cafe-home">{(small ? mobile : desktop).map((node,i) => sections[i] === 'events' || sections[i] === 'journal' ? null : sections[i] === 'reserve' ? <ReserveBanner key="reserve" /> :
    <section key={sections[i]} id={sections[i]} aria-label={labels[i]} style={{...node.style, height:i === 0 ? '100svh' : sections[i] === 'reviews' || sections[i] === 'menu' ? undefined : small ? node.box[3]*100/base+'cqw' : 'min('+node.box[3]+'px, '+node.box[3]*100/base+'cqw)'}}>
      {sections[i] === 'story' ? (
        <p className="story-statement"><SplitText mode="words" effect="scroll">{story}</SplitText></p>
      ) : i === 4 ? <HomeMenu node={node} base={base}/> : sections[i] === 'reviews' ? <HomeReviews node={node} base={base} /> : homepageLayers(node, sections[i], small)?.map((child,j)=>layer(child,j,base,i===0?node.box[3]:undefined))}
    </section>
  )}</main></>
}
