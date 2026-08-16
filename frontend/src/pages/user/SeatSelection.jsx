import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/Toast'
import PageWrapper from '../../components/PageWrapper'

const STATUS_STYLE = {
  AVAILABLE: { bg: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: '#34d399', cursor: 'pointer' },
  BOOKED:    { bg: 'rgba(239,68,68,0.15)',  border: '1px solid rgba(239,68,68,0.3)',  color: '#f87171', cursor: 'not-allowed', opacity: 0.5 },
  LOCKED:    { bg: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', color: '#fbbf24', cursor: 'not-allowed', opacity: 0.5 },
  SELECTED:  { bg: 'rgba(139,92,246,0.35)', border: '1px solid var(--accent)',        color: '#c4b5fd', cursor: 'pointer' },
}

export default function SeatSelection() {
  const { id: showId } = useParams()
  const [layout, setLayout] = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const { isLoggedIn } = useAuth()
  const toast = useToast()
  const nav = useNavigate()

  useEffect(() => {
    api.get(`/shows/${showId}/seats`).then(r => setLayout(r.data)).finally(() => setLoading(false))
  }, [showId])

  const toggleSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return
    setSelected(prev => prev?.id === seat.id ? null : seat)
  }

  const confirmBooking = async () => {
    if (!isLoggedIn) { nav('/login'); return }
    if (!selected) { toast('Please select a seat', 'error'); return }
    setBooking(true)
    try {
      const { data } = await api.post('/bookings', { showId: Number(showId), seatId: selected.id })
      toast('Seat reserved! Complete your payment.', 'success')
      nav(`/bookings/${data.id}`)
    } catch (err) {
      toast(err.response?.data?.message || 'Booking failed. Seat may be taken.', 'error')
    } finally { setBooking(false) }
  }

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /><p>Loading seats…</p></div>
  if (!layout) return <div className="loading-center"><p>Show not found</p></div>

  const rows = Object.entries(layout.seatsByRow || {}).sort(([a],[b]) => Number(a)-Number(b))

  return (
    <PageWrapper maxWidth={1000}>
      <div className="mesh-bg" />
      {/* Header */}
      <div className="card" style={{ marginBottom: 24, padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>{layout.eventTitle}</h2>
            <div style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>
              {layout.venueName} · {layout.venueCity} · {new Date(layout.showTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--green)' }}>₹{layout.basePrice}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>{layout.availableSeats} seats left</div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
        {[['AVAILABLE','Available'],['BOOKED','Booked'],['LOCKED','Reserved (Locked)'],['SELECTED','Your Selection']].map(([s,l]) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 20, height: 20, borderRadius: 4, background: STATUS_STYLE[s].bg, border: STATUS_STYLE[s].border }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{l}</span>
          </div>
        ))}
      </div>

      {/* Screen */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ display: 'inline-block', padding: '6px 80px', borderRadius: '8px 8px 0 0',
          background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.4)',
          fontSize: '0.72rem', letterSpacing: '0.15em', color: 'var(--accent)', textTransform: 'uppercase' }}>
          ▲ SCREEN ▲
        </div>
      </div>

      {/* Seat Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', marginBottom: 32 }}>
        {rows.map(([rowNum, seats]) => (
          <div key={rowNum} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ width: 24, textAlign: 'right', fontSize: '0.75rem', color: 'var(--text2)', marginRight: 4 }}>
              {String.fromCharCode(64 + Number(rowNum))}
            </span>
            {seats.map(seat => {
              const isSelected = selected?.id === seat.id
              const st = isSelected ? 'SELECTED' : seat.status
              const style = STATUS_STYLE[st] || STATUS_STYLE.AVAILABLE
              return (
                <div key={seat.id}
                  onClick={() => toggleSeat(seat)}
                  title={`${seat.seatLabel} · ₹${seat.price}`}
                  style={{
                    width: 36, height: 32, borderRadius: '5px 5px 0 0',
                    background: style.bg, border: style.border, color: style.color,
                    cursor: style.cursor, opacity: style.opacity ?? 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.68rem', fontWeight: 600, transition: 'all 0.15s',
                    transform: isSelected ? 'scale(1.1)' : undefined,
                  }}>
                  {seat.seatNumber}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Booking CTA */}
      <div className="glass" style={{ padding: 20, borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        {selected ? (
          <div>
            <div style={{ fontWeight: 700, marginBottom: 2 }}>Seat {selected.seatLabel}</div>
            <div style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>Row {selected.rowNumber}, Seat {selected.seatNumber}</div>
          </div>
        ) : (
          <div style={{ color: 'var(--text2)' }}>👆 Click a green seat to select it</div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: selected ? 'var(--green)' : 'var(--text2)' }}>
              {selected ? `₹${selected.price || layout.basePrice}` : '—'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>total</div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={confirmBooking} disabled={!selected || booking}>
            {booking ? 'Booking…' : 'Confirm & Pay →'}
          </button>
        </div>
      </div>
    </PageWrapper>
  )
}
