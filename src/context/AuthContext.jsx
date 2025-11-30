import React, { createContext, useState, useEffect, useContext } from 'react'
import { authService } from '../services/authService'
import { userService } from '../services/userService'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Valider le token et charger les données utilisateur au démarrage
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')
      
      if (token && userData) {
        try {
          // Essayer de charger les données utilisateur depuis le backend pour valider le token
          const currentUser = await userService.getCurrent()
          const updatedUserData = {
            email: currentUser.email,
            name: currentUser.name,
            role: currentUser.role,
            userId: currentUser.id || currentUser.userId, // Support les deux formats
          }
          localStorage.setItem('user', JSON.stringify(updatedUserData))
          setUser(updatedUserData)
        } catch (error) {
          // Token invalide ou expiré
          console.error('Token invalide ou expiré:', error)
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setUser(null)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    }
    
    initAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password })
      localStorage.setItem('token', response.token)
      const userData = {
        email: response.email,
        name: response.name,
        role: response.role,
        userId: response.userId,
      }
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      return response
    } catch (error) {
      throw error
    }
  }

  const signup = async (data) => {
    try {
      const response = await authService.signup(data)
      localStorage.setItem('token', response.token)
      const userData = {
        email: response.email,
        name: response.name,
        role: response.role,
        userId: response.userId,
      }
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      return response
    } catch (error) {
      throw error
    }
  }

  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
    }
  }

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

