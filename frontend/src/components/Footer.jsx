import GarnierLogo from './ui/GarnierLogo'

export default function Footer() {
  return (
    <footer className="footer">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, color: '#1B3A2D' }}>
        <GarnierLogo size={22} /> Garnier & Garnier
      </div>
      <div style={{ color: '#8A9E72' }}>Garnier & Garnier © 2024 · Alineado al Journey Map</div>
      <div style={{ display: 'flex', gap: 20 }}>
        {['Soporte de RRHH', 'Política de datos', 'Términos de servicio'].map(l => (
          <button key={l} style={{ color: '#5A7040', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'inherit', fontSize: 12 }}>{l}</button>
        ))}
      </div>
    </footer>
  )
}
