import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import PageWrapper from '../../components/PageWrapper'

const TYPE_ICONS = { MOVIE: '🎬', CONCERT: '🎵', SPORTS: '⚽', THEATRE: '🎭', OTHER: '✨' }
const TYPES = ['ALL', 'MOVIE', 'CONCERT', 'SPORTS', 'THEATRE', 'OTHER']

export default function Events() {
  const [events, setEvents] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('ALL')

  useEffect(() => {
    api.get('/events').then(r => { setEvents(r.data); setFiltered(r.data) }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let res = events
    if (type !== 'ALL') res = res.filter(e => e.eventType === type)
    if (search.trim()) res = res.filter(e => e.title.toLowerCase().includes(search.toLowerCase()))
    setFiltered(res)
  }, [search, type, events])

  return (
    <PageWrapper>
      <div className="mesh-bg" />
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 48, paddingTop: 24 }}>
        <h1 style={{ marginBottom: 12 }}>
          Discover <span className="gradient-text">Amazing Events</span>
        </h1>
        <p style={{ maxWidth: 520, margin: '0 auto', color: 'var(--text2)', fontSize: '1rem' }}>
          Movies, concerts, sports, theatre — book your seat before it's gone.
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="input" placeholder="🔍  Search events…" style={{ maxWidth: 320 }}
          value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`btn btn-sm ${type === t ? 'btn-primary' : 'btn-ghost'}`}>
              {t === 'ALL' ? 'All' : (TYPE_ICONS[t] + ' ' + t.charAt(0) + t.slice(1).toLowerCase())}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /><p>Loading events…</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🎭</div><p>No events found. Try adjusting your filters.</p></div>
      ) : (
        <div style={S.grid}>
          {filtered.map(ev => <EventCard key={ev.id} event={ev} />)}
        </div>
      )}
    </PageWrapper>
  )
}

function EventCard({ event }) {
  const icon = TYPE_ICONS[event.eventType] || '✨'
  return (
    <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
      <div className="card card-hover" style={S.card}>
        {/* Poster */}
        <div style={S.poster}>
          {event.posterUrl
            ? <img src={event.posterUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display='none' }} />
            : <div style={S.posterPlaceholder}>{icon}</div>
          }
          <div style={S.posterOverlay} />
          <span className="badge badge-purple" style={{ position: 'absolute', top: 12, right: 12 }}>
            {icon} {event.eventType}
          </span>
        </div>
        {/* Body */}
        <div style={{ padding: '16px 0 0' }}>
          <h3 style={{ marginBottom: 8, lineHeight: 1.3 }}>{event.title}</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text2)', lineHeight: 1.5, marginBottom: 12,
            overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {event.description || 'No description available.'}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {event.genre    && <span className="badge badge-cyan">{event.genre}</span>}
            {event.language && <span className="badge badge-gray">{event.language}</span>}
            {event.durationMins && <span className="badge badge-gray">⏱ {event.durationMins} min</span>}
          </div>
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>Tap to explore shows →</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>Book Now</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

const S = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  card: { cursor: 'pointer', height: '100%' },
  poster: {
    height: 200, borderRadius: 10, overflow: 'hidden', position: 'relative',
    background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2))',
  },
  posterPlaceholder: {
    width: '100%', height: '100%', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '4rem',
    background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.1))',
  },
  posterOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%',
    background: 'linear-gradient(transparent, rgba(6,6,15,0.8))',
  },
}
