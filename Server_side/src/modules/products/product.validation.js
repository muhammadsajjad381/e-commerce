import { z } from 'zod'
import { categories } from '../../config/categories.js'

const productBase = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
  price: z.number().positive('Price must be greater than 0').max(100000000),
  oldPrice: z.number().positive().nullable().optional(),
  stock: z.number().int('Stock must be a whole number').min(0),
  category: z.enum(Object.keys(categories)),
  subcategory: z.string().min(1),
  condition: z.enum(['new', 'used']),
  images: z.array(z.string().min(1)).min(1, 'Add at least one image').max(4),
}).strict()

export const createProductSchema = productBase
export const updateProductSchema = productBase.partial()

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().optional(),
  subcategory: z.string().optional(),
  condition: z.enum(['new', 'used']).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  seller: objectId.optional(),
  sort: z.enum(['newest', 'price-low', 'price-high', 'rating', 'relevance']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
})