const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/authRoutes')
const challengeRoutes = require('./routes/challengeRoutes')
const { errorHandler } = require('./middleware/errorMiddleware')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/challenge', challengeRoutes)

app.use(errorHandler)

module.exports = app
