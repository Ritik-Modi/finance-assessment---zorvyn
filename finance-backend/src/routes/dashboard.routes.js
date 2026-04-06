import express from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'
import { getSummary, getByCategory, getTrends } from '../controllers/dashboard.controller.js'

const router = express.Router()

router.get('/summary', authenticate, authorize('ADMIN', 'ANALYST'), getSummary)
router.get('/by-category', authenticate, authorize('ADMIN', 'ANALYST'), getByCategory)
router.get('/trends', authenticate, authorize('ADMIN', 'ANALYST'), getTrends)

export default router
