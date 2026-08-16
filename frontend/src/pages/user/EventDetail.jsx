import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/axios'
import PageWrapper from '../../components/PageWrapper'

export default function EventDetail() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get(`/events/${id}`), api.get(`/events/${id}/shows`)])
      .then(([ev, sh]) => { setEvent(ev.data); setShows(sh.data) })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /><p>Loading event…</p></div>
  if (!event) return <div className="loading-center"><p>Event not found</p></div>

  const TYPE_ICONS = { MOVIE: '🎬', CONCERT: '🎵', SPORTS: '⚽', THEATRE: '🎭', OTHER: '✨' }
  const icon = TYPE_ICONS[event.eventType] || '✨'

  return (
    <PageWrapper>
      <div className="mesh-bg" />
      {/* Hero */}
      <div style={S.hero} className="glass">
        <div style={S.heroLeft}>
          <div style={S.poster}>
            {event.posterUrl
              ? <img src={event.posterUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} onError={e => e.target.style.display='none'} />
              : <div style={S.posterPlaceholder}>{icon}</div>
            }
          </div>
        </div>
        <div style={S.heroRight}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <span className="badge badge-purple">{icon} {event.eventType}</span>
            {event.genre    && <span className="badge badge-cyan">{event.genre}</span>}
            {event.language && <span className="badge badge-gray">{event.language}</span>}
          </div>
          <h1 style={{ marginBottom: 16 }}>{event.title}</h1>
          <p style={{ marginBottom: 20, lineHeight: 1.7, color: 'var(--text2)' }}>{event.description || 'No description available.'}</p>
          {event.durationMins && (
            <div style={S.metaRow}><span style={S.metaIcon}>⏱</span><span>{event.durationMins} minutes</span></div>
          )}
          <div style={{ marginTop: 24 }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--accent)', fontWeight: 600 }}>
              {shows.length} upcoming show{shows.length !== 1 ? 's' : ''} available
            </span>
          </div>
        </div>
      </div>

      {/* Shows */}
      <div style={{ marginTop: 40 }}>
        <h2 style={{ marginBottom: 20 }}>Available Shows</h2>
        {shows.length === 0 ? (
          <div className="empty-state card"><div className="empty-icon">📅</div><p>No upcoming shows scheduled yet.</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {shows.map(show => <ShowCard key={show.id} show={show} />)}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}

function ShowCard({ show }) {
  const dt = new Date(show.showTime)
  const isBookable = show.status === 'SCHEDULED' && (show.availableSeats ?? 0) > 0

  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>
          {dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
        <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '1.1rem' }}>
          {dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 160 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text2)', marginBottom: 2 }}>Venue</div>
        <div style={{ fontWeight: 600 }}>{show.venue?.name || 'TBA'}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{show.venue?.city}</div>
      </div>
      <div style={{ textAlign: 'center', minWidth: 100 }}>
        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--green)' }}>
          ₹{show.basePrice}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>per seat</div>
      </div>
      <div style={{ textAlign: 'center', minWidth: 100 }}>
        <div style={{ fontWeight: 600 }}>{show.availableSeats ?? '—'}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>seats left</div>
      </div>
      <div>
        {isBookable
          ? <Link to={`/shows/${show.id}/seats`} className="btn btn-primary">Select Seats →</Link>
          : <span className={`badge badge-${show.status === 'SOLD_OUT' ? 'red' : 'yellow'}`}>{show.status}</span>
        }
      </div>
    </div>
  )
}

const S = {
  hero: { display: 'flex', gap: 32, padding: 32, borderRadius: 'var(--radius-lg)', flexWrap: 'wrap' },
  heroLeft: { flexShrink: 0 },
  heroRight: { flex: 1, minWidth: 280 },
  poster: {
    width: 200, height: 280, borderRadius: 12, overflow: 'hidden',
    background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))',
  },
  posterPlaceholder: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' },
  metaRow: { display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text2)', fontSize: '0.9rem', marginBottom: 8 },
  metaIcon: { fontSize: '1.1rem' },
}
