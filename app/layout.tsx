import type { ReactNode } from 'react'
import HoursBadge from './HoursBadge'
import BookingModal from './BookingModal'
import Motion from './Motion'
import '@fontsource-variable/inter'
import './style.css'
import './cafe.css'
import './motion.css'

export const metadata = { title: 'Breva | Café & Kitchen' }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>
    {children}
    <footer className="site-credit">
      All rights reserved. Designed and developed by <a href="https://www.sozoq.in">SOZOQ</a>.
    </footer>
    <HoursBadge />
    <BookingModal />
    <Motion />
  </body></html>
}
