/**
 * Calendar Service
 * 
 * This service provides integration with external calendar APIs (Calendly).
 * For now, it uses a mock implementation. To use real APIs:
 * 
 * Calendly API:
 * - Sign up at https://calendly.com
 * - Get your API token from https://calendly.com/integrations/api_webhooks
 * - Replace the mock functions with real API calls
 */

// Configuration - Set your API keys here
const CALENDLY_API_TOKEN = process.env.REACT_APP_CALENDLY_API_TOKEN || ''
const USE_CALENDLY = process.env.REACT_APP_USE_CALENDLY === 'true'

/**
 * Get available time slots from Calendly
 * @param {string} eventType - The Calendly event type UUID
 * @param {string} startDate - Start date in ISO format
 * @param {string} endDate - End date in ISO format
 */
export const getCalendlyAvailability = async (eventType, startDate, endDate) => {
  if (!USE_CALENDLY || !CALENDLY_API_TOKEN) {
    console.warn('Calendly API not configured, using mock data')
    return getMockAvailability(startDate, endDate)
  }

  try {
    const response = await fetch(
      `https://api.calendly.com/event_type_available_times?event_type=${eventType}&start_time=${startDate}&end_time=${endDate}`,
      {
        headers: {
          'Authorization': `Bearer ${CALENDLY_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch Calendly availability')
    }

    const data = await response.json()
    return data.collection.map(item => ({
      id: item.start_time,
      start: item.start_time,
      end: item.end_time,
      available: true,
    }))
  } catch (error) {
    console.error('Error fetching Calendly availability:', error)
    return getMockAvailability(startDate, endDate)
  }
}


/**
 * Mock availability generator for development/testing
 */
const getMockAvailability = (startDate, endDate) => {
  const slots = []
  const start = new Date(startDate)
  const end = new Date(endDate)
  const current = new Date(start)

  // Generate slots every 30 minutes during business hours (9 AM - 5 PM)
  while (current < end) {
    const hour = current.getHours()
    if (hour >= 9 && hour < 17) {
      slots.push({
        id: current.toISOString(),
        start: new Date(current).toISOString(),
        end: new Date(current.getTime() + 30 * 60000).toISOString(),
        available: true,
      })
    }
    current.setMinutes(current.getMinutes() + 30)
  }

  return slots
}

/**
 * Create a booking in Calendly
 * @param {Object} bookingData - Booking information
 */
export const createCalendlyBooking = async (bookingData) => {
  if (!USE_CALENDLY || !CALENDLY_API_TOKEN) {
    console.warn('Calendly API not configured, booking not created')
    return { success: false, message: 'Calendly API not configured' }
  }

  try {
    const response = await fetch('https://api.calendly.com/scheduled_events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CALENDLY_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        event_type: bookingData.eventType,
        invitee: {
          email: bookingData.email,
          name: `${bookingData.firstName} ${bookingData.lastName}`,
        },
        start_time: bookingData.startTime,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to create Calendly booking')
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    console.error('Error creating Calendly booking:', error)
    return { success: false, message: error.message }
  }
}


/**
 * Get available slots (uses configured API or mock)
 */
export const getAvailableSlots = async (centerId, startDate, endDate) => {
  // For now, we'll use the backend slot service
  // In the future, this could integrate with Calendly
  const api = (await import('./api')).default
  
  try {
    const response = await api.get(`/centers/${centerId}/slots`, {
      params: {
        startDate,
        endDate,
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching slots:', error)
    // Fallback to mock if backend fails
    return getMockAvailability(startDate, endDate)
  }
}

export default {
  getCalendlyAvailability,
  createCalendlyBooking,
  getAvailableSlots,
}

