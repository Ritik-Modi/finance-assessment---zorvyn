import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../prismaClient.js'
import { ValidationError, UnauthorizedError, ConflictError } from '../utils/errors.js'

const register = async ({ name, email, password, role }) => {
  if (!name || !email || !password) throw new ValidationError('Name, email and password are required')

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new ConflictError('Email already in use')

  const hashed = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: role || 'VIEWER' },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  })

  return user
}

const login = async ({ email, password }) => {
  if (!email || !password) throw new ValidationError('Email and password are required')

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new UnauthorizedError('Invalid email or password')
  if (!user.isActive) throw new UnauthorizedError('Account is deactivated')

  const isMatch = await bcrypt.compare(password, user.password)
  if (!isMatch) throw new UnauthorizedError('Invalid email or password')

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  }
}

export { register, login }
