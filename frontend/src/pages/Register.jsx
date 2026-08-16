import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const { data } = await authApi.register(form)
      login({ email: data.email, fullName: data.fullName, role: data.role }, data.token)
      nav('/browse')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '88px 20px 40px',
      background: 'radial-gradient(ellipse 60% 50% at 70% 80%, rgba(139,92,246,0.06) 0%, transparent 60%)' }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div className="glass-strong fade-in" style={{ padding: '40px 36px' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🎟️</div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>Create account</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Start booking amazing experiences today</p>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-group"><label className="form-label">Full Name</label>
              <input className="input" placeholder="John Doe" value={form.fullName} onChange={set('fullName')} required /></div>
            <div className="form-group"><label className="form-label">Email Address</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label className="form-label">Password</label>
                <input type="password" className="input" placeholder="Min 8 chars" value={form.password} onChange={set('password')} required minLength={8} /></div>
              <div className="form-group"><label className="form-label">Phone</label>
                <input className="input" placeholder="10-digit" value={form.phone} onChange={set('phone')} required pattern="[0-9]{10}" /></div>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? <><span className="spinner spinner-sm"/>Creating…</> : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13.5, color: 'var(--text2)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
