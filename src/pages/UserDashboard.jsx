import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { centerService } from '../services/centerService'
import { carService } from '../services/carService'
import { appointmentService } from '../services/appointmentService'
import AppointmentForm from '../components/AppointmentForm'
import CenterMap from '../components/CenterMap'
import './Dashboard.css'

const UserDashboard = () => {
  const [centers, setCenters] = useState([])
  const [cars, setCars] = useState([])
  const [appointments, setAppointments] = useState([])
  const [showCarForm, setShowCarForm] = useState(false)
  const [showAppointmentForm, setShowAppointmentForm] = useState(false)
  const [carForm, setCarForm] = useState({
    matricule: '',
    modele: '',
    ageVoiture: '',
  })
  const [loading, setLoading] = useState(true)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [centersData, carsData, appointmentsData] = await Promise.all([
        centerService.getAll(),
        carService.getAll(),
        appointmentService.getAll(),
      ])
      setCenters(centersData)
      setCars(carsData)
      setAppointments(appointmentsData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCar = async (e) => {
    e.preventDefault()
    try {
      await carService.create({
        ...carForm,
        ageVoiture: parseInt(carForm.ageVoiture),
      })
      setShowCarForm(false)
      setCarForm({ matricule: '', modele: '', ageVoiture: '' })
      loadData()
    } catch (error) {
      console.error('Error creating car:', error)
    }
  }

  const handleCreateAppointment = async (appointmentData) => {
    try {
      await appointmentService.create(appointmentData)
      setShowAppointmentForm(false)
      loadData()
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Appointment created successfully!',
        timer: 3000,
        showConfirmButton: false
      })
    } catch (error) {
      console.error('Error creating appointment:', error)
      throw error
    }
  }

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

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>📅 My Appointments</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowAppointmentForm(true)}
        >
          ➕ New Appointment
        </button>
      </div>

      {showAppointmentForm && (
        <AppointmentForm
          onSuccess={handleCreateAppointment}
          onCancel={() => setShowAppointmentForm(false)}
        />
      )}

      <div className="dashboard-section">
        <div className="section-header">
          <h2>My Vehicles</h2>
          <button
            className="btn btn-outline"
            onClick={() => setShowCarForm(!showCarForm)}
          >
            {showCarForm ? 'Cancel' : '➕ Add Vehicle'}
          </button>
        </div>

        {showCarForm && (
          <form onSubmit={handleCreateCar} className="card">
            <div className="form-group">
              <label>License Plate</label>
              <input
                type="text"
                value={carForm.matricule}
                onChange={(e) =>
                  setCarForm({ ...carForm, matricule: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Model</label>
              <input
                type="text"
                value={carForm.modele}
                onChange={(e) =>
                  setCarForm({ ...carForm, modele: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Vehicle Age (years)</label>
              <input
                type="number"
                value={carForm.ageVoiture}
                onChange={(e) =>
                  setCarForm({ ...carForm, ageVoiture: e.target.value })
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </form>
        )}

        <div className="grid">
          {cars.map((car) => (
            <div key={car.id} className="card">
              <h3>Vehicle {car.matricule}</h3>
              <p>Model: {car.modele || 'N/A'}</p>
              <p>Age: {car.ageVoiture || 'N/A'} years</p>
            </div>
          ))}
        </div>
      </div>

      {cars.length === 0 && (
        <div className="dashboard-section">
          <div className="empty-state">
            <div className="empty-state-icon">🚗</div>
            <p className="empty-state-text">
              You don't have any vehicles yet. Add your first vehicle to get started.
            </p>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <h2>Service Centers</h2>
        <div className="grid">
          {centers.map((center) => (
            <div key={center.id} className="card">
              <h3>{center.name}</h3>
              <p>📍 {center.address}</p>
              <p>🏙️ {center.city}</p>
              {center.latitude && center.longitude && (
                <p className="card-meta">
                  📍 {center.latitude.toFixed(4)}, {center.longitude.toFixed(4)}
                </p>
              )}
            </div>
          ))}
        </div>
        {centers.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🏢</div>
            <p className="empty-state-text">No service centers available</p>
          </div>
        )}
      </div>

      <div className="dashboard-section">
        <h2>Centers Map</h2>
        <CenterMap centers={centers} />
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>My Appointments ({appointments.length})</h2>
        </div>
        {appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📅</div>
            <p className="empty-state-text">
              You don't have any appointments yet. Create your first appointment!
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Center</th>
                  <th>Vehicle</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td>{apt.id}</td>
                    <td>{apt.centerName}</td>
                    <td>{apt.carMatricule}</td>
                    <td>
                      {new Date(apt.dateVisite).toLocaleString('en-US')}
                    </td>
                    <td>
                      <span className={`badge badge-${apt.status.toLowerCase()}`}>
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserDashboard

