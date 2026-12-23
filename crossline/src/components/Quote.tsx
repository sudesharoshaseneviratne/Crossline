import { useEffect, useState, type ReactNode } from 'react'
import {
  CONTACT,
  QUOTE_AUDIENCES,
  QUOTE_DESTINATIONS,
  QUOTE_PRODUCTS,
  QUOTE_SHIPPING,
  QUOTE_VOLUMES,
  type Audience,
} from '../data'
import { button, containerWide, sectionY } from '../styles'
import { Icon, type IconName } from './Icon'
import { Eyebrow, SectionLead, SectionTitle } from './ui'
import { WhatsAppLogo } from './WhatsAppButton'

type Choice = { label: string; detail: string }

// Links such as /#order-home or /#order-shop jump to the quote section with "who is it for" already chosen.
const AUDIENCE_HASH: Record<string, Audience> = { '#order-home': 'home', '#order-shop': 'shop' }
const audienceFromHash = () => (typeof window === 'undefined' ? undefined : AUDIENCE_HASH[window.location.hash])

function buildMessage(
  audience: Audience | undefined,
  products: string[],
  destination?: string,
  volume?: Choice,
  shipping?: Choice,
  note = '',
) {
  const line = (label: string, value?: string) => `• ${label}: ${value || 'Not sure yet'}`
  const forWhom = QUOTE_AUDIENCES.find((a) => a.id === audience)
  return [
    audience === 'shop' ? "Hi Crossline, I'd like a quote for my shop." : "Hi Crossline, I'd like to place an order.",
    '',
    line('Ordering for', forWhom && `${forWhom.label} (${forWhom.detail.toLowerCase()})`),
    line('Products', products.join(', ')),
    line('Destination', destination),
    line('Order size', volume && `${volume.label} (${volume.detail})`),
    line('Shipping', shipping && `${shipping.label} (${shipping.detail.toLowerCase()})`),
    ...(note.trim() ? ['', note.trim()] : []),
  ].join('\n')
}

function ContactCard({ icon, tone, children }: { icon: IconName; tone: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-lg bg-soft px-4 pt-5 pb-[22px]">
      <span className={`grid size-9 flex-none place-items-center rounded-lg ${tone}`}>
        <Icon name={icon} size={18} />
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  )
}

const cardTitle = 'text-[1.3rem] leading-[1.3] font-semibold text-ink'
const cardLink = 'block text-[0.85rem] font-bold tracking-[0.04em] break-words text-maroon hover:underline'
const cardText = 'mt-1 text-[0.82rem] leading-[1.6]'

// A tappable option. The real checkbox or radio stays in the page (visually hidden) for keyboards and screen readers.
function Option({
  type,
  name,
  checked,
  onChange,
  children,
  wide = false,
}: {
  type: 'checkbox' | 'radio'
  name: string
  checked: boolean
  onChange: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <label
      className={`relative flex cursor-pointer items-center gap-2 border text-[0.85rem] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brown ${
        wide ? 'rounded-xl px-4 py-3' : 'rounded-full px-3.5 py-2'
      } ${checked ? 'border-maroon bg-maroon text-white' : 'border-line bg-white text-ink hover:border-maroon'}`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {checked && <Icon name="check" size={14} className="flex-none" />}
      {children}
    </label>
  )
}

function Step({ n, title, hint, done, children }: { n: number; title: string; hint: string; done: boolean; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex w-full items-center gap-2.5">
        <span
          className={`grid size-6 flex-none place-items-center rounded-full text-[0.75rem] font-semibold ${
            done ? 'bg-maroon text-white' : 'bg-soft text-muted'
          }`}
        >
          {done ? <Icon name="check" size={13} /> : n}
        </span>
        <span className="text-[0.95rem] font-semibold text-ink">{title}</span>
        <span className="text-[0.75rem] text-muted">{hint}</span>
      </legend>
      {children}
    </fieldset>
  )
}

export function Quote() {
  const [audience, setAudience] = useState<Audience | undefined>(audienceFromHash)
  const [products, setProducts] = useState<string[]>([])
  const [destination, setDestination] = useState<string>()
  const [volume, setVolume] = useState<Choice>()
  const [shipping, setShipping] = useState<Choice>()
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)

  // Jump here, with the audience picked, when a "Order for my home / shop" link is followed.
  useEffect(() => {
    const onHash = () => {
      const picked = audienceFromHash()
      if (!picked) return
      setAudience(picked)
      setVolume(undefined)
      document.getElementById('contact')?.scrollIntoView()
    }
    if (audienceFromHash()) document.getElementById('contact')?.scrollIntoView()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const chooseAudience = (a: Audience) => {
    setAudience(a)
    if (a !== audience) setVolume(undefined) // order sizes differ for homes and shops
  }

  const toggleProduct = (p: string) => setProducts((l) => (l.includes(p) ? l.filter((x) => x !== p) : [...l, p]))
  const answered = [audience, products.length > 0, destination, volume, shipping].filter(Boolean).length

  const message = buildMessage(audience, products, destination, volume, shipping, note)
  const subject = audience === 'shop' ? 'Shop order enquiry - Crossline Ceylon' : 'Order enquiry - Crossline Ceylon'
  const whatsappHref = `https://wa.me/${CONTACT.whatsappChatNumber}?text=${encodeURIComponent(message)}`
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className={sectionY} id="contact">
      <div
        className={`${containerWide} grid items-start gap-6 lg:grid-cols-[minmax(0,500px)_minmax(0,820px)] lg:justify-between`}
      >
        <div>
          <Eyebrow>Order or Get a Quote</Eyebrow>
          <SectionTitle xl>
            Tell us what
            {' '}<br />
            you need
          </SectionTitle>
          <SectionLead large>
            Ordering for your family or for your shop, just tap a few options and send them to us on WhatsApp. There's
            no form to fill in. We reply with prices and shipping options, usually within one working day (Sri Lanka
            time, GMT+5:30).
          </SectionLead>

          <ul className="mt-7 grid gap-4">
            <ContactCard icon="message" tone="bg-[#fbe3b5] text-brown">
              <h3 className={cardTitle}>WhatsApp / Direct Call</h3>
              <a href={CONTACT.whatsappHref} className={cardLink}>
                {CONTACT.phone}
              </a>
              <p className={cardText}>Quick answers for families and shop owners</p>
            </ContactCard>
            <ContactCard icon="mail" tone="bg-[#f1d9de] text-maroon">
              <h3 className={cardTitle}>Commercial Desk</h3>
              <a href={`mailto:${CONTACT.email}`} className={cardLink}>
                {CONTACT.email}
              </a>
              <p className={cardText}>Orders, price lists and invoices</p>
            </ContactCard>
            <ContactCard icon="mapPin" tone="bg-[#e9e7eb] text-[#3d3d3d]">
              <h3 className={cardTitle}>Colombo Headquarters</h3>
              <p className={cardText}>
                {CONTACT.address[0]}, {CONTACT.address[1]},
                {' '}<br />
                {CONTACT.address[2]}
              </p>
            </ContactCard>
          </ul>
        </div>

        <div className="grid gap-7 rounded-[18px] bg-white px-4 py-6 shadow-[0_10px_30px_-12px_rgb(30_20_30/0.18)] sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[1.15rem] font-semibold text-ink">Order in 5 taps</h3>
            <span className="text-[0.78rem] text-muted tabular-nums" aria-live="polite">
              {answered} of 5 answered
            </span>
          </div>

          <Step n={1} title="Who is this order for?" hint="Pick one" done={Boolean(audience)}>
            <div className="grid grid-cols-2 gap-2">
              {QUOTE_AUDIENCES.map((a) => (
                <Option key={a.id} type="radio" name="audience" wide checked={audience === a.id} onChange={() => chooseAudience(a.id)}>
                  <Icon name={a.id === 'home' ? 'home' : 'basket'} size={20} className="flex-none" />
                  <span className="grid">
                    <span className="font-semibold">{a.label}</span>
                    <span className="text-[0.75rem] opacity-80">{a.detail}</span>
                  </span>
                </Option>
              ))}
            </div>
          </Step>

          <Step n={2} title="What do you need?" hint="Pick any" done={products.length > 0}>
            <div className="flex flex-wrap gap-2">
              {QUOTE_PRODUCTS.map((p) => (
                <Option key={p} type="checkbox" name="products" checked={products.includes(p)} onChange={() => toggleProduct(p)}>
                  {p}
                </Option>
              ))}
            </div>
          </Step>

          <Step n={3} title="Where should we ship?" hint="Pick one" done={Boolean(destination)}>
            <div className="flex flex-wrap gap-2">
              {QUOTE_DESTINATIONS.map((d) => (
                <Option key={d} type="radio" name="destination" checked={destination === d} onChange={() => setDestination(d)}>
                  {d}
                </Option>
              ))}
            </div>
          </Step>

          <Step n={4} title="How much per order?" hint="Pick one" done={Boolean(volume)}>
            {!audience && <p className="mb-2 text-[0.8rem] text-muted">Pick who the order is for first, then choose a size.</p>}
            <div className={`grid grid-cols-2 gap-2 ${audience === 'home' ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
              {(audience ? QUOTE_VOLUMES[audience] : []).map((v) => (
                <Option key={v.label} type="radio" name="volume" wide checked={volume === v} onChange={() => setVolume(v)}>
                  <span className="grid">
                    <span className="font-semibold">{v.label}</span>
                    <span className="text-[0.75rem] opacity-80">{v.detail}</span>
                  </span>
                </Option>
              ))}
            </div>
          </Step>

          <Step n={5} title="How should we ship?" hint="Pick one" done={Boolean(shipping)}>
            <div className="grid grid-cols-3 gap-2">
              {QUOTE_SHIPPING.map((s) => (
                <Option key={s.label} type="radio" name="shipping" wide checked={shipping === s} onChange={() => setShipping(s)}>
                  <span className="grid">
                    <span className="font-semibold">{s.label}</span>
                    <span className="text-[0.75rem] opacity-80">{s.detail}</span>
                  </span>
                </Option>
              ))}
            </div>
          </Step>

          <details className="group rounded-xl border border-line px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[0.85rem] font-medium text-ink [&::-webkit-details-marker]:hidden">
              Add a note (optional)
              <Icon name="chevronDown" size={16} className="text-muted transition-transform group-open:rotate-180" />
            </summary>
            <textarea
              className="mt-3 w-full resize-y rounded-lg border border-line bg-soft px-3 py-2.5 text-[0.88rem] text-ink placeholder:text-muted focus:border-brown focus:bg-white focus:outline-none"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. 2 packs of Munchee Lemon Puff, 5 kg red raw rice and Wijaya curry powder."
              aria-label="Note"
            />
          </details>

          <div className="grid gap-3 border-t border-line pt-6">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-4 text-[0.85rem] font-semibold tracking-[0.06em] text-white uppercase shadow-[0_8px_18px_-8px_rgb(37_211_102/0.7)] transition hover:-translate-y-px hover:bg-[#20bd5a]"
            >
              <WhatsAppLogo className="size-5" /> Send on WhatsApp
            </a>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[0.82rem]">
              <a href={mailHref} className={`${button('light')} py-2.5`}>
                <Icon name="mail" /> Send by email
              </a>
              <button type="button" onClick={copy} className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-maroon hover:underline">
                <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : 'Copy message'}
              </button>
            </div>
            <p className="text-center text-[0.75rem] text-muted">
              Opens WhatsApp or your email app with your choices already typed. Nothing is sent until you press send.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
