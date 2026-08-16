import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { eventsApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

const TYPE_ICONS = { MOVIE:'🎬', CONCERT:'🎵', SPORTS:'⚽', THEATRE:'🎭', OTHER:'✨' }
const ST_CLS     = { PUBLISHED:'badge-green', DRAFT:'badge-gray', CANCELLED:'badge-red' }

function fmtDate(iso) {
  const d = new Date(iso)
  return { date: d.toLocaleDateString('en-IN',{ weekday:'short', day:'numeric', month:'short', year:'numeric' }),
           time: d.toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit' }) }
}

export default function EventDetail() {
  const { id } = useParams()
  const { isLoggedIn } = useAuth()
  const nav = useNavigate()
  const [event, setEvent] = useState(null)
  const [showList, setShowList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([eventsApi.get(id), eventsApi.shows(id)])
      .then(([e, s]) => { setEvent(e.data); setShowList(s.data) })
      .catch(() => nav('/browse'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="page"><Spinner center /></div>
  if (!event)  return null

  return (
    <div className="page fade-in">
      <div className="container" style={{ paddingTop: 32 }}>
        {/* Breadcrumb */}
        <div style={{ display:'flex', gap:8, fontSize:12.5, color:'var(--text3)', marginBottom:24 }}>
          <Link to="/browse" style={{ color:'var(--text3)', textDecoration:'none' }}>Browse</Link>
          <span>/</span>
          <span style={{ color:'var(--text2)' }}>{event.title}</span>
        </div>

        {/* Hero card */}
        <div className="glass" style={{ padding:28, marginBottom:32 }}>
          <div style={{ display:'flex', gap:28, flexWrap:'wrap' }}>
            <div style={{ flexShrink:0, width:160 }}>
              <div style={{ borderRadius:12, overflow:'hidden', background:'var(--bg2)', aspectRatio:'2/3', display:'flex', alignItems:'center', justifyContent:'center' }}>
                {event.posterUrl
                  ? <img src={event.posterUrl} alt={event.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e => e.target.style.display='none'} />
                  : <div style={{ fontSize:44, opacity:.3 }}>{TYPE_ICONS[event.eventType]||'🎬'}</div>
                }
              </div>
            </div>
            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
                <span className={`badge ${ST_CLS[event.status]||'badge-gray'}`}>{event.status}</span>
                <span className="badge badge-gray">{event.eventType}</span>
              </div>
              <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.025em', marginBottom:12, lineHeight:1.2 }}>{event.title}</h1>
              <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:14 }}>
                {event.language    && <span className="tag">🌐 {event.language}</span>}
                {event.genre       && <span className="tag">🎭 {event.genre}</span>}
                {event.durationMins && <span className="tag">⏱ {event.durationMins} min</span>}
              </div>
              {event.description && (
                <p style={{ color:'var(--text2)', lineHeight:1.7, maxWidth:560, fontSize:14 }}>{event.description}</p>
              )}
              <div style={{ marginTop:16, fontSize:13.5, color:'var(--accent)', fontWeight:600 }}>
                {showList.length} upcoming show{showList.length !== 1 ? 's' : ''} available
              </div>
            </div>
          </div>
        </div>

        {/* Shows */}
        <h2 style={{ fontSize:18, fontWeight:700, marginBottom:18 }}>Available Shows</h2>
        {showList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <div className="empty-title">No upcoming shows</div>
            <div className="empty-desc">Check back later for scheduled times.</div>
          </div>
        ) : (
          <div className="grid-2">
            {showList.map(show => {
              const { date, time } = fmtDate(show.showTime)
              const bookable = show.status === 'SCHEDULED' && (show.availableSeats ?? 0) > 0
              return (
                <div key={show.id} className="glass" style={{ padding:22 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:15 }}>{date}</div>
                      <div style={{ fontSize:22, fontWeight:800, color:'var(--accent)', marginTop:2 }}>{time}</div>
                    </div>
                    <span className={`badge ${show.status === 'SCHEDULED' ? 'badge-green' : show.status === 'SOLD_OUT' ? 'badge-red' : 'badge-gray'}`}>{show.status}</span>
                  </div>
                  <div style={{ color:'var(--text2)', fontSize:13, marginBottom:16 }}>
                    📍 {show.venue?.name}{show.venue?.city ? `, ${show.venue.city}` : ''}
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:16 }}>
                    <div>
                      <div style={{ fontSize:11, color:'var(--text3)', marginBottom:2 }}>Price per seat</div>
                      <div style={{ fontSize:20, fontWeight:800 }}>₹{show.basePrice}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:11, color:'var(--text3)', marginBottom:2 }}>Seats left</div>
                      <div style={{ fontWeight:700, color: (show.availableSeats??0) < 10 ? 'var(--yellow)' : 'var(--green)' }}>
                        {show.availableSeats ?? '—'}
                      </div>
                    </div>
                  </div>
                  {bookable
                    ? isLoggedIn
                      ? <Link to={`/shows/${show.id}/seats`} className="btn btn-primary btn-block">Select Seats →</Link>
                      : <Link to="/login" className="btn btn-secondary btn-block">Login to Book</Link>
                    : <button className="btn btn-ghost btn-block" disabled>
                        {show.status === 'SOLD_OUT' ? '🚫 Sold Out' : show.status}
                      </button>
                  }
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
