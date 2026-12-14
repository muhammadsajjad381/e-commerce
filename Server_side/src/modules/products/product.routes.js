import { Router } from 'express'
import { validate } from '../../middleware/validate.js'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize, requireApprovedSeller } from '../../middleware/authorize.js'
import { createProductSchema, updateProductSchema, listQuerySchema } from './product.validation.js'
import { create, list, getOne, mine, update, remove } from './product.controller.js'

const router = Router()

router.get('/', validate(listQuerySchema, 'query'), list)

// Must come before '/:id', otherwise "mine" would be treated as an id
router.get('/mine', authenticate, authorize('seller'), mine)

router.get('/:id', getOne)

router.post('/', authenticate, authorize('seller'), requireApprovedSeller, validate(createProductSchema), create)
router.patch('/:id', authenticate, authorize('seller', 'admin'), validate(updateProductSchema), update)
router.delete('/:id', authenticate, authorize('seller', 'admin'), remove)

export default router