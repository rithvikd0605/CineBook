import { createContext, useContext, useState, useCallback } from 'react'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cb_user')) } catch { return null }
  })

  const login = useCallback((userData, token) => {
    localStorage.setItem('cb_token', token)
    localStorage.setItem('cb_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('cb_token')
    localStorage.removeItem('cb_user')
    setUser(null)
  }, [])

  return (
    <AuthCtx.Provider value={{ user, login, logout, isAdmin: user?.role === 'ADMIN', isLoggedIn: !!user }}>
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
