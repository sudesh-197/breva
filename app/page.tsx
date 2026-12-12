import { readFileSync } from 'node:fs'
import path from 'node:path'
import Cafe, { type DesignNode } from './Cafe'

function sections(view: 'desktop' | 'mobile'): DesignNode[] {
  return Array.from({ length: 14 }, (_, index) => JSON.parse(readFileSync(
    path.join(process.cwd(), 'app', 'design', view, index + '.json'), 'utf8'
  )))
}

export default function Page() {
  return <Cafe desktop={sections('desktop')} mobile={sections('mobile')} />
}
