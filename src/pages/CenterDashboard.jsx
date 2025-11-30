import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Swal from 'sweetalert2'
import { useAuth } from '../context/AuthContext'
import { appointmentService } from '../services/appointmentService'
import { slotService } from '../services/slotService'
import { userService } from '../services/userService'
import { centerService } from '../services/centerService'
import Calendar from '../components/Calendar'
import SlotForm from '../components/SlotForm'
import Profile from '../pages/Profile'
import './CenterDashboard.css'

const CenterDashboard = () => {
  const location = useLocation()
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [slots, setSlots] = useState([])
  const [center, setCenter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [centerId, setCenterId] = useState(null)
  const [showSlotForm, setShowSlotForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)

  // Determine current section based on pathname
  const getCurrentSection = () => {
    const path = location.pathname
    if (path === '/center' || path === '/center/') return 'dashboard'
    if (path === '/center/calendar') return 'calendar'
    if (path === '/center/appointments') return 'appointments'
    if (path === '/center/profile') return 'profile'
    return 'dashboard'
  }

  const currentSection = getCurrentSection()

  useEffect(() => {
    loadData()
  }, [currentSection])


  const loadData = async () => {
    try {
      setLoading(true)
      const currentUser = await userService.getCurrent()
      const userCenterId = currentUser.centerId
      setCenterId(userCenterId)
      
      if (userCenterId) {
        // Load center information
        const centerData = await centerService.getById(userCenterId)
        setCenter(centerData)
        
        // Load appointments for this center (backend already filters by center for CENTER role)
        const appointmentsData = await appointmentService.getAll()
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : [])
        
        // Load slots for this center
        const slotsData = await slotService.getByCenter(userCenterId)
        setSlots(Array.isArray(slotsData) ? slotsData : [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error Loading Data',
        text: 'Failed to load data. Please refresh the page.',
        timer: 3000,
        showConfirmButton: false
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSlot = async (date) => {
    if (!centerId) {
      throw new Error('You must be associated with a center')
    }
    
    try {
      const result = await slotService.create(centerId, date)
      // Verify the slot was created by checking the response
      if (!result || !result.id) {
        throw new Error('Slot creation failed: No response from server')
      }
      return result
    } catch (error) {
      console.error('Error creating slot:', error)
      throw error
    }
  }

  const handleSlotFormSuccess = async () => {
    // Reload data to get the latest slots from the database
    await loadData()
    setShowSlotForm(false)
    setSelectedDate(null)
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Slot(s) created successfully!',
      timer: 3000,
      showConfirmButton: false
    })
  }

  const handleSlotFormCancel = () => {
    // Just close the form without showing any alert
    setShowSlotForm(false)
    setSelectedDate(null)
  }

  const handleDateClick = (dateStr) => {
    setSelectedDate(dateStr)
    setShowSlotForm(true)
  }


  const handleUpdateStatus = async (id, status) => {
    try {
      await appointmentService.updateStatus(id, status)
      await loadData()
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `Appointment ${status.toLowerCase()} successfully!`,
        timer: 2000,
        showConfirmButton: false
      })
    } catch (error) {
      console.error('Error updating status:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to update appointment status.'
      })
    }
  }

  // Calculate KPIs
  const totalAppointments = appointments.length
  const pendingAppointments = appointments.filter(apt => apt.status === 'PENDING').length
  const acceptedAppointments = appointments.filter(apt => apt.status === 'ACCEPTED').length
  const deniedAppointments = appointments.filter(apt => apt.status === 'DENIED').length
  const totalSlots = slots.length

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading...</p>
        </div>
      </div>
    )
  }

  if (!centerId) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-section">
          <div className="error-message">
            ⚠️ You are not associated with a center. Please contact an administrator.
          </div>
        </div>
      </div>
    )
  }

  // Render Dashboard Section (KPIs)
  const renderDashboard = () => (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>📊 Dashboard Overview</h2>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card stat-card-total">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <div className="stat-value">{totalAppointments}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>
        
        <div className="stat-card stat-card-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <div className="stat-value">{pendingAppointments}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
        
        <div className="stat-card stat-card-accepted">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-value">{acceptedAppointments}</div>
            <div className="stat-label">Accepted</div>
          </div>
        </div>
        
        <div className="stat-card stat-card-denied">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <div className="stat-value">{deniedAppointments}</div>
            <div className="stat-label">Denied</div>
          </div>
        </div>
        
        <div className="stat-card stat-card-total-slots">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <div className="stat-value">{totalSlots}</div>
            <div className="stat-label">Available Slots</div>
          </div>
        </div>
      </div>

      {center && (
        <div className="center-info-card" style={{ marginTop: '2rem', padding: '1.5rem', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '1rem', color: '#2d3748' }}>Center Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <strong>Name:</strong> {center.name}
            </div>
            <div>
              <strong>Address:</strong> {center.address}
            </div>
            <div>
              <strong>City:</strong> {center.city}
            </div>
            {center.latitude && center.longitude && (
              <div>
                <strong>Location:</strong> {center.latitude.toFixed(4)}, {center.longitude.toFixed(4)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )

  // Render Calendar Section
  const renderCalendar = () => (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>📅 Calendar - Manage Slots</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setSelectedDate(null)
            setShowSlotForm(true)
          }}
        >
          ➕ New Slot
        </button>
      </div>

      {showSlotForm && (
        <SlotForm
          onSuccess={handleCreateSlot}
          onSuccessCallback={handleSlotFormSuccess}
          onCancel={handleSlotFormCancel}
          initialDate={selectedDate}
        />
      )}

      <Calendar
        slots={slots}
        onDateClick={handleDateClick}
        centerId={centerId}
        onSlotDeleted={() => {
          loadData()
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: 'Slot deleted successfully!',
            timer: 3000,
            showConfirmButton: false
          })
        }}
      />

    </div>
  )

  // Render Appointments Section
  const renderAppointments = () => (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>📋 Appointments ({appointments.length})</h2>
      </div>
      
      {appointments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-text">No appointments at the moment</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Vehicle</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((apt) => (
                <tr key={apt.id}>
                  <td>{apt.id}</td>
                  <td><strong>{apt.userName || apt.user?.name || 'N/A'}</strong></td>
                  <td>{apt.carMatricule || apt.car?.matricule || 'N/A'}</td>
                  <td>
                    {apt.dateVisite ? new Date(apt.dateVisite).toLocaleString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'}
                  </td>
                  <td>
                    <span className={`badge badge-${(apt.status || 'PENDING').toLowerCase()}`}>
                      {apt.status || 'PENDING'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {apt.status === 'PENDING' && (
                        <>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(apt.id, 'ACCEPTED')}
                          >
                            ✅ Accept
                          </button>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              Swal.fire({
                                title: 'Cancel Appointment?',
                                text: 'Are you sure you want to cancel this appointment?',
                                icon: 'warning',
                                showCancelButton: true,
                                confirmButtonColor: '#dc3545',
                                cancelButtonColor: '#6c757d',
                                confirmButtonText: 'Yes, cancel it',
                                cancelButtonText: 'No, keep it'
                              }).then((result) => {
                                if (result.isConfirmed) {
                                  handleUpdateStatus(apt.id, 'DENIED')
                                }
                              })
                            }}
                          >
                            ❌ Cancel
                          </button>
                        </>
                      )}
                      {apt.status === 'ACCEPTED' && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            Swal.fire({
                              title: 'Cancel Appointment?',
                              text: 'Are you sure you want to cancel this accepted appointment?',
                              icon: 'warning',
                              showCancelButton: true,
                              confirmButtonColor: '#dc3545',
                              cancelButtonColor: '#6c757d',
                              confirmButtonText: 'Yes, cancel it',
                              cancelButtonText: 'No, keep it'
                            }).then((result) => {
                              if (result.isConfirmed) {
                                handleUpdateStatus(apt.id, 'DENIED')
                              }
                            })
                          }}
                        >
                          ❌ Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  // Render Profile Section
  const renderProfile = () => (
    <div className="dashboard-section">
      <Profile />
    </div>
  )

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>🏢 Center Dashboard</h1>
        {center && (
          <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: '500' }}>
            {center.name}
          </div>
        )}
      </div>

      {currentSection === 'dashboard' && renderDashboard()}
      {currentSection === 'calendar' && renderCalendar()}
      {currentSection === 'appointments' && renderAppointments()}
      {currentSection === 'profile' && renderProfile()}
    </div>
  )
}

export default CenterDashboard
