import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user]  = useState(() => { try { return JSON.parse(localStorage.getItem('gb_user')) } catch { return null } })
  const [, setU] = useState(user)
  const [authUser, setAuthUser] = useState(user)

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('gb_token', data.token)
    localStorage.setItem('gb_user', JSON.stringify(data.user))
    setAuthUser(data.user)
    return data.user
  }

  function logout() {
    localStorage.removeItem('gb_token')
    localStorage.removeItem('gb_user')
    setAuthUser(null)
  }

  return <Ctx.Provider value={{ user: authUser, login, logout }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
