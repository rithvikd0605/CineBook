import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleLogout = () => { logout(); navigate('/login'); setOpen(false) }
  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">🎬 CineBook</NavLink>

        <div className="navbar-nav">
          <NavLink to="/browse"   className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Browse</NavLink>
          {isLoggedIn && <NavLink to="/bookings" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>My Bookings</NavLink>}
          {isAdmin   && <NavLink to="/admin"     className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Admin</NavLink>}
        </div>

        <div className="navbar-right">
          {!isLoggedIn ? (
            <>
              <NavLink to="/login"    className="btn btn-ghost btn-sm">Login</NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">Sign Up</NavLink>
            </>
          ) : (
            <div className="user-chip" ref={ref} onClick={() => setOpen(p => !p)}>
              <div className="avatar">{initials}</div>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{user?.fullName?.split(' ')[0]}</span>
              {isAdmin && <span className="badge badge-red" style={{ fontSize: 10, padding: '2px 6px' }}>Admin</span>}
              <span style={{ fontSize: 10, color: 'var(--text3)', marginLeft: 2 }}>▾</span>
              {open && (
                <div className="dropdown" onClick={e => e.stopPropagation()}>
                  <div style={{ padding: '8px 13px 6px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.fullName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text3)' }}>{user?.email}</div>
                  </div>
                  <NavLink to="/bookings" className="dropdown-item" onClick={() => setOpen(false)}>🎫 My Bookings</NavLink>
                  {isAdmin && <NavLink to="/admin" className="dropdown-item" onClick={() => setOpen(false)}>⚙️ Admin Panel</NavLink>}
                  <div className="dropdown-divider"/>
                  <button className="dropdown-item danger" onClick={handleLogout}>↩ Sign Out</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
