import * as dashboardService from '../services/dashboard.service.js'
import { success } from '../utils/response.js'

const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary()
    return success(res, summary)
  } catch (err) { next(err) }
}

const getByCategory = async (req, res, next) => {
  try {
    const data = await dashboardService.getByCategory()
    return success(res, data)
  } catch (err) { next(err) }
}

const getTrends = async (req, res, next) => {
  try {
    // ?period=monthly (default) or ?period=weekly
    const { period = 'monthly' } = req.query
    const data = await dashboardService.getTrends(period)
    return success(res, data)
  } catch (err) { next(err) }
}

export { getSummary, getByCategory, getTrends }
