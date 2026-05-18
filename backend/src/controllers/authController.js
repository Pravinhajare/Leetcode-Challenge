const prisma = require('../prisma/client')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { jwtSecret } = require('../config')
const { z } = require('zod')

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6)
})

async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body)
    const existing = await prisma.user.findUnique({ where: { email: data.email } })
    if (existing) return res.status(400).json({ message: 'Email already in use' })
    const hashed = await bcrypt.hash(data.password, 10)
    const user = await prisma.user.create({ data: { name: data.name, email: data.email, password: hashed } })
    const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' })
    res.json({ user: { id: user.id, name: user.name, email: user.email }, token })
  } catch (err) { next(err) }
}

const loginSchema = z.object({ email: z.string().email(), password: z.string() })
async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: data.email } })
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })
    const match = await bcrypt.compare(data.password, user.password)
    if (!match) return res.status(400).json({ message: 'Invalid credentials' })
    const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' })
    res.json({ user: { id: user.id, name: user.name, email: user.email }, token })
  } catch (err) { next(err) }
}

async function me(req, res, next) {
  try {
    const { id, name, email, avatar } = req.user
    res.json({ user: { id, name, email, avatar } })
  } catch (err) { next(err) }
}

module.exports = { register, login, me }
