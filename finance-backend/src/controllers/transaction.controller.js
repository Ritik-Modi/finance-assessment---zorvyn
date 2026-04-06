import * as transactionService from '../services/transaction.service.js'
import { success } from '../utils/response.js'
import { ValidationError } from '../utils/errors.js'
import { validationResult } from 'express-validator'

const create = async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) throw new ValidationError(errors.array()[0].msg)

    const transaction = await transactionService.create(req.body, req.user)
    return success(res, transaction, 201, 'Transaction created')
  } catch (err) { next(err) }
}

const getAll = async (req, res, next) => {
  try {
    // Filters: ?type=INCOME&category=Food&dateFrom=2024-01-01&dateTo=2024-12-31&page=1&limit=10
    const { type, category, dateFrom, dateTo, page, limit } = req.query
    const transactions = await transactionService.getAll({ type, category, dateFrom, dateTo, page, limit })
    return success(res, transactions)
  } catch (err) { next(err) }
}

const getById = async (req, res, next) => {
  try {
    const transaction = await transactionService.getById(req.params.id)
    return success(res, transaction)
  } catch (err) { next(err) }
}

const update = async (req, res, next) => {
  try {
    const transaction = await transactionService.update(req.params.id, req.body)
    return success(res, transaction, 200, 'Transaction updated')
  } catch (err) { next(err) }
}

const softDelete = async (req, res, next) => {
  try {
    await transactionService.softDelete(req.params.id)
    return success(res, null, 200, 'Transaction deleted')
  } catch (err) { next(err) }
}

export { create, getAll, getById, update, softDelete }
