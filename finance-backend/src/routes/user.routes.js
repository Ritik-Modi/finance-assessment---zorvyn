import express from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'
import { getAllUsers, getUserById, updateRole, updateStatus } from '../controllers/user.controller.js'

const router = express.Router()

router.get('/', authenticate, authorize('ADMIN'), getAllUsers)
router.get('/:id', authenticate, authorize('ADMIN'), getUserById)
router.patch('/:id/role', authenticate, authorize('ADMIN'), updateRole)
router.patch('/:id/status', authenticate, authorize('ADMIN'), updateStatus)

export default router
