import { NavLink, Outlet } from 'react-router-dom'

const LINKS = [
  { to:'/admin',         label:'Dashboard', icon:'📊', end:true },
  { to:'/admin/events',  label:'Events',    icon:'🎬' },
  { to:'/admin/venues',  label:'Venues',    icon:'🏛️' },
  { to:'/admin/shows',   label:'Shows',     icon:'📅' },
]

export default function AdminLayout() {
  return (
    <div className="page fade-in">
      <div className="container" style={{ paddingTop:32 }}>
        <div style={{ display:'flex', gap:22, alignItems:'flex-start' }}>
          {/* Sidebar */}
          <aside style={{ width:200, flexShrink:0, position:'sticky', top:80 }}>
            <div className="glass" style={{ padding:10 }}>
              <div style={{ fontSize:10.5, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text3)', padding:'7px 12px 9px', borderBottom:'1px solid var(--border)', marginBottom:6 }}>
                ⚙️ Admin Panel
              </div>
              {LINKS.map(l => (
                <NavLink key={l.to} to={l.to} end={l.end}
                  style={({ isActive }) => ({
                    display:'flex', alignItems:'center', gap:9, padding:'9px 13px',
                    borderRadius:'var(--r-sm)', fontSize:13.5, fontWeight:500,
                    textDecoration:'none', marginBottom:2, transition:'all 0.12s',
                    color: isActive ? 'var(--text)' : 'var(--text2)',
                    background: isActive ? 'var(--surface2)' : 'transparent',
                    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                    paddingLeft: 11,
                  })}>
                  <span style={{ fontSize:15 }}>{l.icon}</span>{l.label}
                </NavLink>
              ))}
            </div>
          </aside>
          {/* Content */}
          <main style={{ flex:1, minWidth:0 }}><Outlet /></main>
        </div>
      </div>
    </div>
  )
}
