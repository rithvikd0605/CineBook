import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useToast } from '../../components/Toast'
import PageWrapper from '../../components/PageWrapper'

const STATUS_INFO = {
  PENDING:   { badge: 'badge-yellow', icon: '⏳', label: 'Pending Payment' },
  CONFIRMED: { badge: 'badge-green',  icon: '✅', label: 'Confirmed' },
  CANCELLED: { badge: 'badge-red',    icon: '❌', label: 'Cancelled' },
}

export default function BookingDetail() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const toast = useToast()
  const nav = useNavigate()

  const load = () => api.get(`/bookings/${id}`).then(r => setBooking(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [id])

  const pay = async (result) => {
    setProcessing(true)
    try {
      const { data } = await api.post(`/bookings/${id}/pay`, { simulateResult: result })
      setBooking(data)
      toast(result === 'SUCCESS' ? '🎉 Payment successful! Booking confirmed.' : '❌ Payment failed. Booking cancelled.', result === 'SUCCESS' ? 'success' : 'error')
    } catch (err) {
      toast(err.response?.data?.message || 'Payment error', 'error')
    } finally { setProcessing(false) }
  }

  const cancel = async () => {
    setProcessing(true)
    try {
      const { data } = await api.post(`/bookings/${id}/cancel`)
      setBooking(data)
      toast('Booking cancelled.', 'info')
    } catch (err) {
      toast(err.response?.data?.message || 'Cancel failed', 'error')
    } finally { setProcessing(false) }
  }

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /><p>Loading booking…</p></div>
  if (!booking) return <div className="loading-center"><p>Booking not found</p></div>

  const info = STATUS_INFO[booking.status] || STATUS_INFO.PENDING
  const dt = new Date(booking.showTime)

  return (
    <PageWrapper maxWidth={680}>
      <div className="mesh-bg" />
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontSize: '3rem', marginBottom: 8 }}>{info.icon}</div>
        <h1 style={{ marginBottom: 8 }}>{info.label}</h1>
        <span className={`badge ${info.badge}`} style={{ fontSize: '0.82rem' }}>{booking.status}</span>
      </div>

      {/* Booking Card */}
      <div className="glass-strong" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        {/* Ticket stub top */}
        <div style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))', padding: 24 }}>
          <div style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 4 }}>{booking.eventTitle}</div>
          <div style={{ color: 'var(--text2)' }}>{booking.venueName}</div>
        </div>

        {/* Dashed separator */}
        <div style={{ height: 2, background: 'repeating-linear-gradient(90deg, var(--border) 0 8px, transparent 8px 16px)' }} />

        {/* Details */}
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={S.row}><span style={S.label}>Booking Ref</span><span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 700 }}>{booking.bookingReference}</span></div>
          <div style={S.row}><span style={S.label}>Date & Time</span><span>{dt.toLocaleDateString('en-IN', { dateStyle: 'full' })} at {dt.toLocaleTimeString('en-IN', { timeStyle: 'short' })}</span></div>
          <div style={S.row}><span style={S.label}>Seat</span><span style={{ fontWeight: 600 }}>{booking.seatLabel}</span></div>
          <div style={S.row}><span style={S.label}>Amount</span><span style={{ fontWeight: 700, color: 'var(--green)', fontSize: '1.1rem' }}>₹{booking.totalAmount}</span></div>
          {booking.paymentTransactionId && (
            <div style={S.row}><span style={S.label}>Transaction ID</span><span style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text2)' }}>{booking.paymentTransactionId}</span></div>
          )}
          {booking.bookedAt && (
            <div style={S.row}><span style={S.label}>Booked At</span><span style={{ color: 'var(--text2)' }}>{new Date(booking.bookedAt).toLocaleString('en-IN')}</span></div>
          )}
        </div>

        {/* Actions */}
        {booking.status === 'PENDING' && (
          <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="divider" style={{ margin: '0 0 12px' }} />
            <p style={{ fontSize: '0.88rem', color: 'var(--text2)', textAlign: 'center', marginBottom: 4 }}>
              Choose a payment outcome to simulate:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button className="btn btn-success btn-lg" onClick={() => pay('SUCCESS')} disabled={processing}>
                {processing ? '…' : '✅ Pay Successfully'}
              </button>
              <button className="btn btn-danger btn-lg" onClick={() => pay('FAILURE')} disabled={processing}>
                {processing ? '…' : '❌ Simulate Failure'}
              </button>
            </div>
            <button className="btn btn-ghost" onClick={cancel} disabled={processing} style={{ marginTop: 4 }}>
              Cancel Booking
            </button>
          </div>
        )}
        {booking.status === 'CONFIRMED' && (
          <div style={{ padding: '0 24px 24px', textAlign: 'center' }}>
            <div className="divider" style={{ margin: '0 0 16px' }} />
            <p style={{ fontSize: '0.9rem', color: 'var(--text2)', marginBottom: 12 }}>Your booking is confirmed! Enjoy the show 🎉</p>
            <button className="btn btn-ghost" onClick={cancel} disabled={processing}>Cancel Booking</button>
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <button className="btn btn-ghost" onClick={() => nav('/my-bookings')}>← Back to My Bookings</button>
      </div>
    </PageWrapper>
  )
}

const S = {
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' },
  label: { color: 'var(--text2)', fontSize: '0.82rem' },
}
