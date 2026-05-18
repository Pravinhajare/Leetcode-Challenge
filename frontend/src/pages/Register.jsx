import React, { useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuth()
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const res = await api.post('/auth/register', { name, email, password })
      login(res.user, res.token)
    } catch (err) { setError(err.message || 'Registration failed') }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700 text-white">
      <form onSubmit={handleSubmit} className="bg-white/5 p-8 rounded-lg w-96 backdrop-blur">
        <h2 className="text-2xl font-semibold mb-4">Register</h2>
        {error && <div className="text-red-400 mb-2">{error}</div>}
        <input className="w-full p-2 mb-3 rounded bg-white/5" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full p-2 mb-3 rounded bg-white/5" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input type="password" className="w-full p-2 mb-3 rounded bg-white/5" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full py-2 bg-blue-500 rounded">Create account</button>
      </form>
    </div>
  )
}
