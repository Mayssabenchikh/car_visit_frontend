import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

const Sidebar = () => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => {
    if (path === '/admin' || path === '/center') {
      return location.pathname === path || location.pathname === `${path}/` ? 'active' : ''
    }
    return location.pathname.startsWith(path) ? 'active' : ''
  }

  const userMenuItems = [
    { path: '/appointments', label: 'My Appointments', icon: '📅' },
    { path: '/chat', label: 'AI Chat', icon: '💬' },
  ]

  const adminMenuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/centers', label: 'Centers', icon: '🏢' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
    { path: '/admin/appointments', label: 'Appointments', icon: '📋' },
    { path: '/admin/contacts', label: 'Contacts', icon: '📧' },
    { path: '/admin/faqs', label: 'FAQs', icon: '❓' },
  ]

  const centerMenuItems = [
    { path: '/center', label: 'Dashboard', icon: '📊' },
    { path: '/center/calendar', label: 'Calendar', icon: '📅' },
    { path: '/center/appointments', label: 'Appointments', icon: '📋' },
  ]

  const getMenuItems = () => {
    if (user?.role === 'ADMIN') return adminMenuItems
    if (user?.role === 'CENTER') return centerMenuItems
    return userMenuItems
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">🚗</span>
          <span className="logo-text">
            {user?.role === 'ADMIN' ? 'Admin' : user?.role === 'CENTER' ? 'Center' : 'My Space'}
          </span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <ul className="sidebar-menu">
          {getMenuItems().map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`sidebar-link ${isActive(item.path)}`}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.email || 'User'}</div>
            <div className="user-role">{user?.role || 'USER'}</div>
          </div>
        </div>
        <div className="sidebar-actions">
          <Link
            to={user?.role === 'ADMIN' ? '/admin/profile' : user?.role === 'CENTER' ? '/center/profile' : '/profile'}
            className="sidebar-action-btn"
          >
            <span className="sidebar-action-icon">👤</span>
            <span>Edit Profile</span>
          </Link>
          <button
            className="sidebar-action-btn sidebar-logout-btn"
            onClick={async () => {
              await logout()
              navigate('/')
            }}
          >
            <span className="sidebar-action-icon">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

