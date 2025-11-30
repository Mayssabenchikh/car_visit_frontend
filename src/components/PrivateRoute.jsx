import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        fontSize: '18px'
      }}>
        Chargement...
      </div>
    )
  }

  // Si l'utilisateur n'est pas connecté, rediriger vers login avec le retour prévu
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Si un rôle est requis, vérifier que l'utilisateur a le bon rôle
  if (role) {
    // Normaliser les rôles pour la comparaison (gérer ADMIN, admin, etc.)
    const userRole = user.role?.toUpperCase()
    const requiredRole = role.toUpperCase()
    
    if (userRole !== requiredRole) {
      // Rediriger vers la page appropriée selon le rôle de l'utilisateur
      if (userRole === 'ADMIN') {
        return <Navigate to="/admin" replace />
      } else if (userRole === 'CENTER') {
        return <Navigate to="/center" replace />
      } else {
        return (
          <div style={{ 
            padding: '20px', 
            textAlign: 'center',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <h2>Accès non autorisé</h2>
            <p>Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
            <p>Rôle requis : {requiredRole}</p>
            <p>Votre rôle : {userRole}</p>
            <button 
              onClick={() => window.location.href = '/'}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              Retour à l'accueil
            </button>
          </div>
        )
      }
    }
  }

  return children
}

export default PrivateRoute

