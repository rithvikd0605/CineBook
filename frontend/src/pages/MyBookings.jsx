import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookingsApi } from '../api/client'
import Spinner from '../components/Spinner'

const ST = {
  CONFIRMED:{ cls:'badge-green', label:'Confirmed', bar:'var(--green)' },
  PENDING:  { cls:'badge-yellow',label:'Pending',   bar:'var(--yellow)' },
  CANCELLED:{ cls:'badge-gray',  label:'Cancelled', bar:'var(--text3)' },
}

function fmtDT(iso) {
  const d = new Date(iso)
  return {
    date: d.toLocaleDateString('en-IN',{ day:'numeric', month:'short', year:'numeric' }),
    time: d.toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit' })
  }
}

export default function MyBookings() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const [msg, setMsg] = useState({ text:'', ok:true })

  const load = () => { setLoading(true); bookingsApi.mine().then(r => setData(r.data)).finally(() => setLoading(false)) }
  useEffect(load, [])

  const cancel = async id => {
    setCancelling(id); setMsg({ text:'', ok:true })
    try {
      await bookingsApi.cancel(id)
      setMsg({ text:'Booking cancelled successfully.', ok:true })
      load()
    } catch (err) { setMsg({ text: err.response?.data?.message || 'Could not cancel.', ok:false }) }
    finally { setCancelling(null) }
  }

  return (
    <div className="page fade-in">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">🎫 My Bookings</h1>
          <p className="page-subtitle">All your ticket reservations in one place</p>
        </div>

        {msg.text && <div className={`alert ${msg.ok ? 'alert-success' : 'alert-error'}`} style={{ marginBottom:20 }}>{msg.text}</div>}

        {loading ? <Spinner center /> : data.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎟️</div>
            <div className="empty-title">No bookings yet</div>
            <div className="empty-desc">
              <Link to="/browse" style={{ color:'var(--accent)' }}>Browse events</Link> and book your first experience!
            </div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {data.map(b => {
              const st = ST[b.status] || ST.CANCELLED
              const { date, time } = fmtDT(b.showTime)
              return (
                <div key={b.id} className="glass" style={{ padding:'20px 22px', overflow:'hidden', position:'relative' }}>
                  {/* Status accent bar */}
                  <div style={{ position:'absolute', left:0, top:0, bottom:0, width:4, background:st.bar, borderRadius:'var(--r-lg) 0 0 var(--r-lg)' }}/>
                  <div style={{ display:'flex', gap:18, flexWrap:'wrap', alignItems:'flex-start', paddingLeft:10 }}>
                    <div style={{ flex:1, minWidth:200 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8, marginBottom:10 }}>
                        <h3 style={{ fontSize:16, fontWeight:700 }}>{b.eventTitle}</h3>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                      </div>
                      <div style={{ display:'flex', gap:16, flexWrap:'wrap', fontSize:13, color:'var(--text2)', marginBottom:12 }}>
                        <span>📍 {b.venueName}</span>
                        <span>📅 {date}</span>
                        <span>⏰ {time}</span>
                        <span>💺 <strong style={{ color:'var(--text)' }}>{b.seatLabel}</strong></span>
                        <span>💰 <strong style={{ color:'var(--accent)' }}>₹{b.totalAmount}</strong></span>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, flexWrap:'wrap' }}>
                        <code style={{ fontSize:12, color:'var(--text3)', background:'rgba(255,255,255,0.04)', padding:'3px 9px', borderRadius:6, border:'1px solid var(--border)' }}>
                          {b.bookingReference}
                        </code>
                        {b.status !== 'CANCELLED' && (
                          <button className="btn btn-danger btn-sm" onClick={() => cancel(b.id)} disabled={cancelling === b.id}>
                            {cancelling === b.id ? 'Cancelling…' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
