import prisma from '../prismaClient.js'
import { NotFoundError, ValidationError } from '../utils/errors.js'

const VALID_ROLES = ['VIEWER', 'ANALYST', 'ADMIN']

const getAll = async () => {
  return prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })
}

const getById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  })
  if (!user) throw new NotFoundError('User not found')
  return user
}

const updateRole = async (id, role) => {
  if (!VALID_ROLES.includes(role)) throw new ValidationError(`Role must be one of: ${VALID_ROLES.join(', ')}`)
  await getById(id) // confirm exists
  return prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  })
}

const updateStatus = async (id, isActive) => {
  if (typeof isActive !== 'boolean') throw new ValidationError('isActive must be a boolean')
  await getById(id) // confirm exists
  return prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  })
}

export { getAll, getById, updateRole, updateStatus }
