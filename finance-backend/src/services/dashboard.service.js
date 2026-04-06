import prisma from '../prismaClient.js'

const getSummary = async () => {
  const [incomeData, expenseData, recentTransactions] = await Promise.all([
    prisma.transaction.aggregate({
      where: { type: 'INCOME', deletedAt: null },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.aggregate({
      where: { type: 'EXPENSE', deletedAt: null },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.findMany({
      where: { deletedAt: null },
      orderBy: { date: 'desc' },
      take: 5,
      select: { id: true, amount: true, type: true, category: true, date: true, notes: true },
    }),
  ])

  const totalIncome = parseFloat(incomeData._sum.amount || 0)
  const totalExpense = parseFloat(expenseData._sum.amount || 0)

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
    transactionCount: {
      income: incomeData._count,
      expense: expenseData._count,
      total: incomeData._count + expenseData._count,
    },
    recentTransactions,
  }
}

const getByCategory = async () => {
  const data = await prisma.transaction.groupBy({
    by: ['category', 'type'],
    where: { deletedAt: null },
    _sum: { amount: true },
    _count: true,
    orderBy: { _sum: { amount: 'desc' } },
  })

  return data.map((item) => ({
    category: item.category,
    type: item.type,
    total: parseFloat(item._sum.amount || 0),
    count: item._count,
  }))
}

const getTrends = async (period = 'monthly') => {
  const truncUnit = period === 'weekly' ? 'week' : 'month'

  // Use $queryRawUnsafe so DATE_TRUNC's unit is a literal, not a $n param.
  // truncUnit is safe: it can only ever be 'week' or 'month'.
  const data = await prisma.$queryRawUnsafe(`
    SELECT
      DATE_TRUNC('${truncUnit}', date) AS period,
      type,
      SUM(amount)::float AS total,
      COUNT(*)::int AS count
    FROM "Transaction"
    WHERE "deletedAt" IS NULL
    GROUP BY DATE_TRUNC('${truncUnit}', date), type
    ORDER BY period ASC
  `)

  return data
}

export { getSummary, getByCategory, getTrends }
