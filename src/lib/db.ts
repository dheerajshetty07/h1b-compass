// src/lib/db.ts
// Prisma client singleton for Next.js

import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL
})

// Share one client between all routes in the same process
globalForPrisma.prisma = prisma
