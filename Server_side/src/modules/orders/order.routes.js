import { Router } from 'express'
import { validate } from '../../middleware/validate.js'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize } from '../../middleware/authorize.js'
import { createOrderSchema, statusSchema, adminListQuerySchema } from './order.validation.js'
import { create, mine, getOne, cancel, setStatus, listAll, sellerOrders } from './order.controller.js'

const router = Router()

// Every order route requires a logged-in user
router.use(authenticate)

router.post('/', validate(createOrderSchema), create)
router.get('/mine', mine)
router.get('/seller', authorize('seller'), sellerOrders)
router.get('/', authorize('admin'), validate(adminListQuerySchema, 'query'), listAll)

// Fixed paths above, dynamic ':id' paths below
router.get('/:id', getOne)
router.patch('/:id/cancel', cancel)
router.patch('/:id/status', authorize('admin'), validate(statusSchema), setStatus)

export default router