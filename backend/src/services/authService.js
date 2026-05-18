const prisma = require('../prisma/client')

async function getUserByEmail(email) {
  return prisma.user.findUnique({ where: { email } })
}

module.exports = { getUserByEmail }
