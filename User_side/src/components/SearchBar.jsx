import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiSearch, FiArrowRight, FiX } from 'react-icons/fi'
import { categories } from '../data/categories'
import { formatCurrency } from '../utils/format'

function SearchBar({ placeholder = 'Search products, SKUs, brands...', className = '', onSearch }) {
  const [term, setTerm] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()
  const products = useSelector((state) => state.products.items)
  const containerRef = useRef(null)

  const q = term.trim().toLowerCase()

  const suggestions = useMemo(() => {
    if (!q) return { products: [], cats: [] }
    const matchedProducts = products
      .filter((p) =>
        `${p.title} ${p.sku || ''} ${p.brand || ''} ${p.seller || ''} ${p.category}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5)
    const matchedCats = categories
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 3)
    return { products: matchedProducts, cats: matchedCats }
  }, [q, products])

  const hasSuggestions =
    focused && q.length > 0 && (suggestions.products.length > 0 || suggestions.cats.length > 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    const query = term.trim()
    if (!query) return
    setFocused(false)
    navigate(`/search?q=${encodeURIComponent(query)}`)
    if (onSearch) onSearch()
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center w-full border rounded-xl overflow-hidden bg-slate-50 transition ${
          focused ? 'border-orange-500 bg-white ring-2 ring-orange-500/15' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <FiSearch size={16} className="ml-3.5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          placeholder={placeholder}
          className="w-full px-3 py-2.5 outline-none text-sm bg-transparent text-slate-900 placeholder:text-slate-400"
        />
        {term && (
          <button
            type="button"
            onClick={() => setTerm('')}
            className="p-1.5 mr-1 text-slate-400 hover:text-slate-700"
            aria-label="Clear search"
          >
            <FiX size={14} />
          </button>
        )}
        <button
          type="submit"
          className="bg-orange-600 text-white px-4 py-2.5 text-xs font-semibold hover:bg-orange-700 transition shrink-0"
        >
          Search
        </button>
      </form>

      {hasSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-[60] animate-slide-up">
          {suggestions.cats.length > 0 && (
            <div className="px-3 pt-2.5 pb-1 border-b border-slate-100">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-1">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5 pb-2">
                {suggestions.cats.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onMouseDown={() => {
                      navigate(`/category/${c.slug}`)
                      setFocused(false)
                      if (onSearch) onSearch()
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-700 transition"
                  >
                    <span>{c.icon}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggestions.products.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {suggestions.products.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onMouseDown={() => {
                      navigate(`/product/${p.id}`)
                      setFocused(false)
                      if (onSearch) onSearch()
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 text-left transition"
                  >
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{p.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {p.sku && <span className="font-mono mr-1.5">{p.sku}</span>}
                        {p.seller}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-orange-600 tabular-nums shrink-0">
                      {formatCurrency(p.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onMouseDown={handleSubmit}
            className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 border-t border-slate-100"
          >
            View all results for &ldquo;{term.trim()}&rdquo;
            <FiArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  )
}

export default SearchBar
