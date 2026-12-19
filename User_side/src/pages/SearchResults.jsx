import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiSearch, FiGrid, FiList } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'

function SearchResults() {
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') || '').trim()
  const [sort, setSort] = useState('relevance')
  const [layout, setLayout] = useState('grid')
  const [inStockOnly, setInStockOnly] = useState(false)
  const products = useSelector((state) => state.products.items)

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    let list = products.filter((p) => {
      if (p.status === 'archived') return false
      if (inStockOnly && p.stock <= 0) return false
      const text = `${p.title} ${p.sku || ''} ${p.brand || ''} ${p.seller || ''} ${p.category} ${p.description || ''}`.toLowerCase()
      return words.every((word) => text.includes(word))
    })

    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    else if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    else if (sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    return list
  }, [products, query, sort, inStockOnly])

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900">
            Search results for &ldquo;<span className="text-orange-600">{query}</span>&rdquo;
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {results.length} matching {results.length === 1 ? 'SKU' : 'SKUs'} found across catalog
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <label className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-orange-600"
            />
            In stock only
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-orange-500"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <div className="hidden sm:flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`p-1.5 rounded-md ${layout === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
            >
              <FiGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              className={`p-1.5 rounded-md ${layout === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
            >
              <FiList size={14} />
            </button>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 px-4">
          <FiSearch size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-800 font-semibold text-base">No matching products found</p>
          <p className="text-slate-400 text-xs mt-1 mb-5">
            Try searching by brand, category, product title, or SKU code (e.g. MH-ELE-1001).
          </p>
          <Link
            to="/"
            className="inline-block bg-orange-600 text-white px-5 py-2.5 rounded-lg text-xs font-semibold hover:bg-orange-700 transition"
          >
            Return to Storefront
          </Link>
        </div>
      ) : layout === 'list' ? (
        <div className="flex flex-col gap-3">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} layout="list" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchResults
