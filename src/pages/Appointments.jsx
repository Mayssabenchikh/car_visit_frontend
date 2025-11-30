import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { appointmentService } from '../services/appointmentService'
import { centerService } from '../services/centerService'
import { carService } from '../services/carService'
import { slotService } from '../services/slotService'
import AppointmentForm from '../components/AppointmentForm'
import './Appointments.css'

const Appointments = () => {
  const [appointments, setAppointments] = useState([])
  const [centers, setCenters] = useState([])
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedCenter, setSelectedCenter] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Pagination state for centers
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(6)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [appointmentsData, centersData, carsData] = await Promise.all([
        appointmentService.getAll(),
        centerService.getAll(),
        carService.getAll(),
      ])
      setAppointments(appointmentsData)
      setCenters(centersData)
      setCars(carsData)
    } catch (error) {
      console.error('Error loading data:', error)
      setError('Failed to load data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAppointment = async (appointmentData) => {
    try {
      await appointmentService.create(appointmentData)
      setShowForm(false)
      loadData()
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Appointment booked successfully!',
        timer: 3000,
        showConfirmButton: false
      })
    } catch (error) {
      console.error('Error creating appointment:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to create appointment. Please try again.'
      })
      throw error
    }
  }

  const handleCenterSelect = (center) => {
    setSelectedCenter(center)
    setShowForm(true)
  }

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACCEPTED':
        return 'badge-success'
      case 'DENIED':
        return 'badge-error'
      case 'PENDING':
        return 'badge-warning'
      default:
        return 'badge-default'
    }
  }

  if (loading) {
    return (
      <div className="appointments-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading appointments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="appointments-page">
      <div className="appointments-header">
        <h1>📅 Appointment Booking</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setSelectedCenter(null)
            setShowForm(true)
          }}
        >
          ➕ Book Appointment
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span> {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span>✓</span> {success}
        </div>
      )}

      {/* Centers List */}
      <div className="centers-section">
        <h2>Available Centers ({centers.length})</h2>
        {centers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏢</div>
            <p>No centers available</p>
          </div>
        ) : (
          <>
        <div className="centers-grid">
              {centers
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map((center) => (
            <div key={center.id} className="center-card">
              <div className="center-card-header">
                <h3>{center.name}</h3>
              </div>
              <div className="center-card-body">
                <p className="center-address">📍 {center.address}</p>
                <p className="center-city">🏙️ {center.city}</p>
                {center.latitude && center.longitude && (
                  <p className="center-coords">
                    📍 {center.latitude.toFixed(4)}, {center.longitude.toFixed(4)}
                  </p>
                )}
              </div>
              <div className="center-card-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleCenterSelect(center)}
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
            
            {/* Pagination for Centers */}
            {centers.length > itemsPerPage && (
              <div className="pagination">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {Math.ceil(centers.length / itemsPerPage)}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setCurrentPage(prev => Math.min(Math.ceil(centers.length / itemsPerPage), prev + 1))}
                  disabled={currentPage === Math.ceil(centers.length / itemsPerPage)}
                >
                  Next
                </button>
          </div>
            )}
          </>
        )}
      </div>

      {/* Appointments List */}
      <div className="appointments-section">
        <h2>My Appointments ({appointments.length})</h2>
        {appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📅</div>
            <h3>No appointments yet</h3>
            <p>Book your first appointment to get started.</p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setSelectedCenter(null)
                setShowForm(true)
              }}
            >
              Book Your First Appointment
            </button>
          </div>
        ) : (
          <div className="appointments-table-container">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Center</th>
                  <th>Car</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td>#{apt.id}</td>
                    <td>
                      <strong>{apt.centerName || 'N/A'}</strong>
                    </td>
                    <td>{apt.carMatricule || 'N/A'}</td>
                    <td>
                      {apt.dateVisite
                        ? new Date(apt.dateVisite).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'N/A'}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(apt.status)}`}>
                        {apt.status || 'PENDING'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Appointment Form Modal */}
      {showForm && (
        <AppointmentForm
          onSuccess={handleCreateAppointment}
          onCancel={() => {
            setShowForm(false)
            setSelectedCenter(null)
            setError('')
          }}
          preselectedCenter={selectedCenter}
        />
      )}
    </div>
  )
}

export default Appointments

