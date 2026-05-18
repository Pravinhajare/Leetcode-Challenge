const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const challengeController = require('../controllers/challengeController')

router.post('/start', protect, challengeController.startChallenge)
router.get('/current', protect, challengeController.getCurrent)
router.post('/mark-day', protect, challengeController.markDay)
router.get('/calendar', protect, challengeController.getCalendar)

module.exports = router
