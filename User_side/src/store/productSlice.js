import { createSlice } from '@reduxjs/toolkit'
import { dummyProducts } from '../data/products'
import { generateSku, loadFromStorage, normalizeImageUrl, saveToStorage } from '../utils/format'

const CATALOG_VERSION = 'v2-jpeg-28skus'

const hydrateProduct = (p, idx = 0) => {
  const fixedImage = normalizeImageUrl(p.image)
  const fixedImages =
    Array.isArray(p.images) && p.images.length > 0
      ? p.images.map(normalizeImageUrl)
      : [fixedImage].filter(Boolean)

  return {
    ...p,
    image: fixedImage || fixedImages[0],
    images: fixedImages,
    sku: p.sku || generateSku(p.category, p.id || idx + 1),
    brand: p.brand || p.seller || 'MarketHub',
    costPrice: Number.isFinite(Number(p.costPrice))
      ? Number(p.costPrice)
      : Math.round((Number(p.price) || 0) * 0.62),
    reorderPoint: Number.isFinite(Number(p.reorderPoint)) ? Number(p.reorderPoint) : 6,
    warehouseBin: p.warehouseBin || 'WH-LHR-A1',
    status: p.status || 'active',
    updatedAt: p.updatedAt || new Date().toISOString(),
  }
}

const loadProducts = () => {
  const saved = loadFromStorage('products', null)
  const savedVersion = loadFromStorage('mh_catalog_version', null)

  // If browser cached legacy .jpg catalog, automatically upgrade to fresh .jpeg 28-SKU seed
  // while keeping any custom products the user created (ids > 100000).
  if (savedVersion !== CATALOG_VERSION) {
    const customUserProducts = Array.isArray(saved)
      ? saved.filter((p) => Number(p.id) > 100000).map(hydrateProduct)
      : []
    const fresh = [...customUserProducts, ...dummyProducts.map(hydrateProduct)]
    saveToStorage('products', fresh)
    saveToStorage('mh_catalog_version', CATALOG_VERSION)
    return fresh
  }

  if (Array.isArray(saved) && saved.length > 0) {
    return saved.map(hydrateProduct)
  }
  const fresh = dummyProducts.map(hydrateProduct)
  saveToStorage('products', fresh)
  saveToStorage('mh_catalog_version', CATALOG_VERSION)
  return fresh
}

const persist = (items) => saveToStorage('products', items)

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: loadProducts(),
  },
  reducers: {
    addProduct: (state, action) => {
      const hydrated = hydrateProduct(action.payload)
      state.items.unshift(hydrated)
      persist(state.items)
    },

    updateProduct: (state, action) => {
      const index = state.items.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = hydrateProduct({
          ...state.items[index],
          ...action.payload,
          updatedAt: new Date().toISOString(),
        })
        persist(state.items)
      }
    },

    deleteProduct: (state, action) => {
      state.items = state.items.filter((p) => p.id !== action.payload)
      persist(state.items)
    },

    adjustStock: (state, action) => {
      const { id, mode, value } = action.payload
      const product = state.items.find((p) => p.id === id)
      if (!product) return
      const amount = Math.max(0, Number(value) || 0)
      if (mode === 'add') {
        product.stock = Math.max(0, product.stock + amount)
      } else if (mode === 'subtract') {
        product.stock = Math.max(0, product.stock - amount)
      } else {
        product.stock = amount
      }
      product.updatedAt = new Date().toISOString()
      persist(state.items)
    },

    deductStockBulk: (state, action) => {
      const items = action.payload || []
      items.forEach(({ id, qty }) => {
        const product = state.items.find((p) => p.id === id)
        if (product) {
          product.stock = Math.max(0, product.stock - (Number(qty) || 0))
          product.updatedAt = new Date().toISOString()
        }
      })
      persist(state.items)
    },

    bulkUpdateStatus: (state, action) => {
      const { ids, status } = action.payload
      const idSet = new Set(ids)
      state.items.forEach((p) => {
        if (idSet.has(p.id)) {
          p.status = status
          p.updatedAt = new Date().toISOString()
        }
      })
      persist(state.items)
    },

    bulkDeleteProducts: (state, action) => {
      const idSet = new Set(action.payload)
      state.items = state.items.filter((p) => !idSet.has(p.id))
      persist(state.items)
    },

    resetProducts: (state) => {
      state.items = dummyProducts.map(hydrateProduct)
      persist(state.items)
    },
  },
})

export const {
  addProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  deductStockBulk,
  bulkUpdateStatus,
  bulkDeleteProducts,
  resetProducts,
} = productSlice.actions
export default productSlice.reducer
