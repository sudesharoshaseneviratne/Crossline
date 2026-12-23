import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { getBrand, type CatalogItem, type Page } from '../data'
import { button, container } from '../styles'
import { Footer } from './Footer'
import { Header } from './Header'
import { Icon } from './Icon'
import { ProductFilters, type FilterOption } from './ProductFilters'
import { BrandLogo, Eyebrow, SectionLead } from './ui'

type Props = {
  page: Exclude<Page, 'home'>
  eyebrow: string
  title: ReactNode
  lead: ReactNode
  items: CatalogItem[]
  /** Small label shown on every product image, e.g. "Organic". */
  badge?: string
  heroClassName?: string
  /** Short points shown under the lead, e.g. what "organic" means for this range. */
  highlights?: string[]
}

// Gap under the sticky header, and above the bottom of the screen.
const STICKY_TOP = 140
const STICKY_GAP = 16

/**
 * Where the filter column sticks. If it fits on screen it sits under the header; if it is taller
 * (for example with every brand shown) it scrolls with the page until its bottom is in view and
 * sticks there, so it never needs a scrollbar of its own.
 */
function useStickyTop(ref: RefObject<HTMLElement | null>) {
  const [top, setTop] = useState(STICKY_TOP)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setTop(Math.min(STICKY_TOP, window.innerHeight - el.offsetHeight - STICKY_GAP))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [ref])
  return top
}

const SORTS = {
  featured: 'Featured',
  'name-asc': 'Name: A to Z',
  'name-desc': 'Name: Z to A',
} as const
type Sort = keyof typeof SORTS

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

const countBy = (items: CatalogItem[], keys: (item: CatalogItem) => string[]) => {
  const counts = new Map<string, number>()
  items.forEach((item) => keys(item).forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1)))
  return counts
}

export function ProductPage({ page, eyebrow, title, lead, items, badge, heroClassName = 'bg-soft', highlights }: Props) {
  const filtersRef = useRef<HTMLElement>(null)
  const filtersTop = useStickyTop(filtersRef)
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [brands, setBrands] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const allCategories = [...new Set(items.map((item) => item.category))]
  const allBrands = [...new Set(items.flatMap((item) => item.brands ?? []))]
    .map(getBrand)
    .sort((a, b) => a.name.localeCompare(b.name))

  const q = query.trim().toLowerCase()
  const matchesQuery = (item: CatalogItem) =>
    !q ||
    [item.name, item.category, item.text ?? '', ...(item.brands ?? []).map((id) => getBrand(id).name)]
      .join(' ')
      .toLowerCase()
      .includes(q)
  const matchesCategory = (item: CatalogItem) => categories.length === 0 || categories.includes(item.category)
  const matchesBrand = (item: CatalogItem) =>
    brands.length === 0 || (item.brands ?? []).some((id) => brands.includes(id))

  // Each group's counts reflect the other active filters, so a count is what you get by ticking it.
  const categoryCounts = countBy(items.filter((i) => matchesQuery(i) && matchesBrand(i)), (i) => [i.category])
  const brandCounts = countBy(items.filter((i) => matchesQuery(i) && matchesCategory(i)), (i) => i.brands ?? [])

  const shown = items.filter((i) => matchesQuery(i) && matchesCategory(i) && matchesBrand(i))
  if (sort !== 'featured') {
    shown.sort((a, b) => (sort === 'name-asc' ? 1 : -1) * a.name.localeCompare(b.name))
  }

  const activeCount = categories.length + brands.length + (q ? 1 : 0)
  const clearAll = () => {
    setQuery('')
    setCategories([])
    setBrands([])
  }

  const categoryOptions: FilterOption[] = allCategories.map((c) => ({
    value: c,
    label: c,
    count: categoryCounts.get(c) ?? 0,
  }))
  const brandOptions: FilterOption[] = allBrands.map((b) => ({
    value: b.id,
    label: b.name,
    count: brandCounts.get(b.id) ?? 0,
  }))

  const activeChips = [
    ...(q ? [{ key: 'q', label: `“${query.trim()}”`, remove: () => setQuery('') }] : []),
    ...categories.map((c) => ({ key: `c-${c}`, label: c, remove: () => setCategories((l) => toggle(l, c)) })),
    ...brands.map((id) => ({
      key: `b-${id}`,
      label: getBrand(id).name,
      remove: () => setBrands((l) => toggle(l, id)),
    })),
  ]

  return (
    <>
      <Header page={page} />
      <main>
        <section className={`${heroClassName} pt-14 pb-12 sm:pt-20 sm:pb-16`}>
          <div className={container}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="text-[length:clamp(2.1rem,1.3rem_+_2.6vw,3rem)] leading-[1.18] font-semibold tracking-[-0.02em] text-ink">
              {title}
            </h1>
            <SectionLead large>{lead}</SectionLead>
            {highlights && (
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {highlights.map((h) => (
                  <li
                    key={h}
                    className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-2 text-[0.8rem] font-medium text-ink"
                  >
                    <span className="text-[#2f6b2a]">
                      <Icon name="leaf" size={14} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="pt-6 pb-16 sm:pt-10 sm:pb-[88px]">
          <div className={container}>
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              aria-controls="product-filters"
              className="mb-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-[0.85rem] font-semibold text-ink md:hidden"
            >
              <Icon name="sliders" size={16} />
              {filtersOpen ? 'Hide filters' : 'Filters'}
              {activeCount > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-maroon text-[0.7rem] text-white">
                  {activeCount}
                </span>
              )}
            </button>

            <div className="md:grid md:grid-cols-[232px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-10">
              <aside
                id="product-filters"
                aria-label="Product filters"
                ref={filtersRef}
                style={{ '--filters-top': `${filtersTop}px` } as CSSProperties}
                className={`${filtersOpen ? 'block' : 'hidden'} mb-6 md:sticky md:top-(--filters-top) md:mb-0 md:block md:self-start`}
              >
                {/* A boxed panel on phones (it opens inline); on wider screens the filters sit straight on the page. */}
                <div className="rounded-xl border border-line bg-white p-5 md:rounded-none md:border-0 md:bg-transparent md:p-0">
                  <ProductFilters
                    query={query}
                    onQuery={setQuery}
                    categories={categoryOptions}
                    selectedCategories={categories}
                    onToggleCategory={(c) => setCategories((l) => toggle(l, c))}
                    brands={brandOptions}
                    selectedBrands={brands}
                    onToggleBrand={(b) => setBrands((l) => toggle(l, b))}
                    activeCount={activeCount}
                    onClear={clearAll}
                  />
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    className={`${button('maroon')} mt-6 w-full md:hidden`}
                  >
                    Show {shown.length} {shown.length === 1 ? 'product' : 'products'}
                  </button>
                </div>
              </aside>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[0.85rem] text-muted" aria-live="polite">
                    Showing <strong className="font-semibold text-ink">{shown.length}</strong> of {items.length}{' '}
                    products
                  </p>
                  <label className="inline-flex items-center gap-2 text-[0.82rem] text-muted">
                    Sort by
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as Sort)}
                      className="cursor-pointer rounded-lg border border-line bg-white px-3 py-2 text-[0.82rem] text-ink focus:border-maroon focus:outline-none"
                    >
                      {Object.entries(SORTS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {activeChips.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
                    {activeChips.map((chip) => (
                      <li key={chip.key}>
                        <button
                          type="button"
                          onClick={chip.remove}
                          aria-label={`Remove filter ${chip.label}`}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-maroon/8 py-1.5 pr-2.5 pl-3 text-[0.78rem] font-medium text-maroon transition-colors hover:bg-maroon/15"
                        >
                          {chip.label}
                          <Icon name="close" size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {shown.length > 0 ? (
                  <ul className="mt-6 grid auto-rows-fr grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
                    {shown.map((item) => (
                      <ProductCard
                        key={`${item.category}-${item.name}`}
                        item={item}
                        badge={badge}
                        preferredBrands={brands}
                        tint={PLACEHOLDER_TINTS[allCategories.indexOf(item.category) % PLACEHOLDER_TINTS.length]}
                      />
                    ))}
                  </ul>
                ) : (
                  <div className="mt-6 rounded-xl border border-dashed border-line bg-white p-10 text-center">
                    <p className="text-ink">
                      {items.length === 0
                        ? 'New products are being added to this list. Ask us for the current range.'
                        : 'No products match these filters.'}
                    </p>
                    {activeCount > 0 && (
                      <button type="button" onClick={clearAll} className={`${button('light')} mt-4`}>
                        Clear all filters
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-12 flex flex-wrap items-center gap-5 rounded-[20px] bg-white p-6 shadow-[0_20px_40px_-24px_rgb(40_20_30/0.45)] lg:flex-nowrap">
                  <span className="grid size-12 flex-none place-items-center rounded-[10px] bg-gold text-brown">
                    <Icon name="basket" size={22} />
                  </span>
                  <div className="min-w-[200px] flex-1">
                    <h2 className="text-[1.15rem] font-medium text-ink">Looking for something not listed?</h2>
                    <p className="mt-0.5 text-[0.82rem]">
                      We source more Sri Lankan products than we can list here. Tell us what you need, for your home
                      or your shop, and we will add it to the same shipment.
                    </p>
                  </div>
                  <a href="/#contact" className={`${button('brown', 'lg')} w-full sm:w-auto`}>
                    <Icon name="message" /> Order or Get a Quote
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

// Background and icon colours for products without a photo yet, one per category.
const PLACEHOLDER_TINTS = [
  'from-[#f6ead2] to-[#ecd6ad] text-[#8a6418]',
  'from-[#f3e6dc] to-[#e6cdb9] text-[#8a5634]',
  'from-[#f7e0da] to-[#eec2b6] text-[#a3301f]',
  'from-[#e2ece6] to-[#c6dacd] text-[#2f6b4a]',
  'from-[#e7eddc] to-[#cfdcb6] text-[#4f7a2a]',
  'from-[#f1e3e8] to-[#e2c6d0] text-[#7a2a45]',
  'from-[#efe6da] to-[#ddc9ae] text-[#6e4b20]',
  'from-[#e3e8ef] to-[#c9d3e2] text-[#3a5578]',
]

// Brand tiles shown before collapsing the rest into "+N", so the brand row is always one line.
const MAX_BRAND_TILES = 2
// Phones show two cards per row, so tiles are smaller there.
const brandTile = 'h-[31px] min-w-12 border border-line has-[img]:w-12 sm:h-[51px] sm:min-w-20 sm:has-[img]:w-20'

// Every card has the same parts at fixed heights (2-line title, one brand row),
// so cards line up whether or not a product has a weight, description or brands.
function ProductCard({
  item,
  badge,
  tint,
  preferredBrands,
}: {
  item: CatalogItem
  badge?: string
  tint: string
  /** Brands ticked in the filters: the card opens on one of their photos if it has one. */
  preferredBrands: string[]
}) {
  const photos = item.photos ?? {}
  const hasPhoto = (id: string) => Boolean(photos[id])
  // Brands with a pack photo come first, so their tiles are never hidden behind "+N".
  const brands = [...(item.brands ?? [])].sort((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)))
  const extra = brands.length - MAX_BRAND_TILES

  const [picked, setPicked] = useState<string | null>(null)
  const current = (picked && hasPhoto(picked) ? picked : null) ?? preferredBrands.find(hasPhoto) ?? brands.find(hasPhoto)
  const src = (current && photos[current]) || item.image
  const isPhoto = Boolean(current) || (src !== undefined && !src.startsWith('/images/art/'))
  const switchable = brands.filter(hasPhoto).length > 1

  return (
    <li className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:-translate-y-[3px] hover:shadow-[0_16px_30px_-18px_rgb(40_20_30/0.4)]">
      <div className={`relative aspect-[4/3] flex-none overflow-hidden ${isPhoto ? 'bg-white' : 'bg-[#efedf1]'}`}>
        {src ? (
          <img
            key={src}
            src={src}
            alt={current ? `${item.name}, ${getBrand(current).name} pack` : item.name}
            loading="lazy"
            // Pack shots are shown whole on white; drawn illustrations fill the frame.
            className={`size-full ${isPhoto ? 'object-contain p-2 sm:p-3' : 'object-cover'}`}
          />
        ) : (
          <div
            className={`flex size-full flex-col items-center justify-center gap-2.5 bg-linear-to-br ${tint}`}
            aria-hidden="true"
          >
            <span className="grid size-14 place-items-center rounded-full bg-white/60">
              <Icon name="leaf" size={26} />
            </span>
            <span className="text-[0.62rem] font-semibold tracking-[0.14em] uppercase opacity-70">Photo coming soon</span>
          </div>
        )}
        {badge && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#2f6b2a] px-2 py-0.5 text-[0.6rem] sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[0.68rem] font-semibold tracking-[0.06em] text-white uppercase">
            <Icon name="leaf" size={12} /> {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="truncate text-[0.6rem] font-semibold tracking-[0.1em] text-brown uppercase sm:text-[0.68rem] sm:tracking-[0.12em]">
          {item.category}
          {item.weight && <span className="text-muted"> · {item.weight}</span>}
        </p>
        <h2
          className="mt-1 mb-3 line-clamp-2 min-h-[2.6em] text-[0.92rem] leading-[1.3] font-semibold text-ink sm:mb-4 sm:text-[1.05rem]"
          title={item.name}
        >
          {item.name}
        </h2>

        <div className="mt-auto border-t border-line pt-2.5 sm:pt-3">
          <p className="truncate text-[0.58rem] font-semibold tracking-[0.1em] text-muted uppercase sm:text-[0.66rem] sm:tracking-[0.12em]">
            {brands.length > 1 ? 'Available brands' : 'Brand'}
            {switchable && <span className="font-medium tracking-normal normal-case"> · tap to see pack</span>}
          </p>
          <ul className="mt-2 flex h-[31px] gap-1 overflow-hidden sm:h-[51px] sm:gap-2">
            {brands.length === 0 ? (
              <li className="grid h-full place-items-center rounded border border-dashed border-line px-2 text-[0.64rem] text-muted sm:px-3 sm:text-[0.72rem]">
                Ask us for brands
              </li>
            ) : (
              <>
                {brands.slice(0, MAX_BRAND_TILES).map((id) => {
                  const logo = <BrandLogo brand={getBrand(id)} className={brandTile} textClassName="text-[0.56rem] sm:text-[0.78rem]" />
                  return (
                    <li key={id}>
                      {switchable && hasPhoto(id) ? (
                        <button
                          type="button"
                          onClick={() => setPicked(id)}
                          aria-pressed={current === id}
                          aria-label={`Show the ${getBrand(id).name} pack`}
                          className={`block cursor-pointer rounded transition ${
                            current === id
                              ? 'outline-2 -outline-offset-2 outline-maroon'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          {logo}
                        </button>
                      ) : (
                        logo
                      )}
                    </li>
                  )
                })}
                {extra > 0 && (
                  <li
                    className="grid h-full min-w-8 place-items-center rounded border border-line bg-soft px-1.5 text-[0.7rem] font-semibold text-muted sm:min-w-11 sm:px-2 sm:text-[0.78rem]"
                    title={brands.slice(MAX_BRAND_TILES).map((id) => getBrand(id).name).join(', ')}
                  >
                    +{extra}
                  </li>
                )}
              </>
            )}
          </ul>
        </div>
      </div>
    </li>
  )
}
