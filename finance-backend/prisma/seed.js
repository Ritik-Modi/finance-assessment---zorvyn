const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { name: 'Admin User', email: 'admin@example.com', password, role: 'ADMIN' },
  })

  await prisma.user.upsert({
    where: { email: 'analyst@example.com' },
    update: {},
    create: { name: 'Analyst User', email: 'analyst@example.com', password, role: 'ANALYST' },
  })

  await prisma.user.upsert({
    where: { email: 'viewer@example.com' },
    update: {},
    create: { name: 'Viewer User', email: 'viewer@example.com', password, role: 'VIEWER' },
  })

  console.log('✅ Seed complete')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
