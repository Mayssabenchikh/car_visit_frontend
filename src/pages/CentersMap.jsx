import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { centerService } from '../services/centerService'
import { appointmentService } from '../services/appointmentService'
import CenterMap from '../components/CenterMap'
import AppointmentForm from '../components/AppointmentForm'
import './CentersMap.css'

const CentersMap = () => {
  const [centers, setCenters] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCenter, setSelectedCenter] = useState(null)
  const [showAppointmentForm, setShowAppointmentForm] = useState(false)
  const [appointmentCenter, setAppointmentCenter] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)

  useEffect(() => {
    loadCenters()
  }, [])

  const loadCenters = async () => {
    try {
      setLoading(true)
      const data = await centerService.getAll()
      setCenters(data)
    } catch (error) {
      console.error('Error loading centers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCenterClick = (center) => {
    setSelectedCenter(center)
  }

  const handleBookAppointment = (center) => {
    setAppointmentCenter(center)
    setShowAppointmentForm(true)
    setSelectedCenter(null) // Close center details modal if open
  }

  const handleCreateAppointment = async (appointmentData) => {
    try {
      await appointmentService.create(appointmentData)
      setShowAppointmentForm(false)
      setAppointmentCenter(null)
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

  const handleCancelAppointment = () => {
    setShowAppointmentForm(false)
    setAppointmentCenter(null)
    setErrorMessage('')
  }

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null
    
    const R = 6371 // Radius of the Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const findNearestCenter = () => {
    // Get user's location (if available)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude
          const userLon = position.coords.longitude

          let nearest = null
          let minDistance = Infinity

          centers.forEach((center) => {
            if (center.latitude && center.longitude) {
              const distance = calculateDistance(
                userLat,
                userLon,
                center.latitude,
                center.longitude
              )
              if (distance !== null && distance < minDistance) {
                minDistance = distance
                nearest = center
              }
            }
          })

          if (nearest) {
            setSelectedCenter(nearest)
            Swal.fire({
              icon: 'info',
              title: 'Nearest Center Found',
              html: `<strong>${nearest.name}</strong><br>${minDistance.toFixed(2)} km away`,
              showConfirmButton: true
            })
          }
        },
        (error) => {
          console.error('Error getting location:', error)
          Swal.fire({
            icon: 'warning',
            title: 'Location Error',
            text: 'Unable to get your location. Please select a center manually.'
          })
        }
      )
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Not Supported',
        text: 'Geolocation is not supported by your browser.'
      })
    }
  }

  if (loading) {
    return (
      <div className="centers-map-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading centers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="centers-map-page">
      <div className="centers-map-header">
        <h1>📍 Centers Map</h1>
        <div className="header-actions">
          <button
            className="btn btn-outline"
            onClick={findNearestCenter}
          >
            🔍 Find Nearest Center
          </button>
        </div>
      </div>

      <div className="centers-map-content">
        {/* Map Section */}
        <div className="map-section">
          <div className="map-container">
            <CenterMap centers={centers} />
          </div>
        </div>

        {/* Centers List */}
        <div className="centers-list-section">
          <h2>All Centers ({centers.length})</h2>
          {centers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🏢</div>
              <p>No centers available</p>
            </div>
          ) : (
            <>
            <div className="centers-list">
                {centers
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((center) => (
                <div
                  key={center.id}
                  className={`center-item ${
                    selectedCenter?.id === center.id ? 'selected' : ''
                  }`}
                  onClick={() => handleCenterClick(center)}
                >
                  <div className="center-item-header">
                    <h3>{center.name}</h3>
                    {center.latitude && center.longitude && (
                      <span className="center-badge">📍 Located</span>
                    )}
                  </div>
                  <div className="center-item-body">
                    <p className="center-address">
                      📍 {center.address}
                    </p>
                    <p className="center-city">🏙️ {center.city}</p>
                    {center.latitude && center.longitude && (
                      <p className="center-coords">
                        {center.latitude.toFixed(4)}, {center.longitude.toFixed(4)}
                      </p>
                    )}
                  </div>
                  <div className="center-item-actions">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleBookAppointment(center)
                      }}
                    >
                      Book Appointment
                    </button>
                  </div>
                </div>
              ))}
            </div>
              
              {/* Pagination */}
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
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="success-message-overlay">
          <div className="success-message-box">
            <span className="success-icon">✓</span>
            <p>{successMessage}</p>
          </div>
        </div>
      )}

      {/* Selected Center Details */}
      {selectedCenter && (
        <div className="selected-center-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{selectedCenter.name}</h2>
              <button
                className="btn-close"
                onClick={() => setSelectedCenter(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="center-detail">
                <strong>Address:</strong>
                <p>{selectedCenter.address}</p>
              </div>
              <div className="center-detail">
                <strong>City:</strong>
                <p>{selectedCenter.city}</p>
              </div>
              {selectedCenter.latitude && selectedCenter.longitude && (
                <div className="center-detail">
                  <strong>Coordinates:</strong>
                  <p>
                    {selectedCenter.latitude.toFixed(4)},{' '}
                    {selectedCenter.longitude.toFixed(4)}
                  </p>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-primary"
                onClick={() => handleBookAppointment(selectedCenter)}
              >
                Book Appointment
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedCenter(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Form Modal */}
      {showAppointmentForm && (
        <AppointmentForm
          onSuccess={handleCreateAppointment}
          onCancel={handleCancelAppointment}
          preselectedCenter={appointmentCenter}
        />
      )}
    </div>
  )
}

export default CentersMap

