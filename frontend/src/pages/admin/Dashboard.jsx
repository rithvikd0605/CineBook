import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/client'
import Spinner from '../../components/Spinner'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.analytics().then(r => setData(r.data)).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner center />
  if (error || !data) return (
    <div>
      <div className="alert alert-error">Could not load analytics. {error}</div>
      <div className="alert alert-info">Make sure you are logged in as Admin and the backend is running.</div>
    </div>
  )

  const stats = [
    { label:'Total Events',    value:data.totalEvents,    color:'',       icon:'🎬' },
    { label:'Published',       value:data.publishedEvents,color:'green',  icon:'✅' },
    { label:'Draft',           value:data.draftEvents,    color:'yellow', icon:'📝' },
    { label:'Total Venues',    value:data.totalVenues,    color:'blue',   icon:'🏛️' },
    { label:'Total Shows',     value:data.totalShows,     color:'',       icon:'📅' },
    { label:'Total Bookings',  value:data.totalBookings,  color:'yellow', icon:'🎫' },
    { label:'Confirmed',       value:data.confirmedBookings,color:'green',icon:'✔️' },
    { label:'Revenue',         value:`₹${(data.totalRevenue||0).toLocaleString('en-IN')}`, color:'accent', icon:'💰' },
  ]

  return (
    <div className="fade-in">
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.02em' }}>Dashboard</h2>
        <p style={{ color:'var(--text2)', fontSize:14, marginTop:4 }}>Platform analytics at a glance</p>
      </div>

      <div className="stat-grid" style={{ marginBottom:28 }}>
        {stats.map(s => (
          <div key={s.label} className="glass stat-card">
            <div style={{ fontSize:20, marginBottom:8 }}>{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-value ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {data.topEvents?.length > 0 && (
        <div className="glass" style={{ padding:22, marginBottom:20 }}>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:16 }}>🏆 Top Events</h3>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>Event</th><th>Bookings</th></tr></thead>
              <tbody>
                {data.topEvents.map((ev, i) => (
                  <tr key={i}>
                    <td><span className="badge badge-red">{i+1}</span></td>
                    <td style={{ fontWeight:500 }}>{ev.eventTitle}</td>
                    <td><span className="badge badge-blue">{ev.bookingCount}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="glass" style={{ padding:22 }}>
        <h3 style={{ fontSize:15, fontWeight:700, marginBottom:14 }}>⚡ Quick Actions</h3>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <Link to="/admin/events" className="btn btn-primary">➕ Create Event</Link>
          <Link to="/admin/venues" className="btn btn-secondary">🏛️ Add Venue</Link>
          <Link to="/admin/shows"  className="btn btn-secondary">📅 Schedule Show</Link>
          <Link to="/browse" className="btn btn-ghost">👀 View as User</Link>
        </div>
      </div>
    </div>
  )
}
