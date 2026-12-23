import { Fragment, useEffect, useState } from 'react'
import { APP_BAR_LINKS, NAV_LINKS, TOPBAR_ITEMS, type Page } from '../data'
import { button, container } from '../styles'
import { Icon } from './Icon'

// On the home page, returns the id of the section in view ('top' for the hero).
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('top')

  useEffect(() => {
    if (!enabled) return
    const sections = document.querySelectorAll<HTMLElement>('main section[id]')
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [enabled])

  return active
}

export function Header({ page = 'home' }: { page?: Page }) {
  const section = useActiveSection(page === 'home')
  const active = page === 'home' ? section : page
  const current = page === 'home' ? 'true' : 'page'

  // On the home page, every section except the quote form counts as "Home" in the app bar.
  const appBarActive = page !== 'home' ? page : section === 'contact' ? 'contact' : 'top'

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-[0_1px_0_rgb(0_0_0/0.04)]">
        {/* On phones the items scroll past in a loop (two copies side by side); wider screens show them once, centred.
            With reduced motion the bar stays still and can be swiped instead. */}
        <div className="group overflow-x-auto bg-crimson text-[#fde6c4] [scrollbar-width:none] motion-safe:overflow-hidden [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max group-active:[animation-play-state:paused] motion-safe:animate-ticker md:w-auto md:animate-none! md:justify-center">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1 || undefined}
                className={`flex flex-none items-center gap-[18px] py-[5px] pl-[18px] text-[0.7rem] font-semibold tracking-[0.12em] whitespace-nowrap uppercase ${
                  copy === 1 ? 'motion-reduce:hidden md:hidden' : 'motion-reduce:px-4 md:px-4'
                }`}
              >
                {TOPBAR_ITEMS.map((item, i) => (
                  <Fragment key={item.label}>
                    {i > 0 && <span className="size-1 flex-none rounded-full bg-[#e0807a]" aria-hidden="true" />}
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name={item.icon} size={13} />
                      {item.label}
                    </span>
                  </Fragment>
                ))}
                {/* Joins the end of one copy to the start of the next. */}
                <span className="size-1 flex-none rounded-full bg-[#e0807a] motion-reduce:hidden md:hidden" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>

        <nav
          aria-label="Main"
          className={`${container} relative flex min-h-[68px] items-center gap-5 md:min-h-[100px] lg:gap-8`}
        >
          <a href="/#top" className="flex items-center gap-3" aria-label="Crossline Ceylon Exporter home">
            <img src="/images/logo.png" alt="" width={58} height={60} className="h-auto w-[46px] sm:w-[58px]" />
            <span>
              <strong className="block font-serif text-[1.3rem] leading-[1.1] font-bold text-maroon">CROSSLINE</strong>
              <small className="mt-1.5 block text-[0.62rem] font-bold tracking-[0.12em] text-[#6b4a0e]">
                CEYLON EXPORTER
              </small>
            </span>
          </a>

          <ul className="mx-auto hidden md:flex md:flex-row md:gap-6 lg:gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={active === link.id ? current : undefined}
                  className={`relative block py-1.5 text-[0.95rem] transition-colors hover:text-maroon ${
                    active === link.id
                      ? 'font-semibold text-maroon after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-maroon'
                      : 'text-[#4b4048]'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden lg:block">
            <a href="/#contact" className={`${button('yellow')} py-[15px]`}>
              <Icon name="message" /> Order or Get a Quote
            </a>
          </div>
        </nav>
      </header>

      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgb(40_20_30/0.35)] backdrop-blur md:hidden"
      >
        <ul className="grid h-16 grid-cols-4">
          {APP_BAR_LINKS.map((link) => {
            const on = appBarActive === link.id
            return (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={on ? current : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold tracking-[0.02em] transition-colors ${
                    on ? 'text-maroon' : 'text-muted hover:text-maroon'
                  }`}
                >
                  <span
                    className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${on ? 'bg-gold/25' : ''}`}
                  >
                    <Icon name={link.icon} size={20} />
                  </span>
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
