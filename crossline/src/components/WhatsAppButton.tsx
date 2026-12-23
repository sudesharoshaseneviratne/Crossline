import { useEffect, useState } from 'react'
import { CONTACT } from '../data'

const whatsappLink = `https://wa.me/${CONTACT.whatsappChatNumber}?text=${encodeURIComponent(CONTACT.whatsappChatMessage)}`

// Floating chat button shown on every page. On phones it sits above the bottom app bar.
export function WhatsAppButton() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Delay appearance for a smooth entrance
    const timer = setTimeout(() => setIsVisible(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`group fixed text-white right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-50 flex size-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-green-500/30 transition-all duration-300 hover:scale-110 hover:bg-[#20bd5a] hover:shadow-xl hover:shadow-green-500/40 md:right-6 md:bottom-6 ${
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-16 opacity-0'
      }`}
    >
      {/* Pulse ring */}
      <span className="absolute size-full rounded-full bg-[#25D366] opacity-20 motion-safe:animate-ping" />

      {/* WhatsApp icon */}
      <WhatsAppLogo className="relative z-10 size-7" />

      {/* Tooltip */}
      <span className="pointer-events-none absolute right-16 rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
        Chat with us
        <span className="absolute top-1/2 -right-1 size-2 -translate-y-1/2 rotate-45 bg-gray-900" />
      </span>
    </a>
  )
}

export function WhatsAppLogo({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.004 0h-.008C7.174 0 .004 7.17.004 16c0 3.5 1.128 6.744 3.046 9.378L1.06 31.292l6.156-1.96A15.896 15.896 0 0016.004 32C24.834 32 32 24.83 32 16S24.834 0 16.004 0zm9.342 22.616c-.39 1.1-1.932 2.012-3.178 2.278-.854.18-1.968.324-5.722-1.23-4.804-1.988-7.892-6.856-8.132-7.174-.23-.318-1.938-2.58-1.938-4.92s1.226-3.488 1.662-3.966c.436-.478.952-.598 1.27-.598.316 0 .632.004.908.016.292.014.684-.11 1.07.816.39.94 1.328 3.238 1.444 3.472.118.234.196.508.04.816-.156.316-.234.51-.47.786-.234.276-.492.618-.702.828-.234.234-.478.488-.206.958.276.47 1.226 2.022 2.632 3.276 1.812 1.614 3.34 2.114 3.814 2.35.47.234.748.196 1.024-.12.276-.316 1.186-1.382 1.502-1.858.316-.478.632-.398 1.07-.238.436.158 2.77 1.306 3.244 1.544.478.234.796.356.914.55.118.196.118 1.13-.272 2.218z" />
    </svg>
  )
}
