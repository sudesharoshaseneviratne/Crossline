import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { WhatsAppButton } from './components/WhatsAppButton'
import './index.css'

// Renders a page into #root, plus the parts every page shares. Every HTML entry point calls this.
export function mount(page: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {page}
      <WhatsAppButton />
    </StrictMode>,
  )
}
