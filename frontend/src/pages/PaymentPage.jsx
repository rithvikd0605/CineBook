import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { bookingsApi } from '../api/client'

const STEPS = [
  { id: 'securing',   label: 'Securing your seat',       icon: '🔐', ms: 900  },
  { id: 'verifying',  label: 'Verifying booking details', icon: '📋', ms: 700  },
  { id: 'processing', label: 'Processing payment',        icon: '💳', ms: 1200 },
  { id: 'confirming', label: 'Confirming reservation',    icon: '✅', ms: 600  },
]

export default function PaymentPage() {
  const { id } = useParams()
  const nav = useNavigate()

  const [booking, setBooking]     = useState(null)
  const [loading, setLoading]     = useState(true)
  const [phase, setPhase]         = useState('idle')   // idle | paying | polling | done | failed
  const [stepIdx, setStepIdx]     = useState(-1)
  const [result, setResult]       = useState(null)     // booking after payment
  const pollingRef                = useRef(null)

  // Load booking on mount
  useEffect(() => {
    bookingsApi.get(id)
      .then(r => setBooking(r.data))
      .catch(() => nav('/bookings'))
      .finally(() => setLoading(false))
    return () => clearInterval(pollingRef.current)
  }, [id])

  const runSteps = (onDone) => {
    let idx = 0
    setStepIdx(0)
    const next = () => {
      if (idx >= STEPS.length - 1) { onDone(); return }
      idx++
      setStepIdx(idx)
      setTimeout(next, STEPS[idx].ms)
    }
    setTimeout(next, STEPS[0].ms)
  }

  const pollForStatus = () => {
    setPhase('polling')
    let attempts = 0
    pollingRef.current = setInterval(async () => {
      attempts++
      try {
        const { data } = await bookingsApi.get(id)
        if (data.status !== 'PENDING' || attempts >= 8) {
          clearInterval(pollingRef.current)
          setResult(data)
          setPhase(data.status === 'CONFIRMED' ? 'done' : 'failed')
        }
      } catch {
        if (attempts >= 8) { clearInterval(pollingRef.current); setPhase('failed') }
      }
    }, 1200)
  }

  const handlePay = () => {
    setPhase('paying')
    // Trigger payment simulation via RabbitMQ
    bookingsApi.pay(id, 'SUCCESS').catch(() => {})
    // Animate steps, then poll
    runSteps(() => pollForStatus())
  }

  const handleFailure = async () => {
    setPhase('paying')
    bookingsApi.pay(id, 'FAILURE').catch(() => {})
    runSteps(() => pollForStatus())
  }

  if (loading || !booking) {
    return (
      <div style={S.shell}>
        <div className="spinner" style={{ width: 44, height: 44 }} />
      </div>
    )
  }

  const dt = new Date(booking.showTime)
  const isPaying = phase === 'paying' || phase === 'polling'

  return (
    <div style={S.shell}>
      <div className="mesh-bg" />

      <div style={S.card} className="glass-strong">

        {/* ── IDLE: pre-payment ── */}
        {phase === 'idle' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ fontSize: 42, marginBottom: 10 }}>🎟️</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Complete Your Booking</h1>
              <p style={{ color: 'var(--text2)', fontSize: 14 }}>Review details and confirm payment</p>
            </div>

            {/* Ticket stub */}
            <div style={S.ticket}>
              <div style={S.ticketTop}>
                <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 4 }}>{booking.eventTitle}</div>
                <div style={{ color: 'var(--text2)', fontSize: 13 }}>📍 {booking.venueName}</div>
              </div>
              <div style={S.ticketDash} />
              <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['🗓 Date',    dt.toLocaleDateString('en-IN',{ weekday:'long', day:'numeric', month:'long', year:'numeric' })],
                  ['⏰ Time',    dt.toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit' })],
                  ['💺 Seat',    booking.seatLabel],
                  ['🏷 Ref',     booking.bookingReference],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                    <span style={{ color: 'var(--text2)' }}>{l}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
                <div style={S.ticketDash} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text2)', fontSize: 13 }}>Total Amount</span>
                  <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>₹{booking.totalAmount}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <button className="btn btn-primary btn-block btn-lg" onClick={handlePay}>
                💳 Pay ₹{booking.totalAmount} Now
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-ghost" style={{ flex: 1, fontSize: 12.5 }} onClick={handleFailure}>
                  Test Failure
                </button>
                <button className="btn btn-ghost" style={{ flex: 1, fontSize: 12.5 }} onClick={() => nav('/bookings')}>
                  Pay Later
                </button>
              </div>
            </div>

            <div style={{ marginTop: 16, textAlign: 'center', fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
              🔒 Secured with 256-bit encryption · Processed via RabbitMQ
            </div>
          </>
        )}

        {/* ── PAYING / POLLING: animated steps ── */}
        {isPaying && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{ fontSize: 42, marginBottom: 16, animation: 'pulse 1.2s ease infinite' }}>
              {stepIdx >= 0 && stepIdx < STEPS.length ? STEPS[stepIdx].icon : '⚙️'}
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
              {phase === 'polling' ? 'Confirming with server…' :
               stepIdx >= 0 ? STEPS[stepIdx].label : 'Initiating…'}
            </h2>
            <p style={{ color: 'var(--text2)', fontSize: 13.5, marginBottom: 28 }}>
              {phase === 'polling' ? 'Your payment is being processed via RabbitMQ' : 'Please wait, do not close this page'}
            </p>

            {/* Step progress */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28 }}>
              {STEPS.map((s, i) => {
                const done    = i < stepIdx || phase === 'polling'
                const current = i === stepIdx && phase === 'paying'
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12,
                    opacity: i > stepIdx && phase === 'paying' ? 0.35 : 1, transition: 'opacity 0.3s' }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700, transition: 'all 0.3s',
                      background: done ? 'rgba(34,197,94,0.25)' : current ? 'rgba(229,9,20,0.25)' : 'rgba(255,255,255,0.06)',
                      border: `1px solid ${done ? 'rgba(34,197,94,0.5)' : current ? 'rgba(229,9,20,0.5)' : 'var(--border)'}`,
                      color: done ? 'var(--green)' : current ? 'var(--accent)' : 'var(--text3)',
                    }}>
                      {done ? '✓' : current ? <span style={{ animation: 'spin 1s linear infinite', display: 'block' }}>◌</span> : i + 1}
                    </div>
                    <span style={{ fontSize: 13.5, color: done ? 'var(--green)' : current ? 'var(--text)' : 'var(--text2)', fontWeight: current ? 600 : 400 }}>
                      {s.label}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Animated progress bar */}
            <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 2,
                background: 'linear-gradient(90deg, var(--accent), #ff6b6b)',
                width: phase === 'polling' ? '95%' : `${Math.round(((stepIdx + 1) / STEPS.length) * 85)}%`,
                transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        )}

        {/* ── DONE: success ── */}
        {phase === 'done' && result && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 12, animation: 'bounceIn 0.5s' }}>🎉</div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--green)', marginBottom: 6 }}>Booking Confirmed!</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>
              Your seat is locked in. See you at the show!
            </p>
            <div style={S.ticket}>
              <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 16, textAlign: 'center', color: 'var(--green)' }}>
                  ✅ CONFIRMED
                </div>
                <div style={S.ticketDash} />
                {[['Event', result.eventTitle], ['Venue', result.venueName],
                  ['Date', new Date(result.showTime).toLocaleDateString('en-IN', { dateStyle: 'full' })],
                  ['Time', new Date(result.showTime).toLocaleTimeString('en-IN', { timeStyle: 'short' })],
                  ['Seat', result.seatLabel], ['Ref', result.bookingReference], ['Paid', `₹${result.totalAmount}`]
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                    <span style={{ color: 'var(--text2)' }}>{l}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => nav('/bookings')}>
                View My Bookings
              </button>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => nav('/browse')}>
                Browse More
              </button>
            </div>
          </div>
        )}

        {/* ── FAILED: payment failed ── */}
        {phase === 'failed' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>❌</div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--red)', marginBottom: 6 }}>Payment Failed</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>
              {result?.status === 'CANCELLED' ? 'Your booking was cancelled and the seat has been released.' : 'Something went wrong. Please try again.'}
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setPhase('idle'); setStepIdx(-1); setResult(null) }}>
                Try Again
              </button>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => nav('/browse')}>
                Go Back
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes bounceIn {
          0%   { transform: scale(0.3); opacity: 0; }
          50%  { transform: scale(1.1); }
          70%  { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.12); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

const S = {
  shell: {
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: '80px 20px 40px',
  },
  card: {
    width: '100%', maxWidth: 460, padding: '36px 32px',
    boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
  },
  ticket: {
    borderRadius: 12, overflow: 'hidden',
    border: '1px solid var(--border)',
    background: 'rgba(255,255,255,0.025)',
  },
  ticketTop: {
    padding: '18px 22px',
    background: 'linear-gradient(135deg, rgba(229,9,20,0.15), rgba(139,92,246,0.1))',
    borderBottom: '1px solid var(--border)',
  },
  ticketDash: {
    height: 1,
    background: 'repeating-linear-gradient(90deg, var(--border) 0 6px, transparent 6px 12px)',
    margin: '4px 0',
  },
}
