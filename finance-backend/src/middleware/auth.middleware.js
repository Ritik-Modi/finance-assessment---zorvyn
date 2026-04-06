import jwt from 'jsonwebtoken'
import prisma from '../prismaClient.js'
import { UnauthorizedError } from '../utils/errors.js'

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('No token provided'))
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    })

    if (!user) return next(new UnauthorizedError('User no longer exists'))
    if (!user.isActive) return next(new UnauthorizedError('Account is deactivated'))

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return next(new UnauthorizedError('Invalid token'))
    if (err.name === 'TokenExpiredError') return next(new UnauthorizedError('Token expired'))
    next(err)
  }
}

export { authenticate }
