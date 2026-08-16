import { useState, useEffect } from 'react'
import { adminApi } from '../../api/client'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'

const BLANK = { eventId:'', venueId:'', showTime:'', basePrice:'', status:'SCHEDULED' }
const STATUSES = ['SCHEDULED','SOLD_OUT','CANCELLED','COMPLETED']
const ST_CLS = { SCHEDULED:'badge-green', SOLD_OUT:'badge-red', CANCELLED:'badge-gray', COMPLETED:'badge-blue' }

function fmtDT(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN',{ day:'numeric', month:'short', year:'numeric' }) + ', ' +
         d.toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit' })
}

export default function AdminShows() {
  const [shows, setShows]   = useState([])
  const [events, setEvents] = useState([])
  const [venues, setVenues] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState(BLANK)
  const [editId, setEditId]   = useState(null)
  const [modal, setModal]     = useState(false)
  const [saving, setSaving]   = useState(false)
  const [msg, setMsg]         = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([adminApi.shows(), adminApi.events(), adminApi.venues()])
      .then(([s, e, v]) => { setShows(s.data); setEvents(e.data); setVenues(v.data) })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))
  const openCreate = () => { setForm({ ...BLANK, eventId:events[0]?.id||'', venueId:venues[0]?.id||'' }); setEditId(null); setModal(true); setMsg('') }
  const close = () => { setModal(false); setMsg('') }

  const save = async () => {
    if (!form.eventId || !form.venueId || !form.showTime || !form.basePrice) { setMsg('All fields are required'); return }
    setSaving(true); setMsg('')
    try {
      const payload = { eventId:parseInt(form.eventId), venueId:parseInt(form.venueId), showTime:form.showTime, basePrice:parseFloat(form.basePrice), status:form.status }
      editId ? await adminApi.shows() : await adminApi.createShow(payload) // note: no updateShow API, create only
      close(); load()
    } catch (err) { setMsg(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const del = async id => {
    if (!window.confirm('Delete this show? All seat data and bookings will be affected.')) return
    try { await adminApi.deleteShow(id); load() } catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const noPrereqs = events.length === 0 || venues.length === 0

  if (loading) return <Spinner center />

  return (
    <div className="fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.02em' }}>Shows</h2>
          <p style={{ color:'var(--text2)', fontSize:14, marginTop:3 }}>Schedule and manage show times</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} disabled={noPrereqs}>+ Schedule Show</button>
      </div>

      {noPrereqs && (
        <div className="alert alert-warning" style={{ marginBottom:20 }}>
          You need at least one published event and one venue before scheduling a show.
        </div>
      )}

      <div className="glass" style={{ overflow:'hidden' }}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Event</th><th>Venue</th><th>Date & Time</th><th>Price</th><th>Available</th><th>Status</th><th style={{ textAlign:'right' }}>Actions</th></tr></thead>
            <tbody>
              {shows.length === 0 && <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text3)', padding:40 }}>No shows scheduled. Click "+ Schedule Show" to add one.</td></tr>}
              {shows.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight:600 }}>{s.event?.title||'—'}</div>
                    <div style={{ fontSize:11.5, color:'var(--text3)' }}>#{s.id}</div>
                  </td>
                  <td style={{ color:'var(--text2)', fontSize:13 }}>
                    {s.venue?.name||'—'}
                    <div style={{ fontSize:11.5, color:'var(--text3)' }}>{s.venue?.city}</div>
                  </td>
                  <td style={{ fontSize:13 }}>{s.showTime ? fmtDT(s.showTime) : '—'}</td>
                  <td style={{ fontWeight:700, color:'var(--accent)' }}>₹{s.basePrice}</td>
                  <td>
                    <span style={{ fontWeight:700, color:(s.availableSeats||0)===0?'var(--red)':'var(--green)' }}>
                      {s.availableSeats ?? '—'}
                    </span>
                  </td>
                  <td><span className={`badge ${ST_CLS[s.status]||'badge-gray'}`}>{s.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6, justifyContent:'flex-end' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => del(s.id)}>🗑 Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="Schedule Show" onClose={close}
          actions={<>
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Create Show'}</button>
          </>}>
          {msg && <div className="alert alert-error">{msg}</div>}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="form-group">
              <label className="form-label">Event *</label>
              <select className="input" value={form.eventId} onChange={set('eventId')}>
                <option value="">-- Select Event --</option>
                {events.map(e => <option key={e.id} value={e.id}>{e.title} [{e.status}]</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Venue *</label>
              <select className="input" value={form.venueId} onChange={set('venueId')}>
                <option value="">-- Select Venue --</option>
                {venues.map(v => <option key={v.id} value={v.id}>{v.name} — {v.city} ({v.totalCapacity} seats)</option>)}
              </select>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group">
                <label className="form-label">Date & Time *</label>
                <input type="datetime-local" className="input" value={form.showTime} onChange={set('showTime')} />
              </div>
              <div className="form-group">
                <label className="form-label">Base Price ₹ *</label>
                <input type="number" className="input" value={form.basePrice} onChange={set('basePrice')} min="0" step="1" placeholder="250" />
              </div>
            </div>
            <div className="alert alert-info">
              Seats will be auto-generated based on the venue's row/seat layout when the show is created.
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
