import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const fill = (email, password) => setForm({ email, password })

  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const { data } = await authApi.login(form)
      login({ email: data.email, fullName: data.fullName, role: data.role }, data.token)
      nav(data.role === 'ADMIN' ? '/admin' : '/browse')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(229,9,20,0.07) 0%, transparent 70%)' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="glass-strong fade-in" style={{ padding: '40px 36px' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🎬</div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>Welcome back</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Sign in to your CineBook account</p>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="form-group" style={{ marginBottom: 22 }}>
              <label className="form-label">Password</label>
              <input type="password" className="input" placeholder="••••••••" value={form.password} onChange={set('password')} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm"/>Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, padding: 16, background: 'rgba(255,255,255,0.025)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Quick Demo Login</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => fill('admin@ticketbooking.com', 'Admin@1234')}>
                👑 Admin
              </button>
              <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => fill('user@ticketbooking.com', 'User@1234')}>
                👤 User
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13.5, color: 'var(--text2)' }}>
            No account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
