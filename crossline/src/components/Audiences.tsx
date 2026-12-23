import { button, container } from '../styles'
import { Icon, type IconName } from './Icon'
import { Eyebrow, SectionLead, SectionTitle } from './ui'

// The two kinds of customer the site serves. Each button opens the quote section with "who is it for" chosen.
const AUDIENCES: {
  icon: IconName
  tag: string
  title: string
  text: string
  points: string[]
  cta: string
  href: string
  tone: string
}[] = [
  {
    icon: 'home',
    tag: 'For families abroad',
    title: 'Order for your home',
    text: 'Living in London, Melbourne, Dubai or Toronto and missing home? Order the rice, spices, tea and biscuits you grew up with, packed in Colombo and shipped to your door.',
    points: ['Mix any products in one order', 'The Sri Lankan brands you already know', 'Sea or air, whichever suits you'],
    cta: 'Order for my home',
    href: '#order-home',
    tone: 'bg-[#fbe3b5] text-brown',
  },
  {
    icon: 'basket',
    tag: 'For shops & distributors',
    title: 'Stock your shop',
    text: 'Selling Sri Lankan groceries overseas? Stock your shelves direct from Sri Lanka, with leading Sri Lankan brands and our own Crossline range in one consolidated shipment.',
    points: ['Trial orders up to full containers', 'Export documents and freight handled', 'Private label packing available'],
    cta: 'Order for my shop',
    href: '#order-shop',
    tone: 'bg-[#f1d9de] text-maroon',
  },
]

export function Audiences() {
  return (
    <section className="pt-16 pb-4 sm:pt-[88px]" id="order">
      <div className={container}>
        <Eyebrow>Who We Ship To</Eyebrow>
        <SectionTitle>
          Order for your home
          {' '}<br />
          or for your shop
        </SectionTitle>
        <SectionLead>
          We export Sri Lankan groceries to Sri Lankans living abroad and to the shops that serve them. Order as little
          or as much as you need. We pack it in Colombo and ship it overseas.
        </SectionLead>

        <ul className="mt-10 grid gap-5 md:grid-cols-2 md:gap-6">
          {AUDIENCES.map((a) => (
            <li
              key={a.href}
              className="flex flex-col rounded-[20px] border border-line bg-white p-6 shadow-[0_20px_40px_-28px_rgb(40_20_30/0.45)] sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className={`grid size-12 flex-none place-items-center rounded-xl ${a.tone}`}>
                  <Icon name={a.icon} size={22} />
                </span>
                <p className="text-[0.72rem] font-semibold tracking-[0.14em] text-brown uppercase">{a.tag}</p>
              </div>
              <h3 className="mt-5 text-[1.5rem] leading-[1.25] font-semibold text-ink">{a.title}</h3>
              <p className="mt-2 text-[0.92rem] leading-[1.65]">{a.text}</p>
              <ul className="mt-5 grid gap-2 text-[0.88rem] text-ink">
                {a.points.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <span className="grid size-5 flex-none place-items-center rounded-full bg-maroon text-white">
                      <Icon name="check" size={12} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <a href={a.href} className={`${button('brown', 'lg')} mt-7 self-start max-sm:w-full`}>
                {a.cta} <Icon name="arrowRight" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
