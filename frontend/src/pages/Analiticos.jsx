import { useState, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import api from '../services/api'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const EST = {
  saludable:      { bg: '#E8F2C0', fg: '#3B6D11', cls: 'badge-green', label: 'Saludable' },
  en_observacion: { bg: '#FAEEDA', fg: '#854F0B', cls: 'badge-amber', label: 'En observación' },
  alerta:         { bg: '#FCEBEB', fg: '#A32D2D', cls: 'badge-red',   label: 'Alerta' },
  sin_datos:      { bg: '#F1EFE8', fg: '#888780', cls: 'badge-gray',  label: 'Sin datos' },
}

export default function Analiticos() {
  const [data, setData]       = useState(null)
  const [periodo, setPeriodo] = useState('semana')
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [periodo])

  async function load() {
    setLoading(true)
    try {
      const { data: d } = await api.get(`/dashboard/global?periodo=${periodo}`)
      setData(d)
    } catch { setData(null) }
    setLoading(false)
  }

  async function resolver(id) {
    await api.patch(`/alertas/${id}/resolver`)
    load()
  }

  const enpsData = {
    labels: ['S1','S2','S3','S4','S5','S6','S7','S8'],
    datasets: [{ data: [6.2,6.5,6.8,7.0,7.2,7.5,8.0,8.5], backgroundColor: ['#D4DDB8','#D4DDB8','#C0DD97','#A8C33A','#8CB82A','#6B8A1E','#4A6014','#1B3A2D'], borderRadius: 4, borderWidth: 0 }]
  }
  const opts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 5, max: 10, ticks: { color: '#8A9E72', font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.04)' } }, x: { ticks: { color: '#8A9E72', font: { size: 10 } }, grid: { display: false } } } }

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '.875rem' }}>
        <div>
          <div className="page-title">Analíticos</div>
          <div className="page-sub" style={{ marginBottom: 0 }}>Datos agregados y anónimos · Todos los departamentos</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['semana','mes'].map(p => (
            <button key={p} onClick={() => setPeriodo(p)} style={{ padding: '5px 13px', border: `0.5px solid ${periodo===p?'#1B3A2D':'#D4DDB8'}`, borderRadius: 6, fontSize: 12, cursor: 'pointer', background: periodo===p?'#1B3A2D':'transparent', color: periodo===p?'#fff':'#8A9E72', fontFamily: 'inherit' }}>
              {p === 'semana' ? 'Semana' : 'Mes'}
            </button>
          ))}
        </div>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '2rem', color: '#8A9E72' }}>Cargando...</div>}

      {data && (
        <>
          <div className="grid4" style={{ marginBottom: '.875rem' }}>
            {[
              { label: 'Índice global', val: data.indice_global || '—', color: data.indice_global >= 7 ? '#3B6D11' : data.indice_global >= 6 ? '#854F0B' : '#A32D2D', sub: 'sobre 10' },
              { label: 'Registros',     val: data.total_registros, color: '#1B3A2D', sub: 'en el período' },
              { label: 'En alerta',     val: data.areas?.filter(a=>a.estado==='alerta').length||0, color: '#A32D2D', sub: 'departamentos' },
              { label: 'Saludables',    val: data.areas?.filter(a=>a.estado==='saludable').length||0, color: '#3B6D11', sub: 'departamentos' },
            ].map(m => (
              <div key={m.label} className="metric-box">
                <div className="m-label">{m.label}</div>
                <div className="m-val" style={{ color: m.color }}>{m.val}</div>
                <div className="m-sub">{m.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid2" style={{ marginBottom: '1rem' }}>
            <div className="card">
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>Estado por departamento</div>
              {data.areas?.map(a => {
                const c = EST[a.estado] || EST.sin_datos
                return (
                  <div key={a.id} className="area-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600 }}>{a.nombre.slice(0,2).toUpperCase()}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{a.nombre}</div>
                        <div style={{ fontSize: 11, color: '#8A9E72' }}>{a.total_usuarios} personas · {a.participacion_pct}% participación</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 500, color: c.fg }}>{a.indice_bienestar||'—'}</span>
                      <span className={`badge ${c.cls}`}>{c.label}</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="card">
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>Tendencia eNPS</div>
              <div style={{ position: 'relative', height: 200 }}><Bar data={enpsData} options={opts}/></div>
            </div>
          </div>

          {data.alertas?.length > 0 && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '.75rem' }}>Alertas activas</div>
              {data.alertas.map(a => (
                <div key={a.id} style={{ background: '#FCEBEB', border: '0.5px solid #F7C1C1', borderRadius: 8, padding: '10px 12px', marginBottom: 7, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#A32D2D' }}>{a.area_nombre}</div>
                    <div style={{ fontSize: 11, color: '#793535', marginTop: 2 }}>{a.descripcion}</div>
                  </div>
                  <button onClick={() => resolver(a.id)} style={{ fontSize: 11, padding: '4px 10px', border: '0.5px solid #F7C1C1', borderRadius: 6, color: '#A32D2D', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit' }}>Resolver</button>
                </div>
              ))}
            </div>
          )}

          {data.temas_globales?.length > 0 && (
            <div className="card">
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '.5rem' }}>Temas detectados por IA</div>
              <div style={{ fontSize: 11, color: '#8A9E72', marginBottom: 8 }}>Comentarios anónimos de todos los departamentos</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.temas_globales.map(t => {
                  const c = t.cantidad >= 10 ? 'tag-red' : t.cantidad >= 5 ? 'tag-amber' : 'tag-lime'
                  return <span key={t.tema} className={`tag ${c}`}>{t.tema} ×{t.cantidad}</span>
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
