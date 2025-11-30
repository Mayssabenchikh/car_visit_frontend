import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Swal from 'sweetalert2'
import { useAuth } from '../context/AuthContext'
import { centerService } from '../services/centerService'
import { userService } from '../services/userService'
import { appointmentService } from '../services/appointmentService'
import { faqService } from '../services/faqService'
import { carService } from '../services/carService'
import { slotService } from '../services/slotService'
import { contactService } from '../services/contactService'
import CenterMap from '../components/CenterMap'
import Profile from '../pages/Profile'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './Dashboard.css'

// Fix for default marker icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const AdminDashboard = () => {
  const location = useLocation()
  const { user: currentUser } = useAuth()
  const [centers, setCenters] = useState([])
  const [users, setUsers] = useState([])
  const [appointments, setAppointments] = useState([])
  const [faqs, setFaqs] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCenterForm, setShowCenterForm] = useState(false)
  const [showUserForm, setShowUserForm] = useState(false)
  const [showAppointmentForm, setShowAppointmentForm] = useState(false)
  const [showFAQForm, setShowFAQForm] = useState(false)
  const [editingFAQ, setEditingFAQ] = useState(null)
  const [editingCenter, setEditingCenter] = useState(null)
  const [cars, setCars] = useState([])
  const [slots, setSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  
  // Pagination states
  const [currentPageUsers, setCurrentPageUsers] = useState(1)
  const [itemsPerPageUsers] = useState(10)
  const [currentPageCenters, setCurrentPageCenters] = useState(1)
  const [itemsPerPageCenters] = useState(10)
  const [currentPageAppointments, setCurrentPageAppointments] = useState(1)
  const [itemsPerPageAppointments] = useState(10)
  const [currentPageFAQs, setCurrentPageFAQs] = useState(1)
  const [itemsPerPageFAQs] = useState(10)
  const [currentPageContacts, setCurrentPageContacts] = useState(1)
  const [itemsPerPageContacts] = useState(10)
  const [centerForm, setCenterForm] = useState({
    name: '',
    address: '',
    city: '',
    latitude: null,
    longitude: null,
    userName: '',
    userEmail: '',
    userPassword: '',
    userPhone: '',
  })
  const [centerMapRef, setCenterMapRef] = useState(null)
  const [centerMapInstance, setCenterMapInstance] = useState(null)
  const [centerMarker, setCenterMarker] = useState(null)
  const [loadingAddress, setLoadingAddress] = useState(false)
  
  // Validation errors states
  const [centerFormErrors, setCenterFormErrors] = useState({})
  const [userFormErrors, setUserFormErrors] = useState({})
  const [faqFormErrors, setFaqFormErrors] = useState({})
  const [appointmentFormErrors, setAppointmentFormErrors] = useState({})
  
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'USER',
    centerId: '',
  })
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    displayOrder: 0,
    active: true,
  })
  const [appointmentForm, setAppointmentForm] = useState({
    userId: '',
    carId: '',
    centerId: '',
    dateVisiteId: '',
  })

  // Determine current section based on pathname
  const getCurrentSection = () => {
    const path = location.pathname
    if (path === '/admin' || path === '/admin/') return 'dashboard'
    if (path === '/admin/centers') return 'centers'
    if (path === '/admin/users') return 'users'
    if (path === '/admin/appointments') return 'appointments'
    if (path === '/admin/contacts') return 'contacts'
    if (path === '/admin/faqs') return 'faqs'
    if (path === '/admin/profile') return 'profile'
    return 'dashboard'
  }

  const currentSection = getCurrentSection()


  const loadData = async () => {
    try {
      setLoading(true)
      
      // Always load core data for dashboard stats
      const corePromises = [
        centerService.getAll().catch(err => {
          console.error('Error loading centers:', err)
          return []
        }),
        userService.getAll().catch(err => {
          console.error('Error loading users:', err)
          console.error('Error details:', err.response?.data, err.message)
          Swal.fire({
            icon: 'warning',
            title: 'Warning',
            text: `Failed to load users: ${err.response?.data?.message || err.message || 'Unknown error'}`,
            timer: 3000,
            showConfirmButton: false
          })
          return []
        }),
        appointmentService.getAll().catch(err => {
          console.error('Error loading appointments:', err)
          return []
        }),
        carService.getAll().catch(err => {
          console.error('Error loading cars:', err)
          return []
        }),
      ]
      
      // Load FAQs for dashboard stats
      corePromises.push(
        faqService.getAll().catch(err => {
          console.error('Error loading FAQs:', err)
          return []
        })
      )
      
      // Load contacts if on contacts section
      if (currentSection === 'contacts') {
        corePromises.push(
          contactService.getAll().catch(err => {
            console.error('Error loading contacts:', err)
            return []
          })
        )
      }
      
      const results = await Promise.all(corePromises)
      const [centersData, usersData, appointmentsData, carsData, faqsData, contactsData] = results
      
      // Ensure all data is arrays
      setCenters(Array.isArray(centersData) ? centersData : [])
      setUsers(Array.isArray(usersData) ? usersData : [])
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : [])
      setCars(Array.isArray(carsData) ? carsData : [])
      if (faqsData !== undefined) {
        setFaqs(Array.isArray(faqsData) ? faqsData : [])
      }
      if (contactsData !== undefined) {
        setContacts(Array.isArray(contactsData) ? contactsData : [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error Loading Data',
        text: 'Failed to load data from the server. Please refresh the page.',
        timer: 3000,
        showConfirmButton: false
      })
      // Set empty arrays on error
      setCenters([])
      setUsers([])
      setAppointments([])
      setCars([])
      if (currentSection === 'faqs') {
        setFaqs([])
      }
      if (currentSection === 'contacts') {
        setContacts([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // Reset pagination when section changes
    setCurrentPageUsers(1)
    setCurrentPageCenters(1)
    setCurrentPageAppointments(1)
    setCurrentPageFAQs(1)
    setCurrentPageContacts(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection])

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone) => {
    if (!phone) return true // Phone is optional
    const phoneRegex = /^[0-9+\-\s()]+$/
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 8
  }

  const validatePassword = (password) => {
    return password.length >= 6
  }

  const validateCenterForm = () => {
    const errors = {}
    let hasErrors = false

    // Center name validation
    if (!centerForm.name || centerForm.name.trim().length < 2) {
      errors.name = 'Center name must be at least 2 characters long'
      hasErrors = true
    } else if (centerForm.name.trim().length > 100) {
      errors.name = 'Center name must not exceed 100 characters'
      hasErrors = true
    }

    // Address validation
    if (!centerForm.address || centerForm.address.trim().length < 5) {
      errors.address = 'Address must be at least 5 characters long'
      hasErrors = true
    } else if (centerForm.address.trim().length > 255) {
      errors.address = 'Address must not exceed 255 characters'
      hasErrors = true
    }

    // City validation
    if (!centerForm.city || centerForm.city.trim().length < 2) {
      errors.city = 'City name must be at least 2 characters long'
      hasErrors = true
    } else if (centerForm.city.trim().length > 100) {
      errors.city = 'City name must not exceed 100 characters'
      hasErrors = true
    }

    // Coordinates validation
    if (!centerForm.latitude || !centerForm.longitude) {
      errors.location = 'Please select a location on the map'
      hasErrors = true
    } else {
      const lat = parseFloat(centerForm.latitude)
      const lng = parseFloat(centerForm.longitude)
      if (isNaN(lat) || isNaN(lng)) {
        errors.location = 'Invalid coordinates'
        hasErrors = true
      } else if (lat < 30 || lat > 37 || lng < 7 || lng > 12) {
        errors.location = 'Location must be within Tunisia'
        hasErrors = true
      }
    }

    // User name validation
    if (!centerForm.userName || centerForm.userName.trim().length < 2) {
      errors.userName = 'User name must be at least 2 characters long'
      hasErrors = true
    } else if (centerForm.userName.trim().length > 100) {
      errors.userName = 'User name must not exceed 100 characters'
      hasErrors = true
    }

    // User email validation
    if (!centerForm.userEmail || !validateEmail(centerForm.userEmail)) {
      errors.userEmail = 'Please enter a valid email address'
      hasErrors = true
    }

    // User password validation
    if (!editingCenter) {
      if (!centerForm.userPassword || !validatePassword(centerForm.userPassword)) {
        errors.userPassword = 'Password must be at least 6 characters long'
        hasErrors = true
      }
    } else if (centerForm.userPassword && !validatePassword(centerForm.userPassword)) {
      errors.userPassword = 'Password must be at least 6 characters long'
      hasErrors = true
    }

    // User phone validation
    if (centerForm.userPhone && !validatePhone(centerForm.userPhone)) {
      errors.userPhone = 'Please enter a valid phone number (at least 8 digits)'
      hasErrors = true
    }

    setCenterFormErrors(errors)
    return !hasErrors
  }

  const validateUserForm = () => {
    const errors = {}
    let hasErrors = false

    if (!userForm.name || userForm.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long'
      hasErrors = true
    } else if (userForm.name.trim().length > 100) {
      errors.name = 'Name must not exceed 100 characters'
      hasErrors = true
    }

    if (!userForm.email || !validateEmail(userForm.email)) {
      errors.email = 'Please enter a valid email address'
      hasErrors = true
    }

    if (!userForm.password || !validatePassword(userForm.password)) {
      errors.password = 'Password must be at least 6 characters long'
      hasErrors = true
    }

    if (userForm.phone && !validatePhone(userForm.phone)) {
      errors.phone = 'Please enter a valid phone number (at least 8 digits)'
      hasErrors = true
    }

    if (userForm.role === 'CENTER' && (!userForm.centerId || isNaN(parseInt(userForm.centerId)))) {
      errors.centerId = 'Please select a valid center'
      hasErrors = true
    }

    setUserFormErrors(errors)
    return !hasErrors
  }

  const validateFAQForm = () => {
    const errors = {}
    let hasErrors = false

    if (!faqForm.question || faqForm.question.trim().length < 5) {
      errors.question = 'Question must be at least 5 characters long'
      hasErrors = true
    } else if (faqForm.question.trim().length > 500) {
      errors.question = 'Question must not exceed 500 characters'
      hasErrors = true
    }

    if (!faqForm.answer || faqForm.answer.trim().length < 10) {
      errors.answer = 'Answer must be at least 10 characters long'
      hasErrors = true
    } else if (faqForm.answer.trim().length > 2000) {
      errors.answer = 'Answer must not exceed 2000 characters'
      hasErrors = true
    }

    const displayOrder = parseInt(faqForm.displayOrder)
    if (isNaN(displayOrder) || displayOrder < 0) {
      errors.displayOrder = 'Display order must be a positive number'
      hasErrors = true
    }

    setFaqFormErrors(errors)
    return !hasErrors
  }

  const validateAppointmentForm = () => {
    const errors = {}
    let hasErrors = false

    if (!appointmentForm.userId || isNaN(parseInt(appointmentForm.userId))) {
      errors.userId = 'Please select a valid user'
      hasErrors = true
    }

    if (!appointmentForm.centerId || isNaN(parseInt(appointmentForm.centerId))) {
      errors.centerId = 'Please select a valid center'
      hasErrors = true
    }

    if (!appointmentForm.carId || isNaN(parseInt(appointmentForm.carId))) {
      errors.carId = 'Please select a valid car'
      hasErrors = true
    }

    if (!appointmentForm.dateVisiteId || isNaN(parseInt(appointmentForm.dateVisiteId))) {
      errors.dateVisiteId = 'Please select a valid date and time slot'
      hasErrors = true
    }

    setAppointmentFormErrors(errors)
    return !hasErrors
  }

  // Check if email already exists in users
  const checkEmailExists = (email, excludeUserId = null) => {
    if (!Array.isArray(users)) return false
    return users.some(user => {
      if (excludeUserId && user.id === excludeUserId) return false
      return user.email && user.email.toLowerCase() === email.toLowerCase()
    })
  }

  // Check if center name already exists
  const checkCenterNameExists = (name, excludeCenterId = null) => {
    if (!Array.isArray(centers)) return false
    return centers.some(center => {
      if (excludeCenterId && center.id === excludeCenterId) return false
      return center.name && center.name.toLowerCase().trim() === name.toLowerCase().trim()
    })
  }

  const handleCreateCenter = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateCenterForm()) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please correct the errors in the form before submitting.',
        confirmButtonText: 'OK'
      })
      return
    }
    
    try {

      // Validate and convert coordinates to numbers
      const latitude = parseFloat(centerForm.latitude)
      const longitude = parseFloat(centerForm.longitude)
      
      if (isNaN(latitude) || isNaN(longitude)) {
        Swal.fire({
          icon: 'error',
          title: 'Invalid Coordinates',
          text: 'Please select a valid location on the map.',
          confirmButtonText: 'OK'
        })
        return
      }

      // Validate coordinate ranges (Tunisia is approximately between 30-37°N and 7-12°E)
      if (latitude < 30 || latitude > 37 || longitude < 7 || longitude > 12) {
        Swal.fire({
          icon: 'warning',
          title: 'Location Out of Range',
          text: 'The selected location is outside Tunisia. Please select a location within Tunisia.',
          confirmButtonText: 'OK'
        })
        return
      }

      // Prepare center data with proper types
      const centerData = {
        name: String(centerForm.name || '').trim(),
        address: String(centerForm.address || '').trim(),
        city: String(centerForm.city || '').trim(),
        latitude: latitude,
        longitude: longitude,
        userName: String(centerForm.userName || '').trim(),
        userEmail: String(centerForm.userEmail || '').trim(),
        userPassword: String(centerForm.userPassword || '').trim(),
        userPhone: centerForm.userPhone ? String(centerForm.userPhone).trim() : null,
      }

      // Check if center name already exists
      if (checkCenterNameExists(centerData.name, editingCenter?.id)) {
        setCenterFormErrors({ ...centerFormErrors, name: 'A center with this name already exists' })
        Swal.fire({
          icon: 'error',
          title: 'Center Name Already Exists',
          text: 'A center with this name already exists. Please choose a different name.',
          confirmButtonText: 'OK'
        })
        return
      }

      // Check if user email already exists
      const existingUser = editingCenter?.user
      if (checkEmailExists(centerData.userEmail, existingUser?.id)) {
        setCenterFormErrors({ ...centerFormErrors, userEmail: 'This email is already registered' })
        Swal.fire({
          icon: 'error',
          title: 'Email Already Exists',
          text: 'This email address is already registered. Please use a different email.',
          confirmButtonText: 'OK'
        })
        return
      }

      if (editingCenter) {
        await centerService.update(editingCenter.id, centerData)
        // Close form and reset state first
      setShowCenterForm(false)
      setEditingCenter(null)
      setCenterForm({ 
        name: '', 
        address: '', 
        city: '', 
        latitude: null, 
        longitude: null,
        userName: '',
        userEmail: '',
        userPassword: '',
        userPhone: '',
      })
      setCenterFormErrors({})
      if (centerMarker) {
        centerMapInstance?.removeLayer(centerMarker)
        setCenterMarker(null)
      }
        // Reload data
        await loadData()
        // Show success message
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Center updated successfully!',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          // Ensure we stay on the centers section
          // Data is already reloaded, just ensure UI is updated
        })
      } else {
        await centerService.create(centerData)
        // Close form and reset state first
      setShowCenterForm(false)
      setEditingCenter(null)
      setCenterForm({ 
        name: '', 
        address: '', 
        city: '', 
        latitude: null, 
        longitude: null,
        userName: '',
        userEmail: '',
        userPassword: '',
        userPhone: '',
      })
      setCenterFormErrors({})
      if (centerMarker) {
        centerMapInstance?.removeLayer(centerMarker)
        setCenterMarker(null)
      }
        // Show success message and then refresh page
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Center created successfully!',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          // Auto refresh the page after SweetAlert closes
          window.location.reload()
        })
      }
    } catch (error) {
      console.error('Error saving center:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to save center. Please try again.'
      
      // Handle specific error messages
      if (errorMessage.includes('Email already exists') || errorMessage.toLowerCase().includes('email')) {
        setCenterFormErrors({ ...centerFormErrors, userEmail: 'This email is already registered' })
        Swal.fire({
          icon: 'error',
          title: 'Email Already Exists',
          text: 'This email address is already registered. Please use a different email.',
          confirmButtonText: 'OK'
        })
      } else if (errorMessage.includes('Center name already exists') || errorMessage.toLowerCase().includes('name')) {
        setCenterFormErrors({ ...centerFormErrors, name: 'A center with this name already exists' })
        Swal.fire({
          icon: 'error',
          title: 'Center Name Already Exists',
          text: 'A center with this name already exists. Please choose a different name.',
          confirmButtonText: 'OK'
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage
        })
      }
    }
  }

  const handleEditCenter = (center) => {
    setEditingCenter(center)
    setCenterForm({
      name: center.name || '',
      address: center.address || '',
      city: center.city || '',
      latitude: center.latitude || null,
      longitude: center.longitude || null,
      userName: center.user?.name || '',
      userEmail: center.user?.email || '',
      userPassword: '', // Don't pre-fill password for security
      userPhone: center.user?.phone || '',
    })
    setShowCenterForm(true)
    // Update map marker if coordinates exist
    if (center.latitude && center.longitude && centerMapInstance) {
      setTimeout(() => {
        updateCenterMapMarker(center.latitude, center.longitude)
      }, 300)
    }
  }

  // Reverse geocoding function to get address from coordinates
  const reverseGeocode = async (lat, lng) => {
    try {
      setLoadingAddress(true)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'CarVisitApp/1.0'
          }
        }
      )
      const data = await response.json()
      
      if (data && data.address) {
        const address = data.address
        const street = address.road || address.street || ''
        const houseNumber = address.house_number || ''
        const fullAddress = houseNumber ? `${houseNumber} ${street}`.trim() : street
        const city = address.city || address.town || address.village || address.municipality || address.county || ''
        
        setCenterForm(prev => ({
          ...prev,
          address: fullAddress || prev.address,
          city: city || prev.city,
          latitude: lat,
          longitude: lng,
        }))
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error)
      Swal.fire({
        icon: 'warning',
        title: 'Address Lookup Failed',
        text: 'Could not retrieve address. Please enter it manually.',
        timer: 3000,
        showConfirmButton: false
      })
      // Still set coordinates even if reverse geocoding fails
      setCenterForm(prev => ({
        ...prev,
        latitude: lat,
        longitude: lng,
      }))
    } finally {
      setLoadingAddress(false)
    }
  }

  // Update map marker when coordinates change
  const updateCenterMapMarker = (lat, lng) => {
    if (!centerMapInstance) return

    // Remove existing marker
    if (centerMarker) {
      centerMapInstance.removeLayer(centerMarker)
    }

    // Add new marker
    const marker = L.marker([lat, lng], { draggable: true })
      .addTo(centerMapInstance)
      .bindPopup('Selected Location')
    
    marker.on('dragend', (e) => {
      const position = e.target.getLatLng()
      reverseGeocode(position.lat, position.lng)
    })

    setCenterMarker(marker)
    centerMapInstance.setView([lat, lng], 13)
  }

  // Initialize map for center form
  useEffect(() => {
    if (showCenterForm && centerMapRef && !centerMapInstance) {
      const map = L.map(centerMapRef, {
        zoomControl: true,
        attributionControl: true,
      }).setView([34.0, 9.0], 7) // Center of Tunisia

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      // Handle map click
      map.on('click', (e) => {
        const { lat, lng } = e.latlng
        updateCenterMapMarker(lat, lng)
        reverseGeocode(lat, lng)
      })

      setCenterMapInstance(map)

      // If editing and has coordinates, show marker
      if (editingCenter && editingCenter.latitude && editingCenter.longitude) {
        setTimeout(() => {
          updateCenterMapMarker(editingCenter.latitude, editingCenter.longitude)
        }, 300)
      }
    }

    return () => {
      if (centerMapInstance && !showCenterForm) {
        centerMapInstance.remove()
        setCenterMapInstance(null)
        setCenterMarker(null)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCenterForm, centerMapRef])

  // Cleanup map when form is closed
  useEffect(() => {
    if (!showCenterForm && centerMapInstance) {
      if (centerMarker) {
        centerMapInstance.removeLayer(centerMarker)
        setCenterMarker(null)
      }
      centerMapInstance.remove()
      setCenterMapInstance(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCenterForm])

  const handleDeleteCenter = async (id) => {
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
        await centerService.delete(id)
        await loadData()
        Swal.fire('Deleted!', 'Center has been deleted.', 'success')
      } catch (error) {
        console.error('Error deleting center:', error)
        Swal.fire('Error!', 'Failed to delete center.', 'error')
      }
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateUserForm()) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please correct the errors in the form before submitting.',
        confirmButtonText: 'OK'
      })
      return
    }
    
    try {
      // Check if email already exists
      if (checkEmailExists(userForm.email)) {
        setUserFormErrors({ ...userFormErrors, email: 'This email is already registered' })
        Swal.fire({
          icon: 'error',
          title: 'Email Already Exists',
          text: 'This email address is already registered. Please use a different email.',
          confirmButtonText: 'OK'
        })
        return
      }

      const userData = {
        ...userForm,
        centerId: userForm.centerId ? (isNaN(parseInt(userForm.centerId)) ? null : parseInt(userForm.centerId)) : null,
      }
      
      await userService.create(userData)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'User created successfully!',
        timer: 2000,
        showConfirmButton: false
      })
      setShowUserForm(false)
      setUserForm({ name: '', email: '', password: '', phone: '', role: 'USER', centerId: '' })
      setUserFormErrors({})
      await loadData()
    } catch (error) {
      console.error('Error saving user:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to save user. Please try again.'
      
      // Handle specific error messages
      if (errorMessage.includes('Email already exists') || errorMessage.includes('email')) {
        setUserFormErrors({ ...userFormErrors, email: 'This email is already registered' })
        Swal.fire({
          icon: 'error',
          title: 'Email Already Exists',
          text: 'This email address is already registered. Please use a different email.',
          confirmButtonText: 'OK'
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage
        })
      }
    }
  }

  const loadSlots = async (centerId) => {
    if (!centerId) {
      setSlots([])
      return
    }
    setLoadingSlots(true)
    try {
      const slotsData = await slotService.getByCenter(centerId)
      setSlots(Array.isArray(slotsData) ? slotsData : [])
    } catch (error) {
      console.error('Error loading slots:', error)
      setSlots([])
    } finally {
      setLoadingSlots(false)
    }
  }

  const handleAppointmentFormChange = (e) => {
    const { name, value } = e.target
    setAppointmentForm(prev => ({
      ...prev,
      [name]: value,
      // Reset dependent fields when center or user changes
      ...(name === 'centerId' && { dateVisiteId: '' }),
      ...(name === 'userId' && { carId: '' }),
    }))
    
    // Load slots when center changes
    if (name === 'centerId' && value) {
      loadSlots(parseInt(value))
    }
  }

  const handleCreateAppointment = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateAppointmentForm()) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please correct the errors in the form before submitting.',
        confirmButtonText: 'OK'
      })
      return
    }
    
    try {
      await appointmentService.createAsAdmin({
        userId: isNaN(parseInt(appointmentForm.userId)) ? null : parseInt(appointmentForm.userId),
        centerId: isNaN(parseInt(appointmentForm.centerId)) ? null : parseInt(appointmentForm.centerId),
        carId: isNaN(parseInt(appointmentForm.carId)) ? null : parseInt(appointmentForm.carId),
        dateVisiteId: isNaN(parseInt(appointmentForm.dateVisiteId)) ? null : parseInt(appointmentForm.dateVisiteId),
      })
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Appointment created successfully!',
        timer: 2000,
        showConfirmButton: false
      })
      setShowAppointmentForm(false)
      setAppointmentForm({ userId: '', carId: '', centerId: '', dateVisiteId: '' })
      setAppointmentFormErrors({})
      setSlots([])
      await loadData()
    } catch (error) {
      console.error('Error creating appointment:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to create appointment. Please try again.'
      })
    }
  }


  const handleDeleteAppointment = async (id) => {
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
        await appointmentService.delete(id)
        await loadData()
        Swal.fire('Deleted!', 'Appointment has been deleted.', 'success')
      } catch (error) {
        console.error('Error deleting appointment:', error)
        Swal.fire('Error!', 'Failed to delete appointment.', 'error')
      }
    }
  }

  // Get cars for selected user
  const getUserCars = () => {
    if (!appointmentForm.userId) return []
    const userId = parseInt(appointmentForm.userId)
    return cars.filter(car => {
      // Handle different possible structures
      return car.userId === userId || 
             car.user?.id === userId || 
             (car.user && typeof car.user === 'object' && car.user.id === userId)
    })
  }

  // Pagination helper functions
  const getPaginatedData = (data, currentPage, itemsPerPage) => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return data.slice(startIndex, endIndex)
  }

  const getTotalPages = (data, itemsPerPage) => {
    return Math.ceil(data.length / itemsPerPage) || 1
  }

  const PaginationControls = ({ currentPage, totalPages, onPageChange, dataLength, itemsPerPage }) => {
    if (totalPages <= 1) return null

    const startIndex = (currentPage - 1) * itemsPerPage + 1
    const endIndex = Math.min(currentPage * itemsPerPage, dataLength)

    return (
      <div className="pagination">
        <div className="pagination-info">
          Showing {startIndex} to {endIndex} of {dataLength} entries
        </div>
        <div className="pagination-buttons">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="pagination-page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    )
  }

  const handleDeleteUser = async (id) => {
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
        await userService.delete(id)
        loadData()
        Swal.fire('Deleted!', 'User has been deleted.', 'success')
      } catch (error) {
        console.error('Error deleting user:', error)
        Swal.fire('Error!', 'Failed to delete user.', 'error')
      }
    }
  }

  const handleDeleteContact = async (id) => {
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
        await contactService.delete(id)
        loadData()
        Swal.fire('Deleted!', 'Contact message has been deleted.', 'success')
      } catch (error) {
        console.error('Error deleting contact:', error)
        Swal.fire('Error!', 'Failed to delete contact message.', 'error')
      }
    }
  }

  const handleFAQSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateFAQForm()) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please correct the errors in the form before submitting.',
        confirmButtonText: 'OK'
      })
      return
    }
    
    try {
      if (editingFAQ) {
        await faqService.update(editingFAQ.id, faqForm)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'FAQ updated successfully!',
          timer: 2000,
          showConfirmButton: false
        })
      } else {
        await faqService.create(faqForm)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'FAQ created successfully!',
          timer: 2000,
          showConfirmButton: false
        })
      }
      setShowFAQForm(false)
      setEditingFAQ(null)
      setFaqForm({ question: '', answer: '', displayOrder: 0, active: true })
      setFaqFormErrors({})
      await loadData()
    } catch (error) {
      console.error('Error saving FAQ:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to save FAQ. Please try again.'
      })
    }
  }

  const handleEditFAQ = (faq) => {
    setEditingFAQ(faq)
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      displayOrder: faq.displayOrder || 0,
      active: faq.active !== undefined ? faq.active : true,
    })
    setShowFAQForm(true)
  }

  const handleDeleteFAQ = async (id) => {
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
        await faqService.delete(id)
        loadData()
        Swal.fire('Deleted!', 'FAQ has been deleted.', 'success')
      } catch (error) {
        console.error('Error deleting FAQ:', error)
        Swal.fire('Error!', 'Failed to delete FAQ.', 'error')
      }
    }
  }

  // Render different sections based on current route
  const renderSection = () => {
    switch (currentSection) {
      case 'profile':
        return <Profile />
      
      case 'centers':
        return (
          <>
            <div className="dashboard-section">
              <div className="section-header">
                <h2>Service Centers</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (showCenterForm) {
                      setShowCenterForm(false)
                      setEditingCenter(null)
                      setCenterForm({ 
                        name: '', 
                        address: '', 
                        city: '', 
                        latitude: null, 
                        longitude: null,
                        userName: '',
                        userEmail: '',
                        userPassword: '',
                        userPhone: '',
                      })
                      setCenterFormErrors({})
                      if (centerMarker) {
                        centerMapInstance?.removeLayer(centerMarker)
                        setCenterMarker(null)
                      }
                    } else {
                      setShowCenterForm(true)
                      setCenterFormErrors({})
                    }
                  }}
                >
                  {showCenterForm ? 'Cancel' : 'Add Center'}
                </button>
              </div>

              {showCenterForm && (
                <form onSubmit={handleCreateCenter} className="card">
                  <h3>{editingCenter ? 'Edit Center' : 'Create New Center'}</h3>
                  <div className="form-group">
                    <label>Center Name *</label>
                    <input
                      type="text"
                      value={centerForm.name}
                      onChange={(e) => {
                        setCenterForm({ ...centerForm, name: e.target.value })
                        if (centerFormErrors.name) {
                          setCenterFormErrors({ ...centerFormErrors, name: '' })
                        }
                      }}
                      required
                      className={centerFormErrors.name ? 'input-error' : ''}
                    />
                    {centerFormErrors.name && (
                      <span className="error-message">{centerFormErrors.name}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Address *</label>
                    <input
                      type="text"
                      value={centerForm.address}
                      onChange={(e) => {
                        setCenterForm({ ...centerForm, address: e.target.value })
                        if (centerFormErrors.address) {
                          setCenterFormErrors({ ...centerFormErrors, address: '' })
                        }
                      }}
                      required
                      className={centerFormErrors.address ? 'input-error' : ''}
                    />
                    {centerFormErrors.address && (
                      <span className="error-message">{centerFormErrors.address}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      value={centerForm.city}
                      onChange={(e) => {
                        setCenterForm({ ...centerForm, city: e.target.value })
                        if (centerFormErrors.city) {
                          setCenterFormErrors({ ...centerFormErrors, city: '' })
                        }
                      }}
                      required
                      className={centerFormErrors.city ? 'input-error' : ''}
                    />
                    {centerFormErrors.city && (
                      <span className="error-message">{centerFormErrors.city}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Select Location on Map *</label>
                    <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.75rem' }}>
                      Click on the map to place a pin and automatically fill the address and city fields
                    </p>
                    {loadingAddress && (
                      <div style={{ marginBottom: '0.5rem', color: '#3b82f6', fontSize: '0.875rem' }}>
                        🔄 Loading address...
                      </div>
                    )}
                    {centerForm.latitude && centerForm.longitude && (
                      <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#10b981' }}>
                        ✅ Location selected: {centerForm.latitude.toFixed(4)}, {centerForm.longitude.toFixed(4)}
                      </div>
                    )}
                    {centerFormErrors.location && (
                      <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#ef4444' }}>
                        ⚠️ {centerFormErrors.location}
                      </div>
                    )}
                    <div 
                      ref={setCenterMapRef}
                      className={`center-form-map ${centerFormErrors.location ? 'input-error' : ''}`}
                      style={{ 
                        height: '300px', 
                        width: '100%', 
                        borderRadius: '12px',
                        border: centerFormErrors.location ? '2px solid #ef4444' : '2px solid #e2e8f0',
                        overflow: 'hidden'
                      }}
                    />
                  </div>
                  
                  {/* User Information Section */}
                  <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e2e8f0' }}>
                    <h4 style={{ marginBottom: '1.5rem', color: '#2d3748', fontSize: '1.1rem', fontWeight: '700' }}>
                      {editingCenter ? 'Update Center User Account' : 'Create Center User Account'}
                    </h4>
                    <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>
                      Each center must be associated with a user account. {editingCenter ? 'Leave password empty to keep current password.' : 'This user will have CENTER role.'}
                    </p>
                    
                    <div className="form-group">
                      <label>User Name *</label>
                      <input
                        type="text"
                        value={centerForm.userName}
                        onChange={(e) => {
                          setCenterForm({ ...centerForm, userName: e.target.value })
                          if (centerFormErrors.userName) {
                            setCenterFormErrors({ ...centerFormErrors, userName: '' })
                          }
                        }}
                        required
                        placeholder="Enter the name of the center manager"
                        className={centerFormErrors.userName ? 'input-error' : ''}
                      />
                      {centerFormErrors.userName && (
                        <span className="error-message">{centerFormErrors.userName}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>User Email *</label>
                      <input
                        type="email"
                        value={centerForm.userEmail}
                        onChange={(e) => {
                          setCenterForm({ ...centerForm, userEmail: e.target.value })
                          if (centerFormErrors.userEmail) {
                            setCenterFormErrors({ ...centerFormErrors, userEmail: '' })
                          }
                        }}
                        required
                        placeholder="Enter email for login"
                        className={centerFormErrors.userEmail ? 'input-error' : ''}
                      />
                      {centerFormErrors.userEmail && (
                        <span className="error-message">{centerFormErrors.userEmail}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>User Password {editingCenter ? '(leave empty to keep current)' : '*'}</label>
                      <input
                        type="password"
                        value={centerForm.userPassword}
                        onChange={(e) => {
                          setCenterForm({ ...centerForm, userPassword: e.target.value })
                          if (centerFormErrors.userPassword) {
                            setCenterFormErrors({ ...centerFormErrors, userPassword: '' })
                          }
                        }}
                        required={!editingCenter}
                        placeholder={editingCenter ? "Leave empty to keep current password" : "Enter password for login"}
                        className={centerFormErrors.userPassword ? 'input-error' : ''}
                      />
                      {centerFormErrors.userPassword && (
                        <span className="error-message">{centerFormErrors.userPassword}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>User Phone</label>
                      <input
                        type="tel"
                        value={centerForm.userPhone}
                        onChange={(e) => {
                          setCenterForm({ ...centerForm, userPhone: e.target.value })
                          if (centerFormErrors.userPhone) {
                            setCenterFormErrors({ ...centerFormErrors, userPhone: '' })
                          }
                        }}
                        placeholder="Enter phone number (optional)"
                        className={centerFormErrors.userPhone ? 'input-error' : ''}
                      />
                      {centerFormErrors.userPhone && (
                        <span className="error-message">{centerFormErrors.userPhone}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      {editingCenter ? 'Update Center' : 'Create Center'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                    onClick={() => {
      setShowCenterForm(false)
      setEditingCenter(null)
      setCenterForm({ 
        name: '', 
        address: '', 
        city: '', 
        latitude: null, 
        longitude: null,
        userName: '',
        userEmail: '',
        userPassword: '',
        userPhone: '',
      })
      setCenterFormErrors({})
      if (centerMarker) {
        centerMapInstance?.removeLayer(centerMarker)
        setCenterMarker(null)
      }
                    }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loading ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Loading centers...</p>
                </div>
              ) : (
                <>
                  {Array.isArray(centers) && centers.length > 0 ? (
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Address</th>
                            <th>City</th>
                            <th>Coordinates</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {getPaginatedData(centers, currentPageCenters, itemsPerPageCenters).map((center) => (
                            <tr key={center.id}>
                              <td>{center.id}</td>
                              <td><strong>{center.name || 'Unnamed Center'}</strong></td>
                              <td>{center.address || 'No address'}</td>
                              <td>{center.city || 'No city'}</td>
                              <td>
                                {center.latitude && center.longitude ? (
                                  `${center.latitude.toFixed(4)}, ${center.longitude.toFixed(4)}`
                                ) : (
                                  'N/A'
                                )}
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button
                                    className="btn btn-outline btn-sm"
                                    onClick={() => handleEditCenter(center)}
                                  >
                                    ✏️ Edit
                                  </button>
                                  <button
                                    className="btn btn-outline btn-sm"
                                    onClick={() => handleDeleteCenter(center.id)}
                                  >
                                    🗑️ Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <PaginationControls
                        currentPage={currentPageCenters}
                        totalPages={getTotalPages(centers, itemsPerPageCenters)}
                        onPageChange={setCurrentPageCenters}
                        dataLength={centers.length}
                        itemsPerPage={itemsPerPageCenters}
                      />
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>No centers found. Create your first center!</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="dashboard-section">
              <h2>Centers Map</h2>
              <CenterMap centers={centers} />
            </div>
          </>
        )
      
      case 'users':
        // Filter out the currently logged-in admin user
        const filteredUsers = Array.isArray(users) 
          ? users.filter(user => {
              // Exclude current user by ID or email
              if (currentUser?.userId && user.id === currentUser.userId) return false
              if (currentUser?.email && user.email === currentUser.email) return false
              return true
            })
          : []
        
        // Check if there are any users with CENTER role (excluding current user)
        const hasCenterUsers = filteredUsers.some(user => user.role === 'CENTER')
        
        return (
          <>
            <div className="dashboard-section">
              <div className="section-header">
                <h2>Users ({filteredUsers.length})</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (showUserForm) {
                      setShowUserForm(false)
                      setUserForm({ name: '', email: '', password: '', phone: '', role: 'USER', centerId: '' })
                      setUserFormErrors({})
                    } else {
                      setShowUserForm(true)
                      setUserFormErrors({})
                    }
                  }}
                >
                  {showUserForm ? 'Cancel' : 'Add User'}
                </button>
              </div>

              {showUserForm && (
                <form onSubmit={handleCreateUser} className="card">
                  <h3>Create New User</h3>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={userForm.name}
                      onChange={(e) => {
                        setUserForm({ ...userForm, name: e.target.value })
                        if (userFormErrors.name) {
                          setUserFormErrors({ ...userFormErrors, name: '' })
                        }
                      }}
                      required
                      className={userFormErrors.name ? 'input-error' : ''}
                    />
                    {userFormErrors.name && (
                      <span className="error-message">{userFormErrors.name}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => {
                        setUserForm({ ...userForm, email: e.target.value })
                        if (userFormErrors.email) {
                          setUserFormErrors({ ...userFormErrors, email: '' })
                        }
                      }}
                      required
                      className={userFormErrors.email ? 'input-error' : ''}
                    />
                    {userFormErrors.email && (
                      <span className="error-message">{userFormErrors.email}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => {
                        setUserForm({ ...userForm, password: e.target.value })
                        if (userFormErrors.password) {
                          setUserFormErrors({ ...userFormErrors, password: '' })
                        }
                      }}
                      required
                      minLength={6}
                      className={userFormErrors.password ? 'input-error' : ''}
                    />
                    {userFormErrors.password && (
                      <span className="error-message">{userFormErrors.password}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={userForm.phone}
                      onChange={(e) => {
                        setUserForm({ ...userForm, phone: e.target.value })
                        if (userFormErrors.phone) {
                          setUserFormErrors({ ...userFormErrors, phone: '' })
                        }
                      }}
                      className={userFormErrors.phone ? 'input-error' : ''}
                    />
                    {userFormErrors.phone && (
                      <span className="error-message">{userFormErrors.phone}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Role *</label>
                    <select
                      value={userForm.role}
                      onChange={(e) =>
                        setUserForm({ ...userForm, role: e.target.value })
                      }
                      required
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="CENTER">CENTER</option>
                    </select>
                  </div>
                  {userForm.role === 'CENTER' && (
                    <div className="form-group">
                      <label>Center ID *</label>
                      <select
                        name="centerId"
                        value={userForm.centerId}
                        onChange={(e) => {
                          setUserForm({ ...userForm, centerId: e.target.value })
                          if (userFormErrors.centerId) {
                            setUserFormErrors({ ...userFormErrors, centerId: '' })
                          }
                        }}
                        required
                        className={userFormErrors.centerId ? 'input-error' : ''}
                      >
                        <option value="">Select a center</option>
                        {Array.isArray(centers) && centers.map((center) => (
                          <option key={center.id} value={center.id}>
                            {center.name}
                          </option>
                        ))}
                      </select>
                      {userFormErrors.centerId && (
                        <span className="error-message">{userFormErrors.centerId}</span>
                      )}
                    </div>
                  )}
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      Create User
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setShowUserForm(false)
                        setUserForm({ name: '', email: '', password: '', phone: '', role: 'USER', centerId: '' })
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loading ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Loading users...</p>
                </div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        {hasCenterUsers && <th>Center ID</th>}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length > 0 ? getPaginatedData(filteredUsers, currentPageUsers, itemsPerPageUsers).map((user) => (
                        <tr key={user.id}>
                          <td>{user.id}</td>
                          <td><strong>{user.name || 'N/A'}</strong></td>
                          <td>{user.email || 'N/A'}</td>
                          <td>{user.phone || 'N/A'}</td>
                          <td>
                            <span className={`badge badge-${(user.role || 'USER').toLowerCase()}`}>
                              {user.role || 'USER'}
                            </span>
                          </td>
                          {hasCenterUsers && <td>{user.centerId || 'N/A'}</td>}
                          <td>
                            <div className="action-buttons">
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={hasCenterUsers ? 7 : 6} style={{ textAlign: 'center', padding: '2rem' }}>
                            No users found. Create your first user!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <PaginationControls
                    currentPage={currentPageUsers}
                    totalPages={getTotalPages(filteredUsers, itemsPerPageUsers)}
                    onPageChange={setCurrentPageUsers}
                    dataLength={filteredUsers.length}
                    itemsPerPage={itemsPerPageUsers}
                  />
                </div>
              )}
            </div>
          </>
        )
      
      case 'appointments':
        return (
          <>
            <div className="dashboard-section">
              <div className="section-header">
                <h2>Appointments ({Array.isArray(appointments) ? appointments.length : 0})</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (showAppointmentForm) {
                      setShowAppointmentForm(false)
                      setAppointmentForm({ userId: '', carId: '', centerId: '', dateVisiteId: '' })
                      setAppointmentFormErrors({})
                      setSlots([])
                    } else {
                      setShowAppointmentForm(true)
                      setAppointmentFormErrors({})
                    }
                  }}
                >
                  {showAppointmentForm ? 'Cancel' : 'Add Appointment'}
                </button>
              </div>

              {showAppointmentForm && (
                <form onSubmit={handleCreateAppointment} className="card">
                  <h3>Create New Appointment</h3>
                  <div className="form-group">
                    <label>User *</label>
                    <select
                      name="userId"
                      value={appointmentForm.userId}
                      onChange={(e) => {
                        handleAppointmentFormChange(e)
                        if (appointmentFormErrors.userId) {
                          setAppointmentFormErrors({ ...appointmentFormErrors, userId: '' })
                        }
                      }}
                      required
                      className={appointmentFormErrors.userId ? 'input-error' : ''}
                    >
                      <option value="">Select a user</option>
                      {Array.isArray(users) && users
                        .filter(user => user.role === 'USER')
                        .map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name} ({user.email})
                          </option>
                        ))}
                    </select>
                    {appointmentFormErrors.userId && (
                      <span className="error-message">{appointmentFormErrors.userId}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Vehicle *</label>
                    <select
                      name="carId"
                      value={appointmentForm.carId}
                      onChange={(e) => {
                        handleAppointmentFormChange(e)
                        if (appointmentFormErrors.carId) {
                          setAppointmentFormErrors({ ...appointmentFormErrors, carId: '' })
                        }
                      }}
                      required
                      disabled={!appointmentForm.userId}
                      className={appointmentFormErrors.carId ? 'input-error' : ''}
                    >
                      <option value="">Select a vehicle</option>
                      {getUserCars().map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.matricule} {car.modele ? `- ${car.modele}` : ''}
                        </option>
                      ))}
                    </select>
                    {appointmentForm.userId && getUserCars().length === 0 && (
                      <small style={{ color: '#dc3545' }}>This user has no vehicles. Please add a vehicle first.</small>
                    )}
                    {appointmentFormErrors.carId && (
                      <span className="error-message">{appointmentFormErrors.carId}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Center *</label>
                    <select
                      name="centerId"
                      value={appointmentForm.centerId}
                      onChange={(e) => {
                        handleAppointmentFormChange(e)
                        if (appointmentFormErrors.centerId) {
                          setAppointmentFormErrors({ ...appointmentFormErrors, centerId: '' })
                        }
                      }}
                      required
                      className={appointmentFormErrors.centerId ? 'input-error' : ''}
                    >
                      <option value="">Select a center</option>
                      {Array.isArray(centers) && centers.map((center) => (
                        <option key={center.id} value={center.id}>
                          {center.name} - {center.city}
                        </option>
                      ))}
                    </select>
                    {appointmentFormErrors.centerId && (
                      <span className="error-message">{appointmentFormErrors.centerId}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Date & Time Slot *</label>
                    {!appointmentForm.centerId ? (
                      <div className="form-info">
                        <p>Please select a center first to see available slots</p>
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
                      <select
                        name="dateVisiteId"
                        value={appointmentForm.dateVisiteId}
                        onChange={(e) => {
                          handleAppointmentFormChange(e)
                          if (appointmentFormErrors.dateVisiteId) {
                            setAppointmentFormErrors({ ...appointmentFormErrors, dateVisiteId: '' })
                          }
                        }}
                        required
                        className={appointmentFormErrors.dateVisiteId ? 'input-error' : ''}
                      >
                        <option value="">Select a date and time</option>
                        {slots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {new Date(slot.date).toLocaleString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </option>
                        ))}
                      </select>
                    )}
                    {appointmentFormErrors.dateVisiteId && (
                      <span className="error-message">{appointmentFormErrors.dateVisiteId}</span>
                    )}
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loadingSlots}>
                      Create Appointment
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setShowAppointmentForm(false)
                        setAppointmentForm({ userId: '', carId: '', centerId: '', dateVisiteId: '' })
                        setAppointmentFormErrors({})
                        setSlots([])
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loading ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Loading appointments...</p>
                </div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Vehicle</th>
                        <th>Center</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(appointments) && appointments.length > 0 ? getPaginatedData(appointments, currentPageAppointments, itemsPerPageAppointments).map((apt) => (
                        <tr key={apt.id}>
                          <td>{apt.id}</td>
                          <td>{apt.userName || apt.user?.name || 'N/A'}</td>
                          <td>{apt.carMatricule || apt.car?.matricule || 'N/A'}</td>
                          <td>{apt.centerName || apt.center?.name || 'N/A'}</td>
                          <td>
                            {apt.dateVisite ? new Date(apt.dateVisite).toLocaleString('en-US') : 'N/A'}
                          </td>
                          <td>
                            <span className={`badge badge-${(apt.status || 'PENDING').toLowerCase()}`}>
                              {apt.status || 'PENDING'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDeleteAppointment(apt.id)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                            No appointments found. Create your first appointment!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <PaginationControls
                    currentPage={currentPageAppointments}
                    totalPages={getTotalPages(appointments, itemsPerPageAppointments)}
                    onPageChange={setCurrentPageAppointments}
                    dataLength={appointments.length}
                    itemsPerPage={itemsPerPageAppointments}
                  />
                </div>
              )}
            </div>
          </>
        )
      
      case 'contacts':
        return (
          <>
            <div className="dashboard-section">
              <div className="section-header">
                <h2>Contact Messages ({Array.isArray(contacts) ? contacts.length : 0})</h2>
              </div>

              {loading ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Loading contact messages...</p>
                </div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Message</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(contacts) && contacts.length > 0 ? getPaginatedData(contacts, currentPageContacts, itemsPerPageContacts).map((contact) => (
                        <tr key={contact.id}>
                          <td>{contact.id}</td>
                          <td><strong>{contact.fullName || 'N/A'}</strong></td>
                          <td>{contact.email || 'N/A'}</td>
                          <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {contact.message || 'N/A'}
                          </td>
                          <td>
                            {contact.createdAt ? new Date(contact.createdAt).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'N/A'}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  Swal.fire({
                                    title: 'Contact Message',
                                    html: `
                                      <div style="text-align: left; padding: 1rem;">
                                        <p><strong>Name:</strong> ${contact.fullName || 'N/A'}</p>
                                        <p><strong>Email:</strong> ${contact.email || 'N/A'}</p>
                                        <p><strong>Date:</strong> ${contact.createdAt ? new Date(contact.createdAt).toLocaleString('en-US') : 'N/A'}</p>
                                        <p><strong>Message:</strong></p>
                                        <p style="background: #f3f4f6; padding: 1rem; border-radius: 8px; margin-top: 0.5rem;">${contact.message || 'N/A'}</p>
                                      </div>
                                    `,
                                    width: '600px',
                                    confirmButtonText: 'Close'
                                  })
                                }}
                              >
                                👁️ View
                              </button>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDeleteContact(contact.id)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                            No contact messages found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <PaginationControls
                    currentPage={currentPageContacts}
                    totalPages={getTotalPages(contacts, itemsPerPageContacts)}
                    onPageChange={setCurrentPageContacts}
                    dataLength={contacts.length}
                    itemsPerPage={itemsPerPageContacts}
                  />
                </div>
              )}
            </div>
          </>
        )
      
      case 'faqs':
        return (
          <>
            <div className="dashboard-section">
              <div className="section-header">
                <h2>FAQ Management</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowFAQForm(true)}
                >
                  + Add New FAQ
                </button>
              </div>

              {showFAQForm && (
                <div className="faq-form-modal">
                  <div className="faq-form-content">
                    <div className="faq-form-header">
                      <h3>{editingFAQ ? 'Edit FAQ' : 'Add New FAQ'}</h3>
                      <button className="close-btn" onClick={() => {
                        setShowFAQForm(false)
                        setEditingFAQ(null)
                        setFaqForm({ question: '', answer: '', displayOrder: 0, active: true })
                        setFaqFormErrors({})
                      }}>×</button>
                    </div>
                    <form onSubmit={handleFAQSubmit} className="faq-form">
                      <div className="form-group">
                        <label>Question *</label>
                        <input
                          type="text"
                          value={faqForm.question}
                          onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                          required
                          maxLength={500}
                        />
                      </div>
                      <div className="form-group">
                        <label>Answer *</label>
                        <textarea
                          value={faqForm.answer}
                          onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                          required
                          maxLength={2000}
                          rows={5}
                        />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Display Order</label>
                          <input
                            type="number"
                            value={faqForm.displayOrder}
                            onChange={(e) => {
                              const value = parseInt(e.target.value)
                              setFaqForm({ ...faqForm, displayOrder: isNaN(value) ? 0 : value })
                            }}
                            min="0"
                          />
                        </div>
                        <div className="form-group">
                          <label>
                            <input
                              type="checkbox"
                              checked={faqForm.active}
                              onChange={(e) => setFaqForm({ ...faqForm, active: e.target.checked })}
                            />
                            Active
                          </label>
                        </div>
                      </div>
                      <div className="form-actions">
                        <button type="button" className="btn btn-outline" onClick={() => {
                          setShowFAQForm(false)
                          setEditingFAQ(null)
                          setFaqForm({ question: '', answer: '', displayOrder: 0, active: true })
                          setFaqFormErrors({})
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingFAQ ? 'Update FAQ' : 'Create FAQ'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Question</th>
                      <th>Answer</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                          <div className="loading-spinner"></div>
                          <p>Loading FAQs...</p>
                        </td>
                      </tr>
                    ) : Array.isArray(faqs) && faqs.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                          No FAQs found. Create your first FAQ!
                        </td>
                      </tr>
                    ) : (
                      getPaginatedData(faqs, currentPageFAQs, itemsPerPageFAQs).map((faq) => (
                        <tr key={faq.id}>
                          <td>{faq.displayOrder || 0}</td>
                          <td>{faq.question}</td>
                          <td>{faq.answer.substring(0, 100)}...</td>
                          <td>
                            <span className={`badge ${faq.active ? 'badge-success' : 'badge-warning'}`}>
                              {faq.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => handleEditFAQ(faq)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => handleDeleteFAQ(faq.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <PaginationControls
                  currentPage={currentPageFAQs}
                  totalPages={getTotalPages(faqs, itemsPerPageFAQs)}
                  onPageChange={setCurrentPageFAQs}
                  dataLength={faqs.length}
                  itemsPerPage={itemsPerPageFAQs}
                />
              </div>
            </div>
          </>
        )
      
      case 'dashboard':
      default:
        const totalCenters = Array.isArray(centers) ? centers.length : 0
        const totalUsers = Array.isArray(users) ? users.length : 0
        const totalAppointments = Array.isArray(appointments) ? appointments.length : 0
        const pendingAppointments = Array.isArray(appointments) 
          ? appointments.filter(apt => (apt.status || 'PENDING') === 'PENDING').length 
          : 0
        const totalFAQs = Array.isArray(faqs) ? faqs.length : 0
        const activeFAQs = Array.isArray(faqs) ? faqs.filter(faq => faq.active !== false).length : 0
        const adminUsers = Array.isArray(users) ? users.filter(user => user.role === 'ADMIN').length : 0
        const centerUsers = Array.isArray(users) ? users.filter(user => user.role === 'CENTER').length : 0
        const regularUsers = Array.isArray(users) ? users.filter(user => user.role === 'USER').length : 0
        
        return (
          <>
            <h1>📊 Admin Dashboard</h1>
            {loading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading dashboard data...</p>
              </div>
            ) : (
              <>
                <div className="dashboard-stats">
                  <div className="stat-card stat-card-primary">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-content">
                      <h3>Total Centers</h3>
                      <p className="stat-number">{totalCenters}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-secondary">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                      <h3>Total Users</h3>
                      <p className="stat-number">{totalUsers}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-info">
                    <div className="stat-icon">📅</div>
                    <div className="stat-content">
                      <h3>Total Appointments</h3>
                      <p className="stat-number">{totalAppointments}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-warning">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-content">
                      <h3>Pending Appointments</h3>
                      <p className="stat-number">{pendingAppointments}</p>
                    </div>
                  </div>
                </div>
                
                <div className="dashboard-stats">
                  <div className="stat-card stat-card-purple">
                    <div className="stat-icon">❓</div>
                    <div className="stat-content">
                      <h3>Total FAQs</h3>
                      <p className="stat-number">{totalFAQs}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-green">
                    <div className="stat-icon">✅</div>
                    <div className="stat-content">
                      <h3>Active FAQs</h3>
                      <p className="stat-number">{activeFAQs}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-blue">
                    <div className="stat-icon">👤</div>
                    <div className="stat-content">
                      <h3>Regular Users</h3>
                      <p className="stat-number">{regularUsers}</p>
                    </div>
                  </div>
                </div>
                
                <div className="dashboard-stats">
                  <div className="stat-card stat-card-red">
                    <div className="stat-icon">👨‍💼</div>
                    <div className="stat-content">
                      <h3>Admin Users</h3>
                      <p className="stat-number">{adminUsers}</p>
                    </div>
                  </div>
                  <div className="stat-card stat-card-orange">
                    <div className="stat-icon">🏪</div>
                    <div className="stat-content">
                      <h3>Center Users</h3>
                      <p className="stat-number">{centerUsers}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )
    }
  }

  if (loading && currentSection !== 'profile') {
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
      {renderSection()}
    </div>
  )
}

export default AdminDashboard

