const prisma = require('../prisma/client')
const { z } = require('zod')

const startSchema = z.object({ totalDays: z.number().int().min(1), startDate: z.string().optional() })
const markSchema = z.object({ date: z.string().optional(), completed: z.boolean().optional() })

function normalizeLocalDate(value) {
  const date = new Date(value)
  const iso = date.toISOString().slice(0, 10)
  return new Date(`${iso}T00:00:00.000Z`)
}

function formatDay(date) {
  return date.toISOString().slice(0, 10)
}

function buildStats(challenge, progressRecords) {
  const todayKey = formatDay(new Date())
  const progressMap = new Map(progressRecords.map(p => [formatDay(p.date), p]))
  let completedDays = 0
  let missedDays = 0
  let currentStreak = 0
  let longestStreak = 0
  let streak = 0

  for (let i = 0; i < challenge.totalDays; i++) {
    const date = new Date(challenge.startDate)
    date.setDate(date.getDate() + i)
    const dayKey = formatDay(date)
    const record = progressMap.get(dayKey)
    const isPast = dayKey < todayKey
    const isToday = dayKey === todayKey
    const completed = record?.completed || false
    const missed = record?.missed || (!completed && isPast)

    if (completed) {
      completedDays += 1
      streak += 1
      longestStreak = Math.max(longestStreak, streak)
      if (isToday || dayKey === todayKey || !missed) {
        // no-op
      }
    } else {
      if (missed) missedDays += 1
      streak = 0
    }
    if (isToday && completed) currentStreak = streak
    if (!isToday && dayKey < todayKey && completed) currentStreak = streak
  }

  const now = new Date()
  let todayStreak = 0
  for (let i = 0; i < challenge.totalDays; i++) {
    const date = new Date(challenge.startDate)
    date.setDate(date.getDate() + (challenge.totalDays - 1 - i))
    const dayKey = formatDay(date)
    if (dayKey > formatDay(now)) continue
    const record = progressMap.get(dayKey)
    if (record?.completed) {
      todayStreak += 1
    } else {
      break
    }
  }

  return {
    completedDays,
    missedDays,
    longestStreak: Math.max(longestStreak, todayStreak),
    currentStreak: todayStreak,
    completionPercent: challenge.totalDays ? Math.round((completedDays / challenge.totalDays) * 100) : 0,
    remainingDays: Math.max(challenge.totalDays - completedDays, 0)
  }
}

async function startChallenge(req, res, next) {
  try {
    const data = startSchema.parse(req.body)
    const startDate = data.startDate ? normalizeLocalDate(data.startDate) : normalizeLocalDate(new Date())
    const challenge = await prisma.challenge.create({
      data: {
        userId: req.user.id,
        startDate,
        totalDays: data.totalDays
      }
    })
    res.json({ challenge })
  } catch (err) { next(err) }
}

async function getCurrent(req, res, next) {
  try {
    const challenge = await prisma.challenge.findFirst({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { dailyProgress: true }
    })
    if (!challenge) return res.json({ challenge: null })
    const stats = buildStats(challenge, challenge.dailyProgress)
    res.json({ challenge: { ...challenge, stats } })
  } catch (err) { next(err) }
}

async function markDay(req, res, next) {
  try {
    const data = markSchema.parse(req.body)
    const dateKey = data.date ? formatDay(new Date(data.date)) : formatDay(new Date())
    const dayStart = normalizeLocalDate(`${dateKey}T00:00:00.000Z`)
    const challenge = await prisma.challenge.findFirst({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } })
    if (!challenge) return res.status(404).json({ message: 'No active challenge' })
    const record = await prisma.dailyProgress.findFirst({ where: { challengeId: challenge.id, date: dayStart } })
    const completed = data.completed ?? true
    const missed = !completed && dateKey < formatDay(new Date())

    let progress
    if (!record) {
      progress = await prisma.dailyProgress.create({ data: { challengeId: challenge.id, date: dayStart, completed, missed } })
    } else {
      progress = await prisma.dailyProgress.update({ where: { id: record.id }, data: { completed, missed } })
    }

    const challengeWithProgress = await prisma.challenge.findUnique({
      where: { id: challenge.id },
      include: { dailyProgress: true }
    })
    const stats = buildStats(challengeWithProgress, challengeWithProgress.dailyProgress)

    await prisma.challenge.update({ where: { id: challenge.id }, data: { completedDays: stats.completedDays, streakCount: stats.currentStreak, longestStreak: stats.longestStreak } })

    res.json({ progress, stats })
  } catch (err) { next(err) }
}

async function getCalendar(req, res, next) {
  try {
    const challenge = await prisma.challenge.findFirst({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { dailyProgress: true }
    })
    if (!challenge) return res.json({ calendar: [], stats: {} })
    const progressMap = new Map(challenge.dailyProgress.map(p => [formatDay(p.date), p]))
    const todayKey = formatDay(new Date())
    const calendar = []

    for (let i = 0; i < challenge.totalDays; i++) {
      const date = new Date(challenge.startDate)
      date.setDate(date.getDate() + i)
      const dayKey = formatDay(date)
      const record = progressMap.get(dayKey)
      const isPast = dayKey < todayKey
      const isToday = dayKey === todayKey
      const completed = record?.completed || false
      const missed = record?.missed || (!completed && isPast)
      const upcoming = !completed && !missed && !isPast

      calendar.push({
        date: dayKey,
        label: date.getDate(),
        completed,
        missed,
        upcoming,
        isToday
      })
    }

    const stats = buildStats(challenge, challenge.dailyProgress)
    res.json({ calendar, stats })
  } catch (err) { next(err) }
}

module.exports = { startChallenge, getCurrent, markDay, getCalendar }
