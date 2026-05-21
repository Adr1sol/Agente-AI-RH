import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GarnierLogo from '../components/ui/GarnierLogo'

export default function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Completá ambos campos'); return }
    setLoading(true)
    try {
      const u = await login(email, password)
      if (u.rol === 'funcionario') navigate('/bienestar')
      else navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Credenciales incorrectas')
    } finally { setLoading(false) }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '.875rem' }}><GarnierLogo size={52}/></div>
          <div style={{ fontSize: 19, fontWeight: 500, color: '#1B3A2D' }}>Garnier & Garnier</div>
          <div style={{ fontSize: 12, color: '#8A9E72', marginTop: 3 }}>HR Intelligent Platform · Enhancing Land</div>
        </div>
        {error && <div className="err-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '.875rem' }}>
            <label style={{ fontSize: 12, color: '#5A7040', display: 'block', marginBottom: 5, fontWeight: 500 }}>Correo corporativo</label>
            <input className="input" type="email" placeholder="colaborador@garnier.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"/>
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: 12, color: '#5A7040', display: 'block', marginBottom: 5, fontWeight: 500 }}>Contraseña</label>
            <input className="input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password"/>
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar a la plataforma'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: 11, color: '#8A9E72' }}>
          🔒 Acceso seguro · Identidad protegida · Datos anónimos
        </div>
        <div style={{ marginTop: '1.25rem', padding: '.875rem', background: '#F7F9F2', borderRadius: 8, fontSize: 12, color: '#5A7040' }}>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>Usuarios de prueba:</div>
          <div>rh@garnier.com · <span style={{ color: '#8A9E72' }}>garnier123</span></div>
          <div>jefe.ventas@garnier.com · <span style={{ color: '#8A9E72' }}>garnier123</span></div>
          <div>ana@garnier.com · <span style={{ color: '#8A9E72' }}>garnier123</span></div>
        </div>
      </div>
    </div>
  )
}
