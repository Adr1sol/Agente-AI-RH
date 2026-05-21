import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip } from 'chart.js'
import { gemini } from '../services/api'
import { SemaforoMini } from '../components/semaforo/Semaforo'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip)

const EMOCIONES = [
  { val: 'muy_bien',    label: 'Alegría',    emoji: '😊' },
  { val: 'bien',        label: 'Entusiasmo', emoji: '🤩' },
  { val: 'neutral',     label: 'Calma',      emoji: '😌' },
  { val: 'estresado',   label: 'Estrés',     emoji: '😟' },
  { val: 'desmotivado', label: 'Cansancio',  emoji: '😴' },
]

export default function Dashboard() {
  const [selEmo, setSelEmo]       = useState(1)
  const [orqQuery, setOrqQuery]   = useState('')
  const [orqResult, setOrqResult] = useState('')
  const [orqBusy, setOrqBusy]     = useState(false)
  const navigate = useNavigate()

  async function handleOrq(e) {
    e.preventDefault()
    if (!orqQuery.trim()) return
    setOrqBusy(true); setOrqResult('')
    try {
      const ans = await gemini(
        'Eres el asistente de RRHH de Garnier & Garnier, empresa inmobiliaria costarricense. Respondés consultas corporativas en español. Máximo 2 párrafos.',
        [{ role: 'user', content: orqQuery }], 300
      )
      setOrqResult(ans)
    } catch (e) { setOrqResult('Error: ' + e.message) }
    setOrqBusy(false)
  }

  const donutData = {
    labels: ['Resueltas por IA', 'Derivadas a RRHH'],
    datasets: [{ data: [80, 20], backgroundColor: ['#1B3A2D', '#E8F2C0'], borderWidth: 2, borderColor: '#fff' }]
  }
  const climaData = {
    labels: ['S1','S2','S3','S4','S5','S6'],
    datasets: [{ data: [6.8,7.2,7.0,7.5,7.8,8.5], backgroundColor: ['#D4DDB8','#D4DDB8','#C0DD97','#A8C33A','#6B8A1E','#1B3A2D'], borderRadius: 3, borderWidth: 0 }]
  }
  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 5, max: 10, ticks: { color: '#8A9E72', font: { size: 9 } }, grid: { color: 'rgba(0,0,0,0.04)' } }, x: { ticks: { color: '#8A9E72', font: { size: 9 } }, grid: { display: false } } } }

  const SUGS = [
    { label: 'Resumen semanal disponible', primary: true, q: 'Dame el resumen semanal de bienestar de Garnier & Garnier' },
    { label: 'IA sigue 5 candidatos destacados', q: 'Detalle de los 5 candidatos que sigue la IA de Garnier' },
    { label: 'Actualizar política de home office', q: 'Sugiere cómo actualizar la política de Home Office de Garnier & Garnier' },
    { label: '2 alertas críticas en Ventas', q: 'Análisis de las 2 alertas críticas del área de Ventas de Garnier' },
  ]

  return (
    <div className="shell">
      <div style={{ padding: '1.5rem 2rem 0' }}>
        <form onSubmit={handleOrq}>
          <div style={{ background: '#fff', border: '0.5px solid #D4DDB8', borderRadius: 50, padding: '0 1.25rem', height: 52, display: 'flex', alignItems: 'center', gap: 12, maxWidth: 760, margin: '0 auto' }}>
            <span style={{ fontSize: 20, color: '#A8C33A' }}>🤖</span>
            <input style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, color: '#1B2A10', background: 'transparent', fontFamily: 'inherit' }}
              placeholder="Hola, ¿en qué puedo ayudarte hoy? (ej. Consultar vacaciones, ver OKRs)"
              value={orqQuery} onChange={e => setOrqQuery(e.target.value)}/>
            <button type="submit" style={{ background: '#1B3A2D', color: '#fff', border: 'none', borderRadius: 50, padding: '7px 20px', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }} disabled={orqBusy}>
              {orqBusy ? '...' : 'Consultar IA'}
            </button>
          </div>
        </form>
        {orqResult && (
          <div className="analysis-box" style={{ maxWidth: 760, margin: '.875rem auto 0' }}>
            <div className="analysis-label">✨ Respuesta IA · Garnier HR Platform</div>
            <div className="analysis-text" dangerouslySetInnerHTML={{ __html: orqResult.replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>') }}/>
          </div>
        )}
      </div>

      <div className="page">
        <div className="grid2" style={{ marginBottom: '1rem' }}>

          {/* M1 — Consultas 24/7 */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <div className="mod-icon mod-icon-green">🤖</div>
              <div><div style={{ fontSize: 15, fontWeight: 500 }}>Consultas Generales 24/7</div><div style={{ fontSize: 11, color: '#8A9E72', textTransform: 'uppercase', letterSpacing: '.06em' }}>Servicio inteligente</div></div>
              <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8A9E72', fontSize: 16 }} onClick={() => navigate('/talento')}>⋮</button>
            </div>
            <div className="item-row"><span style={{ fontSize: 15, color: '#6B8A1E', flexShrink: 0 }}>👥</span><span><strong>Atracción y bienvenida:</strong> 5 nuevas incorporaciones programadas para inducción esta semana.</span></div>
            <div className="item-row"><span style={{ fontSize: 15, color: '#6B8A1E', flexShrink: 0 }}>✨</span><span><strong>Servicio diario IA:</strong> 12 consultas resueltas automáticamente (Vacaciones, Teletrabajo, Políticas).</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: '.75rem' }}>
              <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
                <Doughnut data={donutData} options={{ responsive: false, plugins: { legend: { display: false } }, cutout: '65%' }} width={64} height={64}/>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#1B3A2D' }}>80%</span>
                  <span style={{ fontSize: 9, color: '#8A9E72' }}>Auto</span>
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#5A7040' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#1B3A2D' }}/> Resueltas por IA (80%)</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#5A7040' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#E8F2C0', border: '1px solid #D4DDB8' }}/> Derivadas a RRHH (20%)</div>
                <button className="btn-pill" style={{ marginTop: 4, fontSize: 11 }} onClick={() => navigate('/talento')}>Hacer consulta</button>
              </div>
            </div>
          </div>

          {/* M2 — Bienestar */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <div className="mod-icon mod-icon-rose">❤️</div>
              <div><div style={{ fontSize: 15, fontWeight: 500 }}>¿Cómo me sentí hoy?</div><div style={{ fontSize: 11, color: '#8A9E72', textTransform: 'uppercase', letterSpacing: '.06em' }}>Check-in de bienestar</div></div>
              <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8A9E72', fontSize: 16 }}>⋮</button>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: '.875rem' }}>
              {EMOCIONES.map((e, i) => (
                <button key={e.val} className={`emo-btn${selEmo === i ? ' selected' : ''}`} onClick={() => setSelEmo(i)}>
                  <span style={{ fontSize: 20, display: 'block', marginBottom: 3 }}>{e.emoji}</span>{e.label}
                </button>
              ))}
            </div>
            <div className="analysis-box">
              <div className="analysis-label">📈 Análisis de bienestar semanal</div>
              <div className="analysis-text">Tu equipo tiende al <strong>"Entusiasmo" (75%)</strong>, con señales mínimas de "Estrés". Clima positivo sostenido.</div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: '.75rem' }}>
              <button className="btn-pill" style={{ fontSize: 11 }} onClick={() => navigate('/bienestar')}>Registrar mi estado</button>
              <button className="btn-pill" style={{ fontSize: 11 }} onClick={() => navigate('/semaforo')}>Ver semáforo</button>
            </div>
          </div>

          {/* M3 — Clima */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <div className="mod-icon mod-icon-blue">📊</div>
              <div><div style={{ fontSize: 15, fontWeight: 500 }}>Clima organizacional</div><div style={{ fontSize: 11, color: '#8A9E72', textTransform: 'uppercase', letterSpacing: '.06em' }}>eNPS: 8.5 (score semanal)</div></div>
              <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8A9E72', fontSize: 16 }} onClick={() => navigate('/analiticos')}>⋮</button>
            </div>
            <div style={{ position: 'relative', height: 110 }}><Bar data={climaData} options={chartOpts}/></div>
            <div style={{ fontSize: 12, color: '#5A7040', margin: '.5rem 0 4px', display: 'flex', alignItems: 'center', gap: 5 }}>💬 <strong style={{ color: '#1B2A10' }}>Comentarios top:</strong></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: '.5rem' }}>
              {['Cafetería','Horario de verano','OKRs','Teletrabajo'].map(t => <span key={t} className="tag-lime" style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: '#E8F2C0', color: '#3B6D11', border: '0.5px solid #C0DD97' }}>{t}</span>)}
            </div>
            <div className="alert-box">⚠️ <span><strong>Alertas críticas:</strong> 2 temas sensibles en área de Ventas.</span></div>
          </div>

          {/* M4 — Gestión */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <div className="mod-icon mod-icon-peach">🎯</div>
              <div><div style={{ fontSize: 15, fontWeight: 500 }}>Gestión & Crecimiento</div><div style={{ fontSize: 11, color: '#8A9E72', textTransform: 'uppercase', letterSpacing: '.06em' }}>Desempeño y OKRs</div></div>
              <button className="btn-pill" style={{ marginLeft: 'auto', fontSize: 11 }} onClick={() => navigate('/analiticos')}>Ver todos</button>
            </div>
            <div style={{ fontSize: 12, color: '#5A7040', marginBottom: 4, fontWeight: 500 }}>OKR Global (Q3)</div>
            <div style={{ marginBottom: '.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}><span style={{ color: '#5A7040' }}>Avance del trimestre</span><span style={{ fontWeight: 500, color: '#1B3A2D' }}>65%</span></div>
              <div style={{ height: 8, background: '#E8F2C0', borderRadius: 4, overflow: 'hidden' }}><div style={{ width: '65%', height: '100%', background: '#1B3A2D', borderRadius: 4 }}/></div>
            </div>
            {[['Ventas Q3', 72], ['Marketing Q3', 58], ['Tecnología Q3', 81]].map(([l,v]) => (
              <div key={l} className="prog-wrap">
                <div className="prog-label">{l}</div>
                <div className="prog-bar"><div className="prog-fill" style={{ width: `${v}%` }}/></div>
                <div className="prog-pct">{v}%</div>
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: '.75rem' }}>
              <div className="card-sm"><div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#8A9E72', marginBottom: 3 }}>📅 Próxima 1:1</div><div style={{ fontSize: 13, fontWeight: 500, color: '#1B3A2D' }}>Miércoles 10 AM</div></div>
              <div className="card-sm"><div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#8A9E72', marginBottom: 3 }}>⭐ Reconocimiento</div><div style={{ fontSize: 13, fontWeight: 500, color: '#1B3A2D' }}>Carlos Ruiz</div></div>
            </div>
          </div>
        </div>

        <SemaforoMini onDetalle={() => navigate('/semaforo')}/>
      </div>

      <div className="sug-bar">
        {SUGS.map(s => (
          <button key={s.label} className={`btn-pill${s.primary ? ' btn-pill-primary' : ''}`} onClick={() => { setOrqQuery(s.q); window.scrollTo(0,0) }}>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
