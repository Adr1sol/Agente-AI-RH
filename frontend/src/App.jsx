import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar    from './components/Navbar'
import Footer    from './components/Footer'
import Login     from './pages/Login'
import Dashboard from './pages/Dashboard'
import Bienestar from './pages/Bienestar'
import Talento   from './pages/Talento'
import Analiticos from './pages/Analiticos'
import { SemaforoPage, Configuracion } from './pages/OtherPages'

function Guard({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace/>
  if (roles && !roles.includes(user.rol)) {
    return <Navigate to={user.rol === 'funcionario' ? '/bienestar' : '/dashboard'} replace/>
  }
  return children
}

function Home() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace/>
  return <Navigate to={user.rol === 'funcionario' ? '/bienestar' : '/dashboard'} replace/>
}

function Layout() {
  const { user } = useAuth()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar/>
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/login"          element={<Login/>}/>
          <Route path="/"               element={<Home/>}/>
          <Route path="/dashboard"      element={<Guard roles={['rh','jefatura']}><Dashboard/></Guard>}/>
          <Route path="/bienestar"      element={<Guard><Bienestar/></Guard>}/>
          <Route path="/talento"        element={<Guard><Talento/></Guard>}/>
          <Route path="/analiticos"     element={<Guard roles={['rh']}><Analiticos/></Guard>}/>
          <Route path="/semaforo"       element={<Guard><SemaforoPage/></Guard>}/>
          <Route path="/configuracion"  element={<Guard roles={['rh']}><Configuracion/></Guard>}/>
          <Route path="*"               element={<Home/>}/>
        </Routes>
      </div>
      {user && <Footer/>}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout/>
      </BrowserRouter>
    </AuthProvider>
  )
}
