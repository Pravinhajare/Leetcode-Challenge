const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.user.upsert({
    where: { email: 'demo@user.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@user.com',
      password: '$2b$10$abcdefghijklmnopqrstuv' // placeholder hashed
    }
  })
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
