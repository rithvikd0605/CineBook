import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { showsApi, bookingsApi } from '../api/client'
import Spinner from '../components/Spinner'

const rowLabel = n => String.fromCharCode(64 + Number(n))

// Tier config — visually very distinct
const TIER = {
  RECLINER: { bg: 'rgba(251,191,36,0.18)', border: '1px solid rgba(251,191,36,0.55)', color: '#fbbf24', label: '🛋 Recliner', textColor: '#fbbf24' },
  PREMIUM:  { bg: 'rgba(96,165,250,0.16)',  border: '1px solid rgba(96,165,250,0.5)',  color: '#60a5fa', label: '⭐ Premium',  textColor: '#60a5fa' },
  REGULAR:  { bg: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',color: 'var(--text2)', label: '🪑 Regular', textColor: 'var(--text2)' },
}

const SEAT_STATE = {
  BOOKED:   { bg: 'rgba(40,40,55,0.9)',    border: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.12)', cursor: 'not-allowed' },
  LOCKED:   { bg: 'rgba(245,158,11,0.1)',  border: '1px solid rgba(245,158,11,0.35)', color: '#92400e',                cursor: 'not-allowed' },
  SELECTED: { bg: 'rgba(229,9,20,0.35)',   border: '2px solid var(--accent)',          color: '#fff',                   cursor: 'pointer', boxShadow: '0 0 14px rgba(229,9,20,0.5)' },
}

export default function SeatSelection() {
  const { showId } = useParams()
  const nav = useNavigate()
  const [layout, setLayout]   = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [booking, setBooking]   = useState(false)
  const [error, setError]       = useState('')

  const reload = () => showsApi.seats(showId).then(r => setLayout(r.data))

  useEffect(() => {
    reload().catch(() => nav('/browse')).finally(() => setLoading(false))
  }, [showId])

  const rowKeys = useMemo(() =>
    Object.keys(layout?.seatsByRow || {}).map(Number).sort((a, b) => a - b), [layout])

  // Derive tier from price vs basePrice
  const getTier = (seat) => seat.seatTier || 'REGULAR'

  const handleBook = async () => {
    if (!selected) return
    setBooking(true); setError('')
    try {
      const { data } = await bookingsApi.create({ showId: parseInt(showId), seatId: selected.id })
      // Navigate to payment page
      nav(`/payment/${data.id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Seat may already be taken.')
      setBooking(false)
    }
  }

  if (loading) return <div className="page"><Spinner center /></div>
  if (!layout)  return null

  // Group tiers present in this show
  const tiersPresent = [...new Set(
    Object.values(layout.seatsByRow || {}).flat().map(s => s.seatTier || 'REGULAR')
  )]

  return (
    <div className="page fade-in">
      <div className="container" style={{ paddingTop: 32 }}>
        <div style={{ display: 'flex', gap: 8, fontSize: 12.5, color: 'var(--text3)', marginBottom: 22 }}>
          <Link to="/browse" style={{ color: 'var(--text3)', textDecoration: 'none' }}>Browse</Link>
          <span>/</span>
          <Link to={`/events/${layout.eventId}`} style={{ color: 'var(--text3)', textDecoration: 'none' }}>{layout.eventTitle}</Link>
          <span>/</span>
          <span style={{ color: 'var(--text2)' }}>Select Seat</span>
        </div>

        {/* Show info banner */}
        <div className="glass" style={{ padding: '14px 22px', marginBottom: 22, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{layout.eventTitle}</div>
            <div style={{ color: 'var(--text2)', fontSize: 12.5, marginTop: 2 }}>
              📍 {layout.venueName}{layout.venueCity ? `, ${layout.venueCity}` : ''}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>Date & Time</div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>
              {new Date(layout.showTime).toLocaleDateString('en-IN',{ day:'numeric', month:'short', year:'numeric' })}{' · '}
              {new Date(layout.showTime).toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit' })}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>Available</div>
            <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--green)' }}>{layout.availableSeats}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* Seat Map */}
          <div style={{ flex: '1 1 540px' }}>
            <div className="glass" style={{ padding: '26px 18px' }}>
              {/* Screen */}
              <div style={{ textAlign: 'center', marginBottom: 26 }}>
                <div className="seat-screen-bar" />
                <div className="seat-screen-label">SCREEN</div>
              </div>

              {/* Tier Legend */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                {tiersPresent.map(tier => (
                  <div key={tier} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, padding: '4px 10px',
                    background: TIER[tier]?.bg, border: TIER[tier]?.border, borderRadius: 20, color: TIER[tier]?.textColor }}>
                    {TIER[tier]?.label}
                    {tier !== 'REGULAR' && <span style={{ fontSize: 11, opacity: 0.8 }}>
                      {tier === 'RECLINER' ? '(2x)' : '(1.5x)'}
                    </span>}
                  </div>
                ))}
                {/* State legend */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(255,255,255,0.12)', padding: '4px 10px', background: 'rgba(40,40,55,0.9)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20 }}>
                  Booked
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#92400e', padding: '4px 10px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 20 }}>
                  Locked
                </div>
              </div>

              {/* Grid */}
              <div className="seat-grid">
                {rowKeys.map(rowNum => (
                  <div key={rowNum} className="seat-row">
                    <div className="row-label">{rowLabel(rowNum)}</div>
                    {(layout.seatsByRow[rowNum] || []).map(seat => {
                      const isSel  = selected?.id === seat.id
                      const tier   = getTier(seat)
                      const unavail = seat.status === 'BOOKED' || seat.status === 'LOCKED'

                      let style = {}
                      if (isSel) {
                        style = { background: SEAT_STATE.SELECTED.bg, border: SEAT_STATE.SELECTED.border,
                          color: SEAT_STATE.SELECTED.color, cursor: 'pointer', boxShadow: SEAT_STATE.SELECTED.boxShadow }
                      } else if (seat.status === 'BOOKED') {
                        style = { background: SEAT_STATE.BOOKED.bg, border: SEAT_STATE.BOOKED.border,
                          color: SEAT_STATE.BOOKED.color, cursor: SEAT_STATE.BOOKED.cursor }
                      } else if (seat.status === 'LOCKED') {
                        style = { background: SEAT_STATE.LOCKED.bg, border: SEAT_STATE.LOCKED.border,
                          color: SEAT_STATE.LOCKED.color, cursor: SEAT_STATE.LOCKED.cursor }
                      } else {
                        // Available — use tier color
                        style = { background: TIER[tier]?.bg || TIER.REGULAR.bg,
                          border: TIER[tier]?.border || TIER.REGULAR.border,
                          color: TIER[tier]?.color || TIER.REGULAR.color, cursor: 'pointer' }
                      }

                      return (
                        <button key={seat.id}
                          style={{
                            width: 36, height: 31, borderRadius: '5px 5px 2px 2px',
                            fontSize: 10.5, fontWeight: 700, border: 'none', transition: 'all 0.12s',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transform: isSel ? 'scale(1.15)' : undefined,
                            ...style,
                          }}
                          disabled={unavail}
                          title={`${rowLabel(rowNum)}${seat.seatNumber} · ${tier} · ₹${seat.price}`}
                          onClick={() => !unavail && setSelected(isSel ? null : seat)}>
                          {seat.seatNumber}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary sidebar */}
          <div style={{ flex: '0 0 270px', minWidth: 240 }}>
            <div className="glass" style={{ padding: 22, position: 'sticky', top: 80 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Booking Summary</div>

              {error && <div className="alert alert-error">{error}</div>}

              {selected ? (
                <>
                  {/* Tier badge */}
                  <div style={{ marginBottom: 16, padding: '8px 12px', borderRadius: 8,
                    background: TIER[getTier(selected)]?.bg, border: TIER[getTier(selected)]?.border,
                    color: TIER[getTier(selected)]?.textColor, fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
                    {TIER[getTier(selected)]?.label}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                    {[
                      ['Seat',  <strong style={{ color: 'var(--accent)' }}>{selected.seatLabel}</strong>],
                      ['Row',   `Row ${selected.rowNumber}`],
                      ['Price', <strong style={{ fontSize: 18, color: 'var(--text)' }}>₹{selected.price}</strong>],
                    ].map(([l, v]) => (
                      <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                        <span style={{ color: 'var(--text2)' }}>{l}</span><span>{v}</span>
                      </div>
                    ))}
                    <div className="divider" style={{ margin: '4px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text2)', fontSize: 13.5 }}>Total</span>
                      <span style={{ fontWeight: 800, fontSize: 22, color: 'var(--accent)' }}>₹{selected.price}</span>
                    </div>
                  </div>

                  <button className="btn btn-primary btn-block btn-lg" onClick={handleBook} disabled={booking}>
                    {booking ? <><span className="spinner spinner-sm" />Processing…</> : 'Proceed to Payment →'}
                  </button>
                  <p style={{ fontSize: 11.5, color: 'var(--text3)', textAlign: 'center', marginTop: 10, lineHeight: 1.5 }}>
                    🔒 Payments secured via RabbitMQ queue
                  </p>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text3)' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
                  <div style={{ fontSize: 13.5 }}>Click any available seat to select</div>
                </div>
              )}

              <div className="divider" />

              {/* Seat counts */}
              <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', flexDirection: 'column', gap: 7 }}>
                {[
                  ['Total Seats',  layout.totalCapacity,  ''],
                  ['Available',    layout.availableSeats,  'var(--green)'],
                  ['Booked',       layout.bookedSeats,     'rgba(255,255,255,0.2)'],
                  ...(layout.lockedSeats > 0 ? [['Locked', layout.lockedSeats, 'var(--yellow)']] : [])
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{l}</span>
                    <span style={{ color: c || 'var(--text2)', fontWeight: c ? 600 : 400 }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Tier pricing info */}
              {tiersPresent.length > 1 && (
                <>
                  <div className="divider" />
                  <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>Pricing Tiers</div>
                    {tiersPresent.map(tier => {
                      const mult = tier === 'RECLINER' ? 2 : tier === 'PREMIUM' ? 1.5 : 1
                      const price = (parseFloat(layout.basePrice) * mult).toFixed(0)
                      return (
                        <div key={tier} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: TIER[tier]?.textColor }}>{TIER[tier]?.label}</span>
                          <span style={{ fontWeight: 600, color: TIER[tier]?.textColor }}>₹{price}</span>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
