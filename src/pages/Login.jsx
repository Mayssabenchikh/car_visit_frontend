import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Si l'utilisateur est déjà connecté, rediriger
  useEffect(() => {
    if (user) {
      const userRole = user.role?.toUpperCase()
      if (userRole === 'ADMIN') {
        navigate('/admin', { replace: true })
      } else if (userRole === 'CENTER') {
        navigate('/center', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      const user = JSON.parse(localStorage.getItem('user'))
      
      // Normaliser le rôle pour la comparaison
      const userRole = user.role?.toUpperCase()
      
      // Récupérer la page d'origine (si redirigé depuis une route protégée)
      const from = location.state?.from?.pathname || null
      
      // Rediriger selon le rôle ou vers la page d'origine
      if (from && from !== '/login' && from !== '/signup') {
        // Vérifier que l'utilisateur a le bon rôle pour accéder à cette page
        if (from.startsWith('/admin') && userRole === 'ADMIN') {
          navigate(from, { replace: true })
        } else if (from.startsWith('/center') && userRole === 'CENTER') {
          navigate(from, { replace: true })
        } else if (!from.startsWith('/admin') && !from.startsWith('/center')) {
          navigate(from, { replace: true })
        } else {
          // L'utilisateur n'a pas le bon rôle, rediriger selon son rôle
          if (userRole === 'ADMIN') {
            navigate('/admin', { replace: true })
          } else if (userRole === 'CENTER') {
            navigate('/center', { replace: true })
          } else {
            navigate('/dashboard', { replace: true })
          }
        }
      } else {
        // Pas de page d'origine, rediriger selon le rôle
        if (userRole === 'ADMIN') {
          navigate('/admin', { replace: true })
        } else if (userRole === 'CENTER') {
          navigate('/center', { replace: true })
        } else {
          navigate('/dashboard', { replace: true })
        }
      }
    } catch (err) {
      setError('Incorrect email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="auth-link">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  )
}

export default Login

