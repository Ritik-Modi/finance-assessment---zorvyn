import { validationResult } from 'express-validator'
import * as authService from '../services/auth.service.js'
import { success, error } from '../utils/response.js'
import { ValidationError } from '../utils/errors.js'

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) throw new ValidationError(errors.array()[0].msg)

    const user = await authService.register(req.body)
    return success(res, user, 201, 'User registered successfully')
  } catch (err) {
    next(err)
  }
}

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) throw new ValidationError(errors.array()[0].msg)

    const result = await authService.login(req.body)
    return success(res, result, 200, 'Login successful')
  } catch (err) {
    next(err)
  }
}

export { register, login }
