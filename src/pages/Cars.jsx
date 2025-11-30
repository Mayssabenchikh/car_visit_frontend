import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { carService } from '../services/carService'
import './Cars.css'

const Cars = () => {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCar, setEditingCar] = useState(null)
  const [formData, setFormData] = useState({
    matricule: '',
    modele: '',
    ageVoiture: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadCars()
  }, [])

  const loadCars = async () => {
    try {
      setLoading(true)
      const data = await carService.getAll()
      setCars(data)
    } catch (error) {
      console.error('Error loading cars:', error)
      setError('Failed to load cars. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const carData = {
        matricule: formData.matricule,
        modele: formData.modele || null,
        ageVoiture: formData.ageVoiture ? parseInt(formData.ageVoiture) : null,
      }

      if (editingCar) {
        await carService.update(editingCar.id, carData)
        setSuccess('Car updated successfully!')
      } else {
        await carService.create(carData)
        setSuccess('Car added successfully!')
      }

      resetForm()
      loadCars()
    } catch (error) {
      console.error('Error saving car:', error)
      setError(error.response?.data?.message || 'Failed to save car. Please try again.')
    }
  }

  const handleEdit = (car) => {
    setEditingCar(car)
    setFormData({
      matricule: car.matricule || '',
      modele: car.modele || '',
      ageVoiture: car.ageVoiture || '',
    })
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    })

    if (result.isConfirmed) {
    try {
      await carService.delete(id)
      loadCars()
        Swal.fire('Deleted!', 'Car has been deleted.', 'success')
    } catch (error) {
      console.error('Error deleting car:', error)
        Swal.fire('Error!', 'Failed to delete car.', 'error')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      matricule: '',
      modele: '',
      ageVoiture: '',
    })
    setEditingCar(null)
    setShowForm(false)
    setError('')
    setTimeout(() => setSuccess(''), 3000)
  }

  if (loading) {
    return (
      <div className="cars-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading cars...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="cars-page">
      <div className="cars-header">
        <h1>🚗 My Cars</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
        >
          ➕ Add Car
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

      {showForm && (
        <div className="car-form-container">
          <div className="car-form-card">
            <div className="form-header">
              <h2>{editingCar ? 'Edit Car' : 'Add New Car'}</h2>
              <button
                className="btn-close"
                onClick={resetForm}
                aria-label="Close form"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="car-form">
              <div className="form-group">
                <label htmlFor="matricule">
                  License Plate <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="matricule"
                  value={formData.matricule}
                  onChange={(e) =>
                    setFormData({ ...formData, matricule: e.target.value })
                  }
                  required
                  placeholder="e.g., AB-123-CD"
                />
              </div>

              <div className="form-group">
                <label htmlFor="modele">Model</label>
                <input
                  type="text"
                  id="modele"
                  value={formData.modele}
                  onChange={(e) =>
                    setFormData({ ...formData, modele: e.target.value })
                  }
                  placeholder="e.g., Toyota Corolla"
                />
              </div>

              <div className="form-group">
                <label htmlFor="ageVoiture">Year</label>
                <input
                  type="number"
                  id="ageVoiture"
                  value={formData.ageVoiture}
                  onChange={(e) =>
                    setFormData({ ...formData, ageVoiture: e.target.value })
                  }
                  placeholder="e.g., 2020"
                  min="1900"
                  max={new Date().getFullYear() + 1}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingCar ? 'Update Car' : 'Add Car'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cars.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🚗</div>
          <h3>No cars yet</h3>
          <p>Add your first car to get started with booking appointments.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            Add Your First Car
          </button>
        </div>
      ) : (
        <>
          {/* Table View */}
          <div className="cars-table-container">
            <table className="cars-table">
              <thead>
                <tr>
                  <th>License Plate</th>
                  <th>Model</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cars.map((car) => (
                  <tr key={car.id}>
                    <td>
                      <strong>{car.matricule}</strong>
                    </td>
                    <td>{car.modele || 'N/A'}</td>
                    <td>{car.ageVoiture || 'N/A'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon btn-edit"
                          onClick={() => handleEdit(car)}
                          title="Edit car"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon btn-delete"
                          onClick={() => handleDelete(car.id)}
                          title="Delete car"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card View (for mobile) */}
          <div className="cars-grid">
            {cars.map((car) => (
              <div key={car.id} className="car-card">
                <div className="car-card-header">
                  <h3>{car.matricule}</h3>
                </div>
                <div className="car-card-body">
                  <div className="car-info">
                    <span className="car-label">Model:</span>
                    <span className="car-value">{car.modele || 'N/A'}</span>
                  </div>
                  <div className="car-info">
                    <span className="car-label">Year:</span>
                    <span className="car-value">{car.ageVoiture || 'N/A'}</span>
                  </div>
                </div>
                <div className="car-card-actions">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => handleEdit(car)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(car.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Cars

