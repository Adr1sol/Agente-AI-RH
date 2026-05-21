const AREAS_DEFAULT = [
  { n: 'Ventas',      estado: 'alerta',      idx: 6.4, personas: 21 },
  { n: 'Operaciones', estado: 'alerta',      idx: 6.1, personas: 18 },
  { n: 'Finanzas',    estado: 'observacion', idx: 7.0, personas: 14 },
  { n: 'Marketing',   estado: 'saludable',   idx: 8.1, personas: 16 },
  { n: 'Tecnología',  estado: 'saludable',   idx: 7.8, personas: 12 },
  { n: 'Legal',       estado: 'saludable',   idx: 7.6, personas: 8  },
]

const CFG = {
  alerta:      { bar: '#E24B4A', bg: '#FCEBEB', fg: '#A32D2D', label: 'Alerta',         r: 'bulb-red',    y: 'bulb-off',    g: 'bulb-off'   },
  observacion: { bar: '#EF9F27', bg: '#FAEEDA', fg: '#854F0B', label: 'En observación', r: 'bulb-off',    y: 'bulb-yellow', g: 'bulb-off'   },
  saludable:   { bar: '#A8C33A', bg: '#E8F2C0', fg: '#3B6D11', label: 'Saludable',      r: 'bulb-off',    y: 'bulb-off',    g: 'bulb-green' },
  sin_datos:   { bar: '#888780', bg: '#F1EFE8', fg: '#888780', label: 'Sin datos',      r: 'bulb-off',    y: 'bulb-off',    g: 'bulb-off'   },
}

function SemaforoCard({ area, mini = false }) {
  const c = CFG[area.estado] || CFG.sin_datos
  const ls = mini ? { width: 28, height: 66 } : { width: 48, height: 110 }
  const bs = mini ? { width: 16, height: 16 } : { width: 22, height: 22 }
  return (
    <div style={{ background: '#fff', border: '0.5px solid #D4DDB8', borderRadius: 10, padding: mini ? '0.875rem 0.75rem' : '1.25rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ fontSize: mini ? 11 : 14, fontWeight: 500, marginBottom: mini ? '0.5rem' : '0.25rem' }}>{area.n}</div>
      {!mini && <div style={{ fontSize: 11, color: '#8A9E72', marginBottom: '0.75rem' }}>{area.personas} personas</div>}
      <div className="sem-light" style={{ ...ls, margin: '0 auto', marginBottom: mini ? '0.5rem' : '0.75rem' }}>
        <div className={`bulb ${c.r}`} style={bs}/>
        <div className={`bulb ${c.y}`} style={bs}/>
        <div className={`bulb ${c.g}`} style={bs}/>
      </div>
      <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 20, fontSize: 11, fontWeight: 500, background: c.bg, color: c.fg }}>{c.label}</span>
      {!mini && <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6, color: c.fg }}>{area.idx}/10</div>}
      {mini && <div style={{ fontSize: 11, color: '#5A7040', marginTop: 2 }}>{area.idx}/10</div>}
      <div style={{ height: 3, background: c.bar, position: 'absolute', bottom: 0, left: 0, right: 0 }}/>
    </div>
  )
}

export function SemaforoMini({ areas = AREAS_DEFAULT, onDetalle }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>Semáforo de clima por departamento</div>
        <button className="btn-pill" onClick={onDetalle}>Ver detalle</button>
      </div>
      <div className="grid6">{areas.map(a => <SemaforoCard key={a.n} area={a} mini/>)}</div>
    </div>
  )
}

export function SemaforoFull({ areas = AREAS_DEFAULT }) {
  return (
    <div>
      <div className="grid3" style={{ marginBottom: '1rem' }}>
        {areas.map(a => <SemaforoCard key={a.n} area={a}/>)}
      </div>
      <div className="card">
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '.75rem' }}>Lectura del semáforo</div>
        {[
          { color: '#E24B4A', label: 'Alerta',       desc: 'Índice bajo 6.0. Intervención recomendada por RH.' },
          { color: '#EF9F27', label: 'Observación',  desc: 'Señales mixtas, entre 6.0 y 7.0. Requiere seguimiento.' },
          { color: '#A8C33A', label: 'Saludable',    desc: 'Equipo en buen estado, sobre 7.0. Mantener condiciones.' },
        ].map(r => (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, marginBottom: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: r.color, flexShrink: 0 }}/>
            <span><strong>{r.label}</strong> — {r.desc}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
