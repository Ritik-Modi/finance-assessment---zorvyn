import { ForbiddenError } from '../utils/errors.js'

// Usage: authorize('ADMIN') or authorize('ADMIN', 'ANALYST')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return next(new ForbiddenError('Not authenticated'))
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError(`Role '${req.user.role}' is not allowed to perform this action`))
    }
    next()
  }
}

export { authorize }
