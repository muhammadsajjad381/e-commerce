import { ApiError } from '../utils/ApiError.js'

// Usage: router.get('/admin/users', authenticate, authorize('admin'), handler)
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to perform this action')
  }
  next()
}

export const requireApprovedSeller = (req, res, next) => {
  if (req.user.sellerStatus !== 'approved') {
    throw new ApiError(403, 'Your seller account has not been approved yet')
  }
  next()
}