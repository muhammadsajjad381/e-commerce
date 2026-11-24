import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: { type: String, required: true },
    subcategory: { type: String, required: true },
    condition: { type: String, enum: ['new', 'used'], default: 'new' },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v
        delete ret.id
        return ret
      },
    },
  }
)

// Computed from the two prices, never stored, so it can never disagree with them
productSchema.virtual('discount').get(function () {
  return this.oldPrice && this.oldPrice > this.price
    ? Math.round((1 - this.price / this.oldPrice) * 100)
    : 0
})

productSchema.index({ title: 'text', description: 'text' })
productSchema.index({ category: 1, subcategory: 1, price: 1 })
productSchema.index({ seller: 1, createdAt: -1 })
productSchema.index({ isActive: 1, createdAt: -1 })

export const Product = mongoose.model('Product', productSchema)