import * as userService from '../services/user.service.js'
import { success } from '../utils/response.js'

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAll()
    return success(res, users)
  } catch (err) { next(err) }
}

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.id)
    return success(res, user)
  } catch (err) { next(err) }
}

const updateRole = async (req, res, next) => {
  try {
    const user = await userService.updateRole(req.params.id, req.body.role)
    return success(res, user, 200, 'Role updated successfully')
  } catch (err) { next(err) }
}

const updateStatus = async (req, res, next) => {
  try {
    const user = await userService.updateStatus(req.params.id, req.body.isActive)
    return success(res, user, 200, 'Status updated successfully')
  } catch (err) { next(err) }
}

export { getAllUsers, getUserById, updateRole, updateStatus }
