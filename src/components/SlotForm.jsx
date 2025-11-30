import React, { useState } from 'react'
import Swal from 'sweetalert2'
import './SlotForm.css'

const SlotForm = ({ onSuccess, onSuccessCallback, onCancel, initialDate = null }) => {
  const [formData, setFormData] = useState({
    date: initialDate ? initialDate.split('T')[0] : '',
    time: initialDate ? initialDate.split('T')[1]?.substring(0, 5) : '09:00',
    duration: 30,
    quantity: 1,
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.date) {
      setError('Please select a date')
      return
    }

    if (!formData.time) {
      setError('Please select a time')
      return
    }

    setSubmitting(true)
    setError('')
    
    try {
      // Créer les créneaux selon la quantité
      const baseDateTime = new Date(`${formData.date}T${formData.time}`)
      const slotsToCreate = []
      
      // Préparer tous les créneaux à créer
      for (let i = 0; i < formData.quantity; i++) {
        const slotDateTime = new Date(baseDateTime)
        slotDateTime.setMinutes(slotDateTime.getMinutes() + (i * formData.duration))
        slotsToCreate.push(slotDateTime.toISOString())
      }
      
      // Créer tous les créneaux
      let createdCount = 0
      const errors = []
      
      for (let i = 0; i < slotsToCreate.length; i++) {
        const slotDate = slotsToCreate[i]
        try {
          if (onSuccess) {
            await onSuccess(slotDate)
            createdCount++
          }
        } catch (slotError) {
          console.error(`Error creating slot ${i + 1}:`, slotError)
          errors.push(`Slot ${i + 1}: ${slotError.response?.data?.message || 'Unknown error'}`)
          if (createdCount === 0) {
            throw slotError
          }
        }
      }
      
      if (errors.length > 0 && createdCount > 0) {
        setError(`${createdCount} slot(s) created successfully. Errors: ${errors.join(', ')}`)
        setSubmitting(false)
        // Still call success callback to reload data even if there were some errors
        if (onSuccessCallback) {
          onSuccessCallback()
        }
        return
      }
      
      // Fermer le formulaire si au moins un créneau a été créé sans erreur
      if (createdCount > 0) {
        setSubmitting(false)
        // Call the success callback to reload data and show success message
        if (onSuccessCallback) {
          onSuccessCallback()
        } else if (onCancel) {
          // Fallback to onCancel if no callback provided
          onCancel()
        }
      } else {
        setSubmitting(false)
      }
    } catch (error) {
      console.error('Error creating slot:', error)
      setError(error.response?.data?.message || error.message || 'Error creating slot')
      setSubmitting(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
    setError('')
  }

  // Calculer la date minimale (aujourd'hui)
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="slot-form-overlay" onClick={onCancel}>
      <div className="slot-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="slot-form-header">
          <h2>📅 Create Slot</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="slot-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label>
              <span className="label-icon">📆</span>
              Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={today}
              required
              className="form-input"
            />
            {formData.date && (
              <div className="form-info">
                <p>Selected date: {new Date(formData.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}</p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">🕐</span>
              Time *
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">⏱️</span>
              Duration (minutes)
            </label>
            <select
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="form-select"
            >
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="90">1h30</option>
              <option value="120">2 hours</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">🔢</span>
              Number of consecutive slots
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              max="10"
              className="form-input"
            />
            <div className="form-info">
              <p>Create multiple consecutive slots automatically</p>
            </div>
          </div>

          {formData.quantity > 1 && (
            <div className="form-preview">
              <h4>Preview:</h4>
              <div className="preview-slots">
                {Array.from({ length: Math.min(formData.quantity, 5) }).map((_, i) => {
                  const slotDateTime = new Date(`${formData.date}T${formData.time}`)
                  slotDateTime.setMinutes(slotDateTime.getMinutes() + (i * formData.duration))
                  const endDateTime = new Date(slotDateTime)
                  endDateTime.setMinutes(endDateTime.getMinutes() + parseInt(formData.duration))
                  
                  return (
                    <div key={i} className="preview-slot">
                      <span>{slotDateTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>→</span>
                      <span>{endDateTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  )
                })}
                {formData.quantity > 5 && (
                  <div className="preview-more">+ {formData.quantity - 5} more slots...</div>
                )}
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : `Create ${formData.quantity > 1 ? formData.quantity + ' slots' : 'slot'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SlotForm

