import mongoose from 'mongoose'
import { Product } from './product.model.js'
import { categories } from '../../config/categories.js'
import { ApiError } from '../../utils/ApiError.js'

// Rules that depend on more than one field
function assertRules({ category, subcategory, price, oldPrice }) {
  if (!categories[category]?.includes(subcategory)) {
    throw new ApiError(400, 'The subcategory does not belong to the selected category')
  }
  if (oldPrice != null && oldPrice <= price) {
    throw new ApiError(400, 'Original price must be higher than the selling price')
  }
}

async function findProductOrFail(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Product not found')
  const product = await Product.findOne({ _id: id, isActive: true })
  if (!product) throw new ApiError(404, 'Product not found')
  return product
}

const canManage = (user, product) =>
  user.role === 'admin' || product.seller.equals(user._id)

export async function createProduct(user, data) {
  assertRules(data)
  return Product.create({ ...data, seller: user._id })
}

export async function listProducts(q) {
  const filter = { isActive: true }

  if (q.q) filter.$text = { $search: q.q }
  if (q.category) filter.category = q.category
  if (q.subcategory) filter.subcategory = q.subcategory
  if (q.condition) filter.condition = q.condition
  if (q.seller) filter.seller = q.seller
  if (q.minRating) filter.rating = { $gte: q.minRating }

  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {}
    if (q.minPrice !== undefined) filter.price.$gte = q.minPrice
    if (q.maxPrice !== undefined) filter.price.$lte = q.maxPrice
  }

  const sortMap = {
    newest: { createdAt: -1 },
    'price-low': { price: 1 },
    'price-high': { price: -1 },
    rating: { rating: -1, numReviews: -1 },
  }

  let sort = sortMap[q.sort] || sortMap.newest
  let projection

  // Relevance sorting only makes sense when there is a text search
  if (q.sort === 'relevance' && q.q) {
    projection = { score: { $meta: 'textScore' } }
    sort = { score: { $meta: 'textScore' } }
  }

  const skip = (q.page - 1) * q.limit

  const [items, total] = await Promise.all([
    Product.find(filter, projection)
      .sort(sort)
      .skip(skip)
      .limit(q.limit)
      .populate('seller', 'name shopName'),
    Product.countDocuments(filter),
  ])

  return {
    items,
    pagination: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) },
  }
}

export async function getProduct(id) {
  const product = await findProductOrFail(id)
  return product.populate('seller', 'name shopName')
}

export async function listMyProducts(user) {
  return Product.find({ seller: user._id, isActive: true }).sort({ createdAt: -1 })
}

export async function updateProduct(user, id, changes) {
  const product = await findProductOrFail(id)
  if (!canManage(user, product)) throw new ApiError(403, 'You can only edit your own products')

  assertRules({ ...product.toObject(), ...changes })

  product.set(changes)
  return product.save()
}

// Soft delete: the product disappears from the store but old orders can still reference it
export async function deleteProduct(user, id) {
  const product = await findProductOrFail(id)
  if (!canManage(user, product)) throw new ApiError(403, 'You can only delete your own products')

  product.isActive = false
  await product.save()
}