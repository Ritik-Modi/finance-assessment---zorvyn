import prisma from '../prismaClient.js'
import { NotFoundError, ValidationError } from '../utils/errors.js'

const create = async (data, user) => {
  const { amount, type, category, date, notes } = data

  if (!amount || !type || !category || !date) {
    throw new ValidationError('amount, type, category and date are required')
  }
  if (!['INCOME', 'EXPENSE'].includes(type)) {
    throw new ValidationError('type must be INCOME or EXPENSE')
  }

  return prisma.transaction.create({
    data: {
      amount: parseFloat(amount),
      type,
      category,
      date: new Date(date),
      notes: notes || null,
      userId: user.id,
    },
  })
}

const getAll = async ({ type, category, dateFrom, dateTo, page = 1, limit = 10 }) => {
  const where = { deletedAt: null }

  if (type) where.type = type
  if (category) where.category = { contains: category, mode: 'insensitive' }
  if (dateFrom || dateTo) {
    where.date = {}
    if (dateFrom) where.date.gte = new Date(dateFrom)
    if (dateTo) where.date.lte = new Date(dateTo)
  }

  const skip = (parseInt(page) - 1) * parseInt(limit)
  const take = parseInt(limit)

  const [data, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      skip,
      take,
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.transaction.count({ where }),
  ])

  return {
    data,
    pagination: { total, page: parseInt(page), limit: take, totalPages: Math.ceil(total / take) },
  }
}

const getById = async (id) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
    include: { user: { select: { id: true, name: true } } },
  })
  if (!transaction) throw new NotFoundError('Transaction not found')
  return transaction
}

const update = async (id, data) => {
  await getById(id) // confirm exists + not deleted
  const { amount, type, category, date, notes } = data

  if (type && !['INCOME', 'EXPENSE'].includes(type)) {
    throw new ValidationError('type must be INCOME or EXPENSE')
  }

  return prisma.transaction.update({
    where: { id },
    data: {
      ...(amount !== undefined && { amount: parseFloat(amount) }),
      ...(type && { type }),
      ...(category && { category }),
      ...(date && { date: new Date(date) }),
      ...(notes !== undefined && { notes }),
    },
  })
}

const softDelete = async (id) => {
  await getById(id) // confirm exists
  return prisma.transaction.update({
    where: { id },
    data: { deletedAt: new Date() },
  })
}

export { create, getAll, getById, update, softDelete }
