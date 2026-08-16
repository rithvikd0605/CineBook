import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const toast = useToast()
  const nav = useNavigate()

  const submit = async e => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { toast('Passwords do not match', 'error'); return }
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', { fullName: form.fullName, email: form.email, password: form.password })
      login({ email: data.email, fullName: data.fullName, role: data.role }, data.token)
      toast('Account created! Welcome 🎉', 'success')
      nav('/events')
    } catch (err) {
      toast(err.response?.data?.message || 'Registration failed', 'error')
    } finally { setLoading(false) }
  }

  const F = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div style={S.wrap}>
      <div className="mesh-bg" />
      <div style={S.card} className="glass-strong">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={S.logo}>🎟️</div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Create your account</h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.9rem' }}>Start booking unforgettable experiences</p>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label>Full name</label>
            <input className="input" required placeholder="John Doe"
              value={form.fullName} onChange={e => F('fullName', e.target.value)} />
          </div>
          <div className="input-group">
            <label>Email address</label>
            <input className="input" type="email" required placeholder="you@example.com"
              value={form.email} onChange={e => F('email', e.target.value)} />
          </div>
          <div className="form-grid">
            <div className="input-group">
              <label>Password</label>
              <input className="input" type="password" required minLength={6} placeholder="••••••••"
                value={form.password} onChange={e => F('password', e.target.value)} />
            </div>
            <div className="input-group">
              <label>Confirm password</label>
              <input className="input" type="password" required placeholder="••••••••"
                value={form.confirmPassword} onChange={e => F('confirmPassword', e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.88rem', color: 'var(--text2)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const S = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 480, borderRadius: 'var(--radius-lg)', padding: 36, boxShadow: 'var(--shadow-lg)' },
  logo: { fontSize: '3rem', marginBottom: 16 },
}
