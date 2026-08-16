import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { eventsApi } from '../api/client'
import Spinner from '../components/Spinner'

const TYPE_COLORS = { MOVIE:'badge-red', CONCERT:'badge-purple', SPORTS:'badge-blue', THEATRE:'badge-green', OTHER:'badge-gray' }
const TYPE_ICONS  = { MOVIE:'🎬', CONCERT:'🎵', SPORTS:'⚽', THEATRE:'🎭', OTHER:'✨' }
const ALL_TYPES   = ['ALL','MOVIE','CONCERT','SPORTS','THEATRE','OTHER']

export default function Browse() {
  const [all, setAll]         = useState([])
  const [shown, setShown]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [type, setType]       = useState('ALL')

  useEffect(() => {
    eventsApi.list().then(r => { setAll(r.data); setShown(r.data) }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let res = all
    if (type !== 'ALL') res = res.filter(e => e.eventType === type)
    if (search.trim())  res = res.filter(e => e.title.toLowerCase().includes(search.toLowerCase()) || (e.genre||'').toLowerCase().includes(search.toLowerCase()))
    setShown(res)
  }, [search, type, all])

  return (
    <div className="page fade-in">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title" style={{ background:'linear-gradient(135deg,#fff,rgba(255,255,255,0.7))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            Now Showing
          </h1>
          <p className="page-subtitle">Movies, concerts, sports & more — book before it's gone</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <input className="input" placeholder="🔍  Search events…" value={search}
            onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ALL_TYPES.map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`btn btn-sm ${type === t ? 'btn-primary' : 'btn-ghost'}`}>
                {t === 'ALL' ? 'All' : `${TYPE_ICONS[t]} ${t.charAt(0) + t.slice(1).toLowerCase()}`}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Spinner center /> : shown.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎭</div>
            <div className="empty-title">No events found</div>
            <div className="empty-desc">Try a different search term or filter.</div>
          </div>
        ) : (
          <div className="grid-3">
            {shown.map(ev => (
              <Link key={ev.id} to={`/events/${ev.id}`} className="movie-card">
                <div className="movie-poster">
                  {ev.posterUrl
                    ? <img src={ev.posterUrl} alt={ev.title} onError={e => { e.target.style.display='none' }} />
                    : <div className="movie-poster-placeholder">{TYPE_ICONS[ev.eventType]||'🎬'}</div>
                  }
                  <div style={{ position: 'absolute', top: 10, left: 10 }}>
                    <span className={`badge ${TYPE_COLORS[ev.eventType]||'badge-gray'}`}>{ev.eventType}</span>
                  </div>
                </div>
                <div className="movie-info">
                  <div className="movie-title">{ev.title}</div>
                  <div className="movie-meta">{[ev.language, ev.genre, ev.durationMins ? ev.durationMins+'min' : null].filter(Boolean).join(' · ')}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
