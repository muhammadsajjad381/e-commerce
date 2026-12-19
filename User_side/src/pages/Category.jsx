import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiFilter, FiSearch, FiGrid, FiList, FiX } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/categories'

const defaultFilters = {
  minPrice: '',
  maxPrice: '',
  conditions: [],
  minRating: 0,
  inStockOnly: false,
  seller: 'all',
}

function CategoryContent({ slug }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeSub = searchParams.get('sub') || ''

  const [filters, setFilters] = useState(defaultFilters)
  const [sort, setSort] = useState('relevance')
  const [layout, setLayout] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)

  const category = categories.find((c) => c.slug === slug)
  const allProducts = useSelector((state) => state.products.items)
  const products = useMemo(() => allProducts.filter((p) => p.status !== 'archived'), [allProducts])

  const sellersInCategory = useMemo(
    () => [...new Set(products.filter((p) => p.category === slug).map((p) => p.seller))],
    [products, slug]
  )

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-3 text-sm">Category not found.</p>
        <Link to="/" className="text-orange-600 font-semibold text-sm hover:underline">
          ← Go back to marketplace
        </Link>
      </div>
    )
  }

  const selectSub = (subSlug) => {
    setSearchParams(subSlug ? { sub: subSlug } : {})
  }

  const toggleCondition = (value) => {
    setFilters((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(value)
        ? prev.conditions.filter((c) => c !== value)
        : [...prev.conditions, value],
    }))
  }

  const clearFilters = () => {
    setFilters(defaultFilters)
    setSort('relevance')
    selectSub('')
  }

  const countInSub = (subSlug) =>
    products.filter((p) => p.category === slug && p.subcategory === subSlug).length

  let results = products.filter((p) => {
    if (p.category !== slug) return false
    if (activeSub && p.subcategory !== activeSub) return false
    if (filters.minPrice !== '' && p.price < Number(filters.minPrice)) return false
    if (filters.maxPrice !== '' && p.price > Number(filters.maxPrice)) return false
    if (filters.conditions.length > 0 && !filters.conditions.includes(p.condition)) return false
    if ((p.rating || 0) < filters.minRating) return false
    if (filters.inStockOnly && p.stock <= 0) return false
    if (filters.seller !== 'all' && p.seller !== filters.seller) return false
    return true
  })

  if (sort === 'price-low') results = [...results].sort((a, b) => a.price - b.price)
  else if (sort === 'price-high') results = [...results].sort((a, b) => b.price - a.price)
  else if (sort === 'rating') results = [...results].sort((a, b) => (b.rating || 0) - (a.rating || 0))
  else if (sort === 'discount') results = [...results].sort((a, b) => (b.discount || 0) - (a.discount || 0))

  const activeFilterCount =
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    filters.conditions.length +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.seller !== 'all' ? 1 : 0) +
    (activeSub ? 1 : 0)

  const activeSubName = category.subcategories.find((s) => s.slug === activeSub)?.name

  const filterPanel = (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Faceted Filters
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[11px] font-semibold text-rose-600 hover:underline"
          >
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Subcategories */}
      <div>
        <h3 className="text-xs font-semibold text-slate-900 mb-2">Subcategory</h3>
        <ul className="flex flex-col gap-1 text-xs">
          <li>
            <button
              type="button"
              onClick={() => selectSub('')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-medium transition ${
                !activeSub ? 'bg-orange-50 text-orange-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              All {category.name}
            </button>
          </li>
          {category.subcategories.map((sub) => (
            <li key={sub.slug}>
              <button
                type="button"
                onClick={() => selectSub(sub.slug)}
                className={`w-full flex justify-between px-2.5 py-1.5 rounded-lg font-medium transition ${
                  activeSub === sub.slug
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{sub.name}</span>
                <span className="text-[11px] text-slate-400 tabular-nums">{countInSub(sub.slug)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-xs font-semibold text-slate-900 mb-2">Price Range (Rs.)</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:bg-white focus:border-orange-500 tabular-nums"
          />
          <span className="text-slate-400 text-xs">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:bg-white focus:border-orange-500 tabular-nums"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: '< 2K', min: '', max: '2000' },
            { label: '2K–4K', min: '2000', max: '4000' },
            { label: '4K+', min: '4000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setFilters({ ...filters, minPrice: preset.min, maxPrice: preset.max })}
              className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-700 transition"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => setFilters({ ...filters, inStockOnly: e.target.checked })}
            className="accent-orange-600 rounded"
          />
          In-stock items only
        </label>
      </div>

      {/* Seller */}
      {sellersInCategory.length > 1 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-900 mb-2">Vendor / Store</h3>
          <select
            value={filters.seller}
            onChange={(e) => setFilters({ ...filters, seller: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
          >
            <option value="all">All verified sellers</option>
            {sellersInCategory.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Condition */}
      <div>
        <h3 className="text-xs font-semibold text-slate-900 mb-2">Condition</h3>
        <div className="flex flex-col gap-1.5 text-xs text-slate-600">
          {['new', 'used'].map((value) => (
            <label key={value} className="flex items-center gap-2 cursor-pointer capitalize">
              <input
                type="checkbox"
                checked={filters.conditions.includes(value)}
                onChange={() => toggleCondition(value)}
                className="accent-orange-600 rounded"
              />
              {value === 'used' ? 'Pre-Owned / Used' : 'Brand New'}
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs font-semibold text-slate-900 mb-2">Minimum Rating</h3>
        <div className="flex flex-col gap-1.5 text-xs text-slate-600">
          {[
            { value: 0, label: 'Any rating' },
            { value: 4, label: '4.0 ★ and above' },
            { value: 4.5, label: '4.5 ★ and above' },
          ].map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === option.value}
                onChange={() => setFilters({ ...filters, minRating: option.value })}
                className="accent-orange-600"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-orange-600">Home</Link>
        <span>/</span>
        <Link to={`/category/${slug}`} onClick={() => selectSub('')} className="hover:text-orange-600">
          {category.name}
        </Link>
        {activeSubName && (
          <>
            <span>/</span>
            <span className="font-semibold text-slate-800">{activeSubName}</span>
          </>
        )}
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-xs">
            {category.icon}
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900">
              {activeSubName || category.name}
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {results.length} {results.length === 1 ? 'SKU matches' : 'SKUs match'} your criteria
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700"
          >
            <FiFilter size={13} />
            Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-orange-500"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>

          <div className="hidden sm:flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`p-1.5 rounded-md transition ${
                layout === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
              aria-label="Grid view"
            >
              <FiGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              className={`p-1.5 rounded-md transition ${
                layout === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
              aria-label="List view"
            >
              <FiList size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {activeSubName && (
            <button
              type="button"
              onClick={() => selectSub('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-[11px] font-medium border border-orange-200"
            >
              {activeSubName} <FiX size={11} />
            </button>
          )}
          {filters.inStockOnly && (
            <button
              type="button"
              onClick={() => setFilters({ ...filters, inStockOnly: false })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium border border-emerald-200"
            >
              In Stock Only <FiX size={11} />
            </button>
          )}
          {filters.seller !== 'all' && (
            <button
              type="button"
              onClick={() => setFilters({ ...filters, seller: 'all' })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              Vendor: {filters.seller} <FiX size={11} />
            </button>
          )}
        </div>
      )}

      {showFilters && <div className="lg:hidden mb-4">{filterPanel}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <aside className="hidden lg:block lg:col-span-1 h-fit lg:sticky lg:top-32">
          {filterPanel}
        </aside>

        <div className="lg:col-span-3">
          {results.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 px-4">
              <FiSearch size={36} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-700 font-semibold text-sm">No products match your filters.</p>
              <p className="text-slate-400 text-xs mt-1 mb-5">Try relaxing price, stock, or vendor filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="bg-orange-600 text-white px-5 py-2 rounded-lg text-xs font-semibold hover:bg-orange-700 transition"
              >
                Clear All Filters
              </button>
            </div>
          ) : layout === 'list' ? (
            <div className="flex flex-col gap-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Category() {
  const { slug } = useParams()
  return <CategoryContent key={slug} slug={slug} />
}

export default Category
