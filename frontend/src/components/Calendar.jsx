import React from 'react'
import { motion } from 'framer-motion'

const stateStyles = {
  completed: 'bg-emerald-400 text-slate-950',
  missed: 'bg-rose-500 text-white',
  upcoming: 'bg-slate-700 text-slate-300',
  today: 'ring-2 ring-cyan-400 text-white bg-slate-900'
}

export default function Calendar({ calendar = [] }) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {calendar.map((day, index) => {
        const className = day.completed
          ? stateStyles.completed
          : day.missed
          ? stateStyles.missed
          : day.upcoming
          ? stateStyles.upcoming
          : 'bg-slate-700 text-slate-300'
        return (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            className={`group relative flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold shadow-sm transition ${day.isToday ? stateStyles.today : className}`}
            title={`${day.date} • ${day.completed ? 'Completed' : day.missed ? 'Missed' : 'Upcoming'}`}
          >
            <span>{day.label}</span>
            {day.isToday && <span className="absolute -right-1 -top-1 inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />}
          </motion.div>
        )
      })}
    </div>
  )
}
