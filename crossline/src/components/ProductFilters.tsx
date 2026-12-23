import { useState } from 'react'
import { Icon } from './Icon'

export type FilterOption = { value: string; label: string; count: number }

type Props = {
  query: string
  onQuery: (q: string) => void
  categories: FilterOption[]
  selectedCategories: string[]
  onToggleCategory: (value: string) => void
  brands: FilterOption[]
  selectedBrands: string[]
  onToggleBrand: (value: string) => void
  activeCount: number
  onClear: () => void
}

// Number of brands listed before the "Show all" button.
const BRANDS_PREVIEW = 8

export function ProductFilters(props: Props) {
  const { query, onQuery, activeCount, onClear } = props

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 text-[1rem] font-semibold text-ink">
          <Icon name="sliders" size={16} /> Filters
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer text-[0.78rem] font-medium text-maroon underline-offset-2 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <label className="relative block">
        <span className="sr-only">Search products</span>
        <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search products"
          className="w-full rounded-lg border border-line bg-white py-2.5 pr-3 pl-9 text-[0.85rem] text-ink placeholder:text-muted focus:border-maroon focus:outline-none"
        />
      </label>

      <FilterGroup
        legend="Category"
        options={props.categories}
        selected={props.selectedCategories}
        onToggle={props.onToggleCategory}
      />

      {props.brands.length > 0 && (
        <FilterGroup
          legend="Brand"
          options={props.brands}
          selected={props.selectedBrands}
          onToggle={props.onToggleBrand}
          preview={BRANDS_PREVIEW}
        />
      )}
    </div>
  )
}

function FilterGroup({
  legend,
  options,
  selected,
  onToggle,
  preview,
}: {
  legend: string
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
  preview?: number
}) {
  const [expanded, setExpanded] = useState(false)
  const collapsible = preview !== undefined && options.length > preview
  // Selected options always stay visible, even when the list is collapsed.
  const visible =
    collapsible && !expanded
      ? options.filter((o, i) => i < preview || selected.includes(o.value))
      : options

  return (
    <fieldset className="min-w-0 border-t border-line pt-5">
      <legend className="float-left mb-3 w-full text-[0.68rem] font-semibold tracking-[0.12em] text-brown uppercase">
        {legend}
      </legend>
      <ul className="clear-both grid gap-0.5">
        {visible.map((o) => {
          const checked = selected.includes(o.value)
          return (
            <li key={o.value}>
              <label
                className={`flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-[0.85rem] transition-colors hover:bg-soft ${
                  o.count === 0 && !checked ? 'opacity-45' : ''
                } ${checked ? 'font-medium text-ink' : 'text-body'}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(o.value)}
                  className="size-4 flex-none cursor-pointer accent-maroon"
                />
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                <span className="text-[0.75rem] text-muted tabular-nums">{o.count}</span>
              </label>
            </li>
          )
        })}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-2 inline-flex cursor-pointer items-center gap-1 px-1.5 text-[0.78rem] font-medium text-maroon hover:underline"
        >
          {expanded ? 'Show fewer' : `Show all ${options.length}`}
          <Icon name="chevronDown" size={14} className={expanded ? 'rotate-180' : ''} />
        </button>
      )}
    </fieldset>
  )
}
