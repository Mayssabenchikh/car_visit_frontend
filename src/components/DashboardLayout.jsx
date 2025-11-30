import React from 'react'
import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'
import './DashboardLayout.css'

const DashboardLayout = ({ children }) => {
  const { user } = useAuth()
  
  // Only show sidebar for ADMIN and CENTER roles, not for USER
  const showSidebar = user?.role === 'ADMIN' || user?.role === 'CENTER'
  
  return (
    <div className={`dashboard-layout ${showSidebar ? 'with-sidebar' : 'no-sidebar'}`}>
      {showSidebar && <Sidebar />}
      <div className="dashboard-main">
        <div className="dashboard-content">
          {children}
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout

