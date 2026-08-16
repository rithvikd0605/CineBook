import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const toast = useToast()
  const nav = useNavigate()

  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login({ email: data.email, fullName: data.fullName, role: data.role }, data.token)
      toast('Welcome back, ' + data.fullName + '! 🎬', 'success')
      nav(data.role === 'ADMIN' ? '/admin' : '/events')
    } catch (err) {
      toast(err.response?.data?.message || 'Invalid email or password', 'error')
    } finally { setLoading(false) }
  }

  return (
    <div style={S.wrap}>
      <div className="mesh-bg" />
      <div style={S.card} className="glass-strong">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={S.logo}>🎬</div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Welcome back</h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.9rem' }}>Sign in to book your experience</p>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label>Email address</label>
            <input className="input" type="email" required placeholder="you@example.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input className="input" type="password" required placeholder="••••••••"
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <button className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={S.divider}><span>Demo accounts</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" style={{ flexDirection: 'column', padding: '10px', gap: 2 }}
            onClick={() => setForm({ email: 'admin@ticketbooking.com', password: 'Admin@1234' })}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>ADMIN</span>
            <span style={{ fontSize: '0.78rem' }}>admin@ticketbooking.com</span>
          </button>
          <button className="btn btn-ghost btn-sm" style={{ flexDirection: 'column', padding: '10px', gap: 2 }}
            onClick={() => setForm({ email: 'user@ticketbooking.com', password: 'User@1234' })}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>USER</span>
            <span style={{ fontSize: '0.78rem' }}>user@ticketbooking.com</span>
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.88rem', color: 'var(--text2)' }}>
          No account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create one free</Link>
        </p>
      </div>
    </div>
  )
}

const S = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 440, borderRadius: 'var(--radius-lg)', padding: 36, boxShadow: 'var(--shadow-lg)' },
  logo: { fontSize: '3rem', marginBottom: 16 },
  divider: {
    position: 'relative', textAlign: 'center', margin: '24px 0',
    '::before': { content: '""', position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'var(--border)' },
  },
}
