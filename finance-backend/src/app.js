import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'

import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import transactionRoutes from './routes/transaction.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import { errorHandler } from './middleware/errorHandler.middleware.js'

const app = express()

// ── Security & Parsing ──────────────────────────────────────
app.use(helmet())

// ── CORS ───────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL,   // Vercel frontend URL (set in Render env vars)
  'http://localhost:5173',    // Vite dev server
].filter(Boolean)

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── Routes ──────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/transactions', transactionRoutes)
app.use('/api/v1/dashboard', dashboardRoutes)

// ── Health check ────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }))

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, error: 'Route not found' }))

// ── Global error handler ─────────────────────────────────────
app.use(errorHandler)

// ── Start server ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📌 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app
