import { useNavigate } from 'react-router-dom'
import { SemaforoFull } from '../components/semaforo/Semaforo'

export function SemaforoPage() {
  const navigate = useNavigate()
  return (
    <div className="page">
      <div style={{ marginBottom: '.25rem' }}>
        <button className="btn-pill" onClick={() => navigate(-1)}>← Volver</button>
      </div>
      <div className="page-title">Semáforo de clima organizacional</div>
      <div className="page-sub">Estado de bienestar por departamento · Datos agregados y anónimos</div>
      <SemaforoFull/>
    </div>
  )
}

export function Configuracion() {
  return (
    <div className="page">
      <div className="page-title">Configuración</div>
      <div className="page-sub">Gestión de usuarios, roles, áreas y preferencias del sistema</div>
      <div className="grid2">
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>Usuarios y roles</div>
          {[
            { n: 'Admin RH',    e: 'rh@garnier.com',              r: 'RH' },
            { n: 'Jefe Ventas', e: 'jefe.ventas@garnier.com',      r: 'Jefatura' },
            { n: 'Colaborador', e: 'ana@garnier.com',              r: 'Funcionario' },
          ].map(u => (
            <div key={u.e} className="item-row">
              <span style={{ fontSize: 15, color: '#6B8A1E', flexShrink: 0 }}>👤</span>
              <span><strong>{u.n}</strong> — {u.e} <span style={{ fontSize: 10, background: '#E8F2C0', color: '#3B6D11', padding: '1px 7px', borderRadius: 10, marginLeft: 4 }}>{u.r}</span></span>
            </div>
          ))}
          <button className="btn-pill" style={{ marginTop: '.75rem', fontSize: 12 }}>+ Agregar usuario</button>
        </div>
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>Preferencias del sistema</div>
          {[
            { icon: '🔒', t: 'Anonimato',               d: 'Activado — nunca se revela la identidad individual' },
            { icon: '🔔', t: 'Alertas automáticas',      d: 'RH recibe notificación cuando área baja de 6.0' },
            { icon: '📅', t: 'Frecuencia de registro',   d: 'Diario (días hábiles)' },
            { icon: '🤖', t: 'IA activa',                d: 'Gemini 2.0 Flash · Análisis de sentimientos habilitado' },
          ].map(p => (
            <div key={p.t} className="item-row">
              <span style={{ fontSize: 15, color: '#6B8A1E', flexShrink: 0 }}>{p.icon}</span>
              <span><strong>{p.t}:</strong> {p.d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
