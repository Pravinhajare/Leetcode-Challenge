import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Calendar from '../components/Calendar'

const presets = [21, 75, 100, 365]

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [challenge, setChallenge] = useState(null)
  const [calendar, setCalendar] = useState([])
  const [selectedDays, setSelectedDays] = useState(21)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const current = await api.get('/challenge/current')
      setChallenge(current.challenge)
      const calendarRes = await api.get('/challenge/calendar')
      setCalendar(calendarRes.calendar)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleStart = async () => {
    setLoading(true)
    try {
      await api.post('/challenge/start', { totalDays: selectedDays })
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to start challenge')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkToday = async () => {
    setLoading(true)
    try {
      await api.post('/challenge/mark-day', { completed: true })
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to mark today')
    } finally {
      setLoading(false)
    }
  }

  const activeStats = challenge?.stats || {}
  const remaining = challenge ? challenge.totalDays - activeStats.completedDays : 0

  return (
    <div className="min-h-screen p-6 bg-slate-950 text-slate-100">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Track your progress</p>
          <h1 className="text-4xl font-semibold">Leetcode Challenge Tracker</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm text-slate-400">Signed in as</p>
            <p className="font-medium">{user?.name}</p>
          </div>
          <button onClick={logout} className="rounded-full border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 transition">Logout</button>
        </div>
      </header>

      {error && <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-100">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)] backdrop-blur-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/75">Challenge studio</p>
                <h2 className="text-2xl font-semibold">Daily streak & habit builder</h2>
              </div>
              <button onClick={handleMarkToday} disabled={!challenge || loading} className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50">
                Mark today complete
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Current streak</p>
                <p className="mt-2 text-3xl font-semibold text-emerald-300">{activeStats.currentStreak ?? 0}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Longest streak</p>
                <p className="mt-2 text-3xl font-semibold text-cyan-300">{activeStats.longestStreak ?? 0}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Completed</p>
                <p className="mt-2 text-3xl font-semibold text-emerald-400">{activeStats.completedDays ?? 0}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Completion</p>
                <p className="mt-2 text-3xl font-semibold text-violet-300">{activeStats.completionPercent ?? 0}%</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur-xl">
            {challenge ? (
              <>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Current challenge</p>
                    <h3 className="text-2xl font-semibold">{challenge.totalDays}-day streak</h3>
                  </div>
                  <div className="rounded-3xl bg-slate-950/75 px-4 py-2 text-sm text-slate-200">
                    {remaining} days remaining
                  </div>
                </div>
                <div className="mt-6 space-y-3 text-slate-300">
                  <p>Started: {new Date(challenge.startDate).toLocaleDateString()}</p>
                  <p>Status: {challenge.status}</p>
                  <p>Missed days: {activeStats.missedDays ?? 0}</p>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-slate-300">Select a preset duration or type a custom challenge length to start tracking your streak.</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {presets.map(days => (
                    <button key={days} onClick={() => setSelectedDays(days)} className={`rounded-3xl border px-4 py-3 text-sm transition ${selectedDays === days ? 'border-cyan-400 bg-cyan-500/10 text-cyan-100' : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-300'}`}>
                      {days} Days
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex-1">
                    <span className="text-sm text-slate-400">Custom days</span>
                    <input value={selectedDays} onChange={e => setSelectedDays(Number(e.target.value))} type="number" min="1" className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-400" />
                  </label>
                  <button onClick={handleStart} disabled={loading || selectedDays < 1} className="rounded-3xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50">Start challenge</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Progress</p>
                <h2 className="text-2xl font-semibold">Streak calendar</h2>
              </div>
              <span className="rounded-full bg-slate-950/70 px-3 py-1 text-sm text-slate-300">Updated live</span>
            </div>
            <div className="mt-6">
              <Calendar calendar={calendar} />
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur-xl">
            <p className="text-sm text-slate-400">Motivation</p>
            <h3 className="mt-3 text-xl font-semibold">Keep your streak alive.</h3>
            <p className="mt-3 text-slate-300">Mark each day complete and watch your progress fill the calendar. Missed days reset the streak, so stay consistent.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
