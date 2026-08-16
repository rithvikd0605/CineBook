import { useState, useEffect } from 'react'
import { adminApi } from '../../api/client'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'

const BLANK = { name:'', city:'', address:'', totalRows:'', seatsPerRow:'' }

export default function AdminVenues() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(BLANK)
  const [editId, setEditId] = useState(null)
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => { setLoading(true); adminApi.venues().then(r => setData(r.data)).finally(() => setLoading(false)) }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))
  const openCreate = () => { setForm(BLANK); setEditId(null); setModal(true); setMsg('') }
  const openEdit   = v  => { setForm({ name:v.name||'', city:v.city||'', address:v.address||'', totalRows:v.totalRows||'', seatsPerRow:v.seatsPerRow||'' }); setEditId(v.id); setModal(true); setMsg('') }
  const close = () => { setModal(false); setMsg('') }

  const save = async () => {
    if (!form.name.trim() || !form.city.trim() || !form.totalRows || !form.seatsPerRow) {
      setMsg('Name, city, rows and seats per row are required'); return
    }
    setSaving(true); setMsg('')
    try {
      const payload = { ...form, totalRows: parseInt(form.totalRows), seatsPerRow: parseInt(form.seatsPerRow) }
      editId ? await adminApi.updateVenue(editId, payload) : await adminApi.createVenue(payload)
      close(); load()
    } catch (err) { setMsg(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const del = async id => {
    if (!window.confirm('Delete this venue? All associated shows will be affected.')) return
    try { await adminApi.deleteVenue(id); load() } catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const capacity = () => (parseInt(form.totalRows)||0) * (parseInt(form.seatsPerRow)||0)

  if (loading) return <Spinner center />

  return (
    <div className="fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.02em' }}>Venues</h2>
          <p style={{ color:'var(--text2)', fontSize:14, marginTop:3 }}>Cinemas and event spaces</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Venue</button>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏛️</div>
          <div className="empty-title">No venues yet</div>
          <div className="empty-desc">Add a venue first to start scheduling shows.</div>
        </div>
      ) : (
        <div className="grid-2">
          {data.map(v => (
            <div key={v.id} className="glass" style={{ padding:22 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:16 }}>{v.name}</div>
                  <div style={{ color:'var(--text2)', fontSize:13, marginTop:2 }}>📍 {v.city}</div>
                </div>
                <span className="badge badge-purple">{v.totalCapacity} seats</span>
              </div>
              {v.address && <div style={{ color:'var(--text3)', fontSize:12, marginBottom:12, lineHeight:1.4 }}>{v.address}</div>}
              <div style={{ display:'flex', gap:16, fontSize:13, color:'var(--text2)', marginBottom:16 }}>
                <span>Rows: <strong style={{ color:'var(--text)' }}>{v.totalRows}</strong></span>
                <span>Per row: <strong style={{ color:'var(--text)' }}>{v.seatsPerRow}</strong></span>
                <span>Capacity: <strong style={{ color:'var(--accent)' }}>{v.totalCapacity}</strong></span>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(v)}>✏️ Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => del(v.id)}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={editId ? 'Edit Venue' : 'Add Venue'} onClose={close}
          actions={<>
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : editId ? 'Save Changes' : 'Create Venue'}</button>
          </>}>
          {msg && <div className="alert alert-error">{msg}</div>}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="form-group"><label className="form-label">Venue Name *</label><input className="input" value={form.name} onChange={set('name')} placeholder="PVR Phoenix Mumbai" /></div>
            <div className="form-group"><label className="form-label">City *</label><input className="input" value={form.city} onChange={set('city')} placeholder="Mumbai" /></div>
            <div className="form-group"><label className="form-label">Address</label><textarea className="input" value={form.address} onChange={set('address')} rows={2} placeholder="Full address…"/></div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group"><label className="form-label">Total Rows *</label><input type="number" className="input" value={form.totalRows} onChange={set('totalRows')} min="1" max="30" placeholder="10" /></div>
              <div className="form-group"><label className="form-label">Seats Per Row *</label><input type="number" className="input" value={form.seatsPerRow} onChange={set('seatsPerRow')} min="1" max="30" placeholder="10" /></div>
            </div>
            {capacity() > 0 && (
              <div className="alert alert-info">
                Total capacity: <strong>{capacity()} seats</strong> ({form.totalRows} rows × {form.seatsPerRow} seats)
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
