'use client'

import SplitText from '../SplitText'
import { useState } from 'react'
import groups from './dishes.json'

const filters = [
  { label: 'All', tag: '' },
  { label: 'Vegetarian', tag: 'V' },
  { label: 'Gluten-free', tag: 'GF' }
]

export default function MenuItems() {
  const [filter,setFilter] = useState('')
  return <>
    <div className="menu-filters">
      <div><p className="menu-label"><SplitText effect="track">Dietary</SplitText></p><p>Show only what you can eat.</p></div>
      <div className="menu-options" role="group" aria-label="Dietary filter">
        {filters.map(({label,tag}) => <button key={label} type="button" aria-pressed={filter === tag} onClick={() => setFilter(tag)}>{label}</button>)}
      </div>
    </div>
    {groups.map((group,index) => {
      const items = group.items.filter(item => !filter || item.tags.includes(filter))
      if (!items.length) return null
      const photo = '/menu/' + group.name.toLowerCase()
      return <section className="menu-category" key={group.name} aria-label={group.name}>
        <div className="menu-photo">
          <picture><source media="(max-width: 767px)" srcSet={photo+'-mobile.jpg'} /><img src={photo+'-desktop.jpg'} alt="" /></picture>
          <div className="photo-caption"><span className="menu-label"><SplitText effect="track">{`(0${index+1})`}</SplitText></span><h2><SplitText>{`${group.name}.`}</SplitText></h2><p>{group.description}</p></div>
        </div>
        <ul className="menu-list">{items.map(item => <li key={item.name}>
          <div className="dish-title"><span>{item.name}</span>{item.tags.length > 0 && <small>{item.tags.join(' · ')}</small>}<i aria-hidden="true"/><span><SplitText effect="count">{item.price}</SplitText></span></div>
          <p>{item.description}</p>
        </li>)}</ul>
      </section>
    })}
  </>
}
