import Navigation from '../Navigation'
import SplitText from '../SplitText'
import { DesignSection, type DesignNode } from '../Cafe'
import desktopFooter from '../design/desktop/13.json'
import mobileFooter from '../design/mobile/13.json'
import './coffee.css'

export const metadata = { title: 'Coffee | Breva Café & Kitchen' }

const beans = [
  ['Ethiopia Guji', '₹1,759', 'Jasmine, peach, black tea', 'Guji, Oromia · Washed'],
  ['Colombia Huila', '₹1,666', 'Red apple, panela, cocoa', 'Pitalito, Huila · Washed'],
  ['Kenya Nyeri AA', '₹2,037', 'Blackcurrant, grapefruit, cane sugar', 'Nyeri County · Washed'],
  ['Brazil Cerrado', '₹1,481', 'Hazelnut, milk chocolate, caramel', 'Cerrado Mineiro · Natural'],
  ['Guatemala Huehue', '₹1,666', 'Orange, toffee, almond', 'Huehuetenango · Washed'],
  ['Breva House Blend', '₹1,389', 'Dark chocolate, cherry, brown sugar', 'Brazil & Colombia · Natural / Washed'],
]

const process = [
  ['Green', 'We buy directly or through two importers we trust, and taste every lot before it arrives.', 4],
  ['Roast', 'Small batches on a 15 kg roaster every Monday morning, each profile written for one coffee.', 1],
  ['Rest', 'Three to five days in the bag before it reaches the grinder, so the flavour settles.', 0],
] as const

function CoffeePhoto({ index, featured = false }: { index: number; featured?: boolean }) {
  const name = 'imgImage' + (index || '')
  return <picture>
    {(featured || index === 4) && <source media="(max-width: 767px)" srcSet={featured ? '/coffee/imgImage.png' : '/coffee/imgImage4-mobile.png'} />}
    <img src={'/coffee/' + name + '.png'} alt="" />
  </picture>
}

export default function CoffeePage() {
  return <>
    <Navigation />
    <main className="cafe coffee-page">
      <section className="coffee-intro">
        <p className="coffee-kicker"><SplitText effect="track">(Coffee)</SplitText> — Roasted on Mondays</p>
        <h1><SplitText effect="title">Twelve origins a year,</SplitText><br /><span><SplitText effect="title" offset={4}>four on the bar at a time.</SplitText></span></h1>
        <p>We buy green coffee from a handful of farms we know by name, roast it downstairs every Monday and brew it the same week. Beans are for sale at the bar.</p>
      </section>
      <section className="coffee-feature">
        <CoffeePhoto index={6} featured />
        <div>
          <p className="coffee-kicker"><SplitText effect="track">This week on the bar</SplitText></p>
          <h2><SplitText>Ethiopia Guji</SplitText></h2>
          <p>Guji, Oromia</p>
          <h3>Jasmine, peach, black tea</h3>
          <dl>{[['Process', 'Washed'], ['Altitude', '2,100 m'], ['Roast', 'Light'], ['Bag', '₹1,759 · 250 g']].map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{label === "Bag" || label === "Altitude" ? <><SplitText effect="count">{value.split(' ')[0]}</SplitText>{value.slice(value.indexOf(' '))}</> : value}</dd></div>)}</dl>
        </div>
      </section>
      <section className="coffee-shelf">
        <div className="coffee-section-heading">
          <p className="coffee-kicker"><SplitText effect="track">(02)</SplitText></p>
          <h2><SplitText>The shelf.</SplitText><br /><span><SplitText offset={2}>Beans you can take home.</SplitText></span></h2>
          <p>Every coffee we roast, in 250 g bags. Ask us to grind it for your brewer.</p>
        </div>
        <div className="coffee-grid">{beans.map(([name, price, notes, origin], index) =>
          <article key={name}>
            <CoffeePhoto index={index} />
            <div className="coffee-product-title"><h3>{name}</h3><span><SplitText effect="count">{price}</SplitText> · 250 g</span></div>
            <p>{notes}</p><small>{origin}</small>
          </article>)}</div>
      </section>
      <section className="coffee-process">
        <div className="coffee-section-heading">
          <p className="coffee-kicker"><SplitText effect="track">(03)</SplitText></p>
          <h2><SplitText>From green to cup.</SplitText><br /><span><SplitText offset={4}>Seven days, start to finish.</SplitText></span></h2>
        </div>
        <div className="coffee-grid">{process.map(([name, description, photo], index) =>
          <article key={name}>
            <CoffeePhoto index={photo} />
            <h3><small>0{index + 1}</small> {name}</h3>
            <p>{description}</p>
          </article>)}</div>
      </section>
      <DesignSection label="Newsletter and contact" desktop={desktopFooter as DesignNode} mobile={mobileFooter as DesignNode} />
    </main>
  </>
}
