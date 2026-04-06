import express from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'
import {
  create,
  getAll,
  getById,
  update,
  softDelete,
} from '../controllers/transaction.controller.js'

const router = express.Router()

router.post('/', authenticate, authorize('ADMIN'), create)
router.get('/', authenticate, authorize('ADMIN', 'ANALYST', 'VIEWER'), getAll)
router.get('/:id', authenticate, authorize('ADMIN', 'ANALYST', 'VIEWER'), getById)
router.patch('/:id', authenticate, authorize('ADMIN'), update)
router.delete('/:id', authenticate, authorize('ADMIN'), softDelete)

export default router
