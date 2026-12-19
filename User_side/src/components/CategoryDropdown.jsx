import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronDown, FiChevronRight, FiGrid } from 'react-icons/fi'
import { categories } from '../data/categories'

function CategoryDropdown() {
  const [open, setOpen] = useState(false)
  const [activeSlug, setActiveSlug] = useState(categories[0].slug)
  const activeCategory = categories.find((c) => c.slug === activeSlug) || categories[0]

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="flex items-center gap-1.5 bg-slate-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-orange-600 transition whitespace-nowrap"
      >
        <FiGrid size={13} />
        All Categories
        <FiChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 pt-2 z-[60]">
          <div className="flex bg-white shadow-2xl border border-slate-200 rounded-xl overflow-hidden animate-slide-up">
            <ul className="w-56 border-r border-slate-100 py-1.5">
              {categories.map((cat) => (
                <li key={cat.slug} onMouseEnter={() => setActiveSlug(cat.slug)}>
                  <Link
                    to={`/category/${cat.slug}`}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between px-4 py-2.5 text-xs font-medium transition ${
                      activeSlug === cat.slug
                        ? 'bg-orange-50 text-orange-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base leading-none">{cat.icon}</span>
                      <span>{cat.name}</span>
                    </span>
                    <FiChevronRight size={13} className="text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="w-60 p-4 bg-slate-50/50">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2.5">
                {activeCategory.name}
              </p>
              <ul className="flex flex-col gap-1">
                {activeCategory.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link
                      to={`/category/${activeCategory.slug}?sub=${sub.slug}`}
                      onClick={() => setOpen(false)}
                      className="block px-3 py-2 text-xs font-medium text-slate-700 hover:text-orange-600 hover:bg-white rounded-lg transition"
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to={`/category/${activeCategory.slug}`}
                onClick={() => setOpen(false)}
                className="inline-block mt-4 px-3 text-xs font-semibold text-orange-600 hover:underline"
              >
                Explore all {activeCategory.name} →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoryDropdown
