import { AppError } from '../utils/errors.js'

const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[ERROR] ${err.message}`, err.stack)
  }

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    return res.status(409).json({ success: false, error: 'A record with this value already exists' })
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, error: 'Record not found' })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, error: err.message })
  }

  // Unhandled errors
  return res.status(500).json({ success: false, error: 'Internal Server Error' })
}

export { errorHandler }
