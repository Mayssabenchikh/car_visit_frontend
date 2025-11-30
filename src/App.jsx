import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import DashboardLayout from './components/DashboardLayout'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AdminDashboard from './pages/AdminDashboard'
import AdminFAQ from './pages/AdminFAQ'
import CenterDashboard from './pages/CenterDashboard'
import UserDashboard from './pages/UserDashboard'
import Chat from './pages/Chat'
import Cars from './pages/Cars'
import Appointments from './pages/Appointments'
import CentersMap from './pages/CentersMap'
import AIFAQ from './pages/AIFAQ'
import Profile from './pages/Profile'
import './App.css'

// Component to conditionally show Navbar
const AppContent = () => {
  const location = useLocation()
  
  // Hide navbar only for admin, center dashboards, user dashboard, and chat
  // Always show navbar for centers-map
  const hideNavbarPaths = ['/admin', '/center', '/dashboard', '/chat']
  const showNavbar = location.pathname === '/centers-map' || 
                     !hideNavbarPaths.some(path => location.pathname.startsWith(path))
  
  // Debug: Log for centers-map route
  useEffect(() => {
    if (location.pathname === '/centers-map') {
      console.log('🔍 Centers Map - showNavbar:', showNavbar, 'pathname:', location.pathname)
    }
  }, [location.pathname, showNavbar])
  
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showNavbar && <Navbar />}
      <Routes>
            <Route
              path="/"
              element={
                <>
                  <Home />
                  <Footer />
                </>
              }
            />
            <Route
              path="/login"
              element={
                <>
                  <Login />
                  <Footer />
                </>
              }
            />
            <Route
              path="/signup"
              element={
                <>
                  <Signup />
                  <Footer />
                </>
              }
            />
            {/* Protected Routes */}
            <Route
              path="/cars"
              element={
                <PrivateRoute>
                  <Cars />
                  <Footer />
                </PrivateRoute>
              }
            />
            <Route
              path="/appointments"
              element={
                <PrivateRoute>
                  <Appointments />
                  <Footer />
                </PrivateRoute>
              }
            />
            <Route
              path="/centers-map"
              element={
                <PrivateRoute>
                  <CentersMap />
                  <Footer />
                </PrivateRoute>
              }
            />
            <Route
              path="/faq"
              element={
                <PrivateRoute>
                  <AIFAQ />
                  <Footer />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                  <Footer />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <PrivateRoute role="ADMIN">
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/center/*"
              element={
                <PrivateRoute role="CENTER">
                  <DashboardLayout>
                    <CenterDashboard />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <UserDashboard />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <Chat />
                  </DashboardLayout>
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppContent />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

