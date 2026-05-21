import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GarnierLogo from './ui/GarnierLogo'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const allLinks = [
    { path: '/dashboard',     label: 'Dashboard',     roles: ['rh', 'jefatura'] },
    { path: '/talento',       label: 'Talento',       roles: ['rh', 'jefatura', 'funcionario'] },
    { path: '/analiticos',    label: 'Analíticos',    roles: ['rh'] },
    { path: '/configuracion', label: 'Configuración', roles: ['rh'] },
  ]

  const links = user ? allLinks.filter(l => l.roles.includes(user.rol)) : []
  const initials = user?.nombre?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || ''

  return (
    <nav style={{ background: '#fff', borderBottom: '0.5px solid #D4DDB8', padding: '0 2rem', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <GarnierLogo />
        <span style={{ fontSize: 15, fontWeight: 500, color: '#1B3A2D' }}>Garnier & Garnier</span>
      </div>

      {user && (
        <div style={{ display: 'flex' }}>
          {links.map(l => (
            <button key={l.path} onClick={() => navigate(l.path)} style={{
              padding: '0 16px', height: 56, fontSize: 14,
              color: pathname.startsWith(l.path) ? '#1B3A2D' : '#5A7040',
              background: 'transparent', border: 'none',
              borderBottom: pathname.startsWith(l.path) ? '2px solid #A8C33A' : '2px solid transparent',
              fontWeight: pathname.startsWith(l.path) ? 500 : 400,
              cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s'
            }}>{l.label}</button>
          ))}
        </div>
      )}

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', border: '0.5px solid #D4DDB8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#5A7040', fontSize: 17, position: 'relative' }}>
            🔔
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#E24B4A', position: 'absolute', top: 4, right: 4, border: '1.5px solid #fff' }} />
          </div>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1B3A2D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, color: '#A8C33A', cursor: 'pointer' }}>{initials}</div>
          <button onClick={() => { logout(); navigate('/login') }} style={{ fontSize: 12, padding: '5px 12px', border: '0.5px solid #D4DDB8', borderRadius: 6, background: 'transparent', cursor: 'pointer', color: '#5A7040', fontFamily: 'inherit' }}>Salir</button>
        </div>
      )}
    </nav>
  )
}
