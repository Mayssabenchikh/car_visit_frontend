import React, { useState, useEffect } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { centerService } from '../services/centerService'
import { slotService } from '../services/slotService'
import { carService } from '../services/carService'
import './AppointmentForm.css'

const AppointmentForm = ({ onSuccess, onCancel, preselectedCenter }) => {
  const [centers, setCenters] = useState([])
  const [cars, setCars] = useState([])
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)
  const [timeSlots, setTimeSlots] = useState([])
  
  const [formData, setFormData] = useState({
    centerId: preselectedCenter?.id?.toString() || '',
    carId: '',
    dateVisiteId: '',
  })

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (preselectedCenter) {
      setFormData(prev => ({
        ...prev,
        centerId: preselectedCenter.id.toString(),
      }))
    }
  }, [preselectedCenter])

  useEffect(() => {
    if (formData.centerId) {
      loadSlots(formData.centerId)
    } else {
      setSlots([])
      setSelectedDate(null)
      setTimeSlots([])
    }
  }, [formData.centerId])

  // Reset selected date when center changes
  useEffect(() => {
    setSelectedDate(null)
    setTimeSlots([])
    setFormData(prev => ({ ...prev, dateVisiteId: '' }))
  }, [formData.centerId])

  const loadInitialData = async () => {
    try {
      const [centersData, carsData] = await Promise.all([
        centerService.getAll(),
        carService.getAll(),
      ])
      setCenters(centersData)
      setCars(carsData)
      
      if (carsData.length === 0) {
        setError('Please add a car first before creating an appointment')
      }
    } catch (error) {
      console.error('Error loading data:', error)
      setError('Error loading data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const loadSlots = async (centerId) => {
    setLoadingSlots(true)
    try {
      const slotsData = await slotService.getByCenter(centerId)
      console.log('Loaded slots for center', centerId, ':', slotsData)
      setSlots(Array.isArray(slotsData) ? slotsData : [])
      if (!slotsData || slotsData.length === 0) {
        setError('No available slots for this center')
      } else {
        setError('')
      }
    } catch (error) {
      console.error('Error loading slots:', error)
      setError('Error loading available slots. Please try again.')
      setSlots([])
    } finally {
      setLoadingSlots(false)
    }
  }

  // Handle date selection from calendar
  const handleDateClick = (info) => {
    // info.date is a Date object in FullCalendar
    const clickedDate = new Date(info.date)
    clickedDate.setHours(0, 0, 0, 0)
    
    console.log('Date clicked:', clickedDate, 'Total slots:', slots.length)
    
    // Filter slots for the selected date (compare only date part, ignoring timezone)
    const slotsForDate = slots.filter(slot => {
      const slotDate = new Date(slot.date)
      slotDate.setHours(0, 0, 0, 0)
      
      // Compare date components (year, month, day) to avoid timezone issues
      const matches = clickedDate.getFullYear() === slotDate.getFullYear() &&
             clickedDate.getMonth() === slotDate.getMonth() &&
             clickedDate.getDate() === slotDate.getDate()
      
      if (matches) {
        console.log('Slot matches:', slot.id, new Date(slot.date))
      }
      
      return matches
    })

    console.log('Slots for date:', slotsForDate.length)

    if (slotsForDate.length > 0) {
      setSelectedDate(clickedDate)
      // Sort slots by time
      const sortedSlots = slotsForDate.sort((a, b) => 
        new Date(a.date) - new Date(b.date)
      )
      setTimeSlots(sortedSlots)
      setFormData(prev => ({ ...prev, dateVisiteId: '' })) // Reset time selection
      setError('') // Clear any previous errors
    } else {
      setError('No available time slots for this date')
      setSelectedDate(null)
      setTimeSlots([])
    }
  }

  // Prepare calendar events from slots
  const getCalendarEvents = () => {
    // Group slots by date (using date components to avoid timezone issues)
    const datesWithSlots = {}
    slots.forEach(slot => {
      const date = new Date(slot.date)
      // Use date components to create a consistent date string (YYYY-MM-DD)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateStr = `${year}-${month}-${day}`
      if (!datesWithSlots[dateStr]) {
        datesWithSlots[dateStr] = 0
      }
      datesWithSlots[dateStr]++
    })

    // Create events for dates with available slots
    return Object.keys(datesWithSlots).map(dateStr => ({
      id: dateStr,
      title: `${datesWithSlots[dateStr]} slot${datesWithSlots[dateStr] > 1 ? 's' : ''} available`,
      start: dateStr,
      allDay: true,
      backgroundColor: '#28a745',
      borderColor: '#28a745',
      display: 'background',
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.centerId) {
      setError('Please select a center')
      return
    }
    
    if (!formData.carId) {
      setError('Please select a car')
      return
    }
    
    if (!formData.dateVisiteId) {
      setError('Please select a time slot')
      return
    }

    setSubmitting(true)
    try {
      const appointmentData = {
        centerId: parseInt(formData.centerId),
        carId: parseInt(formData.carId),
        dateVisiteId: parseInt(formData.dateVisiteId),
      }
      
      if (onSuccess) {
        await onSuccess(appointmentData)
      }
    } catch (error) {
      console.error('Error creating appointment:', error)
      setError(error.response?.data?.message || 'Error creating appointment. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Réinitialiser le créneau si le centre change
      ...(name === 'centerId' && { dateVisiteId: '' }),
    }))
    setError('')
  }

  const selectedCenter = centers.find(c => c.id === parseInt(formData.centerId))
  const selectedSlot = slots.find(s => s.id === parseInt(formData.dateVisiteId))
  const selectedCar = cars.find(c => c.id === parseInt(formData.carId))

  if (loading) {
    return (
      <div className="appointment-form-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="appointment-form-overlay" onClick={onCancel}>
      <div className="appointment-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="appointment-form-header">
          <h2>📅 New Appointment</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="appointment-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label>
              <span className="label-icon">🏢</span>
              Service Center *
            </label>
            <select
              name="centerId"
              value={formData.centerId}
              onChange={handleChange}
              required
              className="form-select"
            >
              <option value="">Select a center</option>
              {centers.map((center) => (
                <option key={center.id} value={center.id}>
                  {center.name} - {center.city}
                </option>
              ))}
            </select>
            {selectedCenter && (
              <div className="form-info">
                <p>📍 {selectedCenter.address}</p>
                <p>🏙️ {selectedCenter.city}</p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">🚗</span>
              Car *
            </label>
            {cars.length === 0 ? (
              <div className="form-warning">
                <p>⚠️ No cars available. Please add a car first.</p>
              </div>
            ) : (
              <select
                name="carId"
                value={formData.carId}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="">Select a car</option>
                {cars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.matricule} {car.modele ? `- ${car.modele}` : ''}
                  </option>
                ))}
              </select>
            )}
            {selectedCar && (
              <div className="form-info">
                <p>🚙 {selectedCar.matricule}</p>
                {selectedCar.modele && <p>Model: {selectedCar.modele}</p>}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">📅</span>
              Select Date and Time *
            </label>
            {!formData.centerId ? (
              <div className="form-info">
                <p>Please select a center first to see available time slots</p>
              </div>
            ) : loadingSlots ? (
              <div className="form-loading">
                <div className="loading-spinner"></div>
                <p>Loading available slots...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className="form-warning">
                <p>No available slots for this center</p>
              </div>
            ) : (
              <>
                {/* Calendar View */}
                <div className="appointment-calendar-container">
                  <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    headerToolbar={{
                      left: 'prev,next today',
                      center: 'title',
                      right: 'dayGridMonth,timeGridWeek',
                    }}
                    selectable={false}
                    dayMaxEvents={true}
                    weekends={true}
                    events={getCalendarEvents()}
                    dateClick={handleDateClick}
                    height="auto"
                    locale="en"
                    eventDisplay="background"
                    eventContent={(eventInfo) => {
                      // Show slot count in the event
                      return {
                        html: `<div class="slot-count-badge">${eventInfo.event.title}</div>`
                      }
                    }}
                  />
                </div>

                {/* Selected Date and Time Slots */}
                {selectedDate && (
                  <div className="selected-date-section">
                    <div className="selected-date-header">
                      <h3>📅 {selectedDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}</h3>
                      <button
                        type="button"
                        className="btn-clear-date"
                        onClick={() => {
                          setSelectedDate(null)
                          setTimeSlots([])
                          setFormData(prev => ({ ...prev, dateVisiteId: '' }))
                        }}
                      >
                        Change Date
                      </button>
                    </div>
                    <div className="time-slots-grid">
                      {timeSlots.map((slot) => (
                        <div
                          key={slot.id}
                          className={`time-slot-card ${formData.dateVisiteId === slot.id.toString() ? 'selected' : ''}`}
                          onClick={() => handleChange({ target: { name: 'dateVisiteId', value: slot.id.toString() } })}
                        >
                          <div className="time-slot-time">
                            {new Date(slot.date).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                          <input
                            type="radio"
                            name="dateVisiteId"
                            value={slot.id}
                            checked={formData.dateVisiteId === slot.id.toString()}
                            onChange={handleChange}
                            style={{ display: 'none' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!selectedDate && slots.length > 0 && (
                  <div className="form-info calendar-hint">
                    <p>👆 Click on a date in the calendar above to see available time slots</p>
                  </div>
                )}
              </>
            )}
            {selectedSlot && (
              <div className="form-info selected-slot-info">
                <p>✓ Selected: {new Date(selectedSlot.date).toLocaleString('en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}</p>
              </div>
            )}
          </div>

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
              disabled={submitting || cars.length === 0}
            >
              {submitting ? 'Creating...' : 'Create Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AppointmentForm

