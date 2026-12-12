import SplitText from '../SplitText'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { DesignSection, type DesignNode } from '../Cafe'
import Navigation from '../Navigation'
import MenuItems from './MenuItems'
import './menu.css'

export const metadata = { title: 'Menu — Breva Café & Kitchen' }

function footer(view: 'desktop' | 'mobile'): DesignNode {
  return JSON.parse(readFileSync(path.join(process.cwd(),'app','design',view,'13.json'),'utf8'))
}

export default function MenuPage() {
  return <><Navigation /><main className="menu-page">
    <div className="menu-frame">
      <section className="menu-intro">
        <p className="menu-label"><SplitText effect="track">(Menu)</SplitText> — Moda, Kadıköy</p>
        <h1><SplitText effect="title">Everything we make,</SplitText><br /><span><SplitText effect="title" offset={3}>most of it this morning.</SplitText></span></h1>
        <p>Short on purpose and written around the market. Breakfast until 1:00 PM on weekdays and 4:00 PM at the weekend, lunch from noon, the bakery until it sells out.</p>
      </section>
      <MenuItems />
      <section className="dietary-note">
        <div><h2><SplitText>Allergies and dietary needs</SplitText></h2><p>V vegetarian · GF gluten-free. Every dish can be made without nuts on request. Tell us about allergies when you order and the kitchen will walk you through the menu.</p></div>
        <a href="/visit"><SplitText effect="roll">Book a table</SplitText> <span aria-hidden="true">→</span></a>
      </section>
    </div>
    <div className="cafe"><DesignSection label="Newsletter and contact" desktop={footer('desktop')} mobile={footer('mobile')} /></div>
  </main></>
}
