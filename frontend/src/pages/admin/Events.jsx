import { useState, useEffect } from 'react'
import { adminApi } from '../../api/client'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'

const BLANK = { title:'', description:'', eventType:'MOVIE', language:'Hindi', genre:'Action', durationMins:'', posterUrl:'' }
const TYPES = ['MOVIE','CONCERT','SPORTS','THEATRE','OTHER']
const ST_CLS = { PUBLISHED:'badge-green', DRAFT:'badge-gray', CANCELLED:'badge-red' }

export default function AdminEvents() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(BLANK)
  const [editId, setEditId] = useState(null)
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => { setLoading(true); adminApi.events().then(r => setData(r.data)).finally(() => setLoading(false)) }
  useEffect(load, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))
  const openCreate = () => { setForm(BLANK); setEditId(null); setModal(true); setMsg('') }
  const openEdit   = ev => { setForm({ title:ev.title||'', description:ev.description||'', eventType:ev.eventType||'MOVIE', language:ev.language||'', genre:ev.genre||'', durationMins:ev.durationMins||'', posterUrl:ev.posterUrl||'' }); setEditId(ev.id); setModal(true); setMsg('') }
  const close = () => { setModal(false); setMsg('') }

  const save = async () => {
    if (!form.title.trim()) { setMsg('Title is required'); return }
    setSaving(true); setMsg('')
    try {
      const payload = { ...form, durationMins: parseInt(form.durationMins)||null }
      editId ? await adminApi.updateEvent(editId, payload) : await adminApi.createEvent(payload)
      close(); load()
    } catch (err) { setMsg(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const act = async (fn, ...args) => { try { await fn(...args); load() } catch (err) { alert(err.response?.data?.message||'Error') } }

  if (loading) return <Spinner center />

  return (
    <div className="fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.02em' }}>Events</h2>
          <p style={{ color:'var(--text2)', fontSize:14, marginTop:3 }}>{data.length} total events</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Event</button>
      </div>

      <div className="glass" style={{ overflow:'hidden' }}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Title</th><th>Type</th><th>Genre / Lang</th><th>Duration</th><th>Status</th><th style={{ textAlign:'right' }}>Actions</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'var(--text3)', padding:40 }}>No events yet. Click "+ New Event" to create one.</td></tr>}
              {data.map(ev => (
                <tr key={ev.id}>
                  <td>
                    <div style={{ fontWeight:600 }}>{ev.title}</div>
                    <div style={{ fontSize:11.5, color:'var(--text3)' }}>#{ev.id}</div>
                  </td>
                  <td><span className="badge badge-gray">{ev.eventType}</span></td>
                  <td style={{ fontSize:13, color:'var(--text2)' }}>{[ev.genre, ev.language].filter(Boolean).join(' · ') || '—'}</td>
                  <td style={{ color:'var(--text2)', fontSize:13 }}>{ev.durationMins ? ev.durationMins+'m' : '—'}</td>
                  <td><span className={`badge ${ST_CLS[ev.status]||'badge-gray'}`}>{ev.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6, justifyContent:'flex-end' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(ev)}>Edit</button>
                      {ev.status !== 'PUBLISHED'  && <button className="btn btn-success btn-sm" onClick={() => act(adminApi.publishEvent, ev.id)}>Publish</button>}
                      {ev.status === 'PUBLISHED'  && <button className="btn btn-sm" style={{ background:'rgba(245,158,11,0.1)',color:'var(--yellow)',border:'1px solid rgba(245,158,11,0.2)' }} onClick={() => act(adminApi.cancelEvent, ev.id)}>Unpublish</button>}
                      <button className="btn btn-danger btn-sm" onClick={() => { if (window.confirm(`Delete "${ev.title}"?`)) act(adminApi.deleteEvent, ev.id) }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={editId ? 'Edit Event' : 'Create Event'} onClose={close}
          actions={<>
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : editId ? 'Save Changes' : 'Create'}</button>
          </>}>
          {msg && <div className="alert alert-error">{msg}</div>}
          <div style={{ display:'grid', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label className="form-label">Title *</label>
                <input className="input" value={form.title} onChange={set('title')} placeholder="e.g. Avengers: Endgame" />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="input" value={form.eventType} onChange={set('eventType')}>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Duration (mins)</label>
                <input type="number" className="input" value={form.durationMins} onChange={set('durationMins')} placeholder="120" />
              </div>
              <div className="form-group">
                <label className="form-label">Language</label>
                <input className="input" value={form.language} onChange={set('language')} placeholder="Hindi" />
              </div>
              <div className="form-group">
                <label className="form-label">Genre</label>
                <input className="input" value={form.genre} onChange={set('genre')} placeholder="Action" />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label className="form-label">Poster Image URL</label>
                <input className="input" value={form.posterUrl} onChange={set('posterUrl')} placeholder="https://…" />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label className="form-label">Description</label>
                <textarea className="input" value={form.description} onChange={set('description')} rows={3} placeholder="Brief description of the event…"/>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
