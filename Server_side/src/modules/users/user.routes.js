import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { User } from './user.model.js'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize } from '../../middleware/authorize.js'
import { validate } from '../../middleware/validate.js'
import { ApiError } from '../../utils/ApiError.js'

const router = Router()

// Everything in this file is admin only
router.use(authenticate, authorize('admin'))

// GET /api/v1/users/sellers?status=pending
router.get('/sellers', async (req, res) => {
  const filter = { role: 'seller' }
  if (['pending', 'approved', 'rejected'].includes(req.query.status)) {
    filter.sellerStatus = req.query.status
  }
  const sellers = await User.find(filter).sort({ createdAt: -1 })
  res.json({ success: true, data: { sellers } })
})

const statusSchema = z.object({ status: z.enum(['approved', 'rejected']) }).strict()

// PATCH /api/v1/users/:id/seller-status
router.patch('/:id/seller-status', validate(statusSchema), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Seller not found')

  const seller = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'seller' },
    { sellerStatus: req.body.status },
    { new: true }
  )
  if (!seller) throw new ApiError(404, 'Seller not found')

  res.json({ success: true, data: { seller } })
})

export default router