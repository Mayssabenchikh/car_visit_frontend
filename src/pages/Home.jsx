import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { contactService } from '../services/contactService'
import './Home.css'

const Home = () => {
  const { user } = useAuth()
  const [contactForm, setContactForm] = useState({
    fullName: '',
    email: '',
    message: '',
  })
  const [contactLoading, setContactLoading] = useState(false)
  const [contactSuccess, setContactSuccess] = useState('')
  const [contactError, setContactError] = useState('')

  const handleContactSubmit = async (e) => {
    e.preventDefault()
    setContactError('')
    setContactSuccess('')
    setContactLoading(true)

    try {
      await contactService.create(contactForm)
      setContactSuccess('Thank you for your message! We will get back to you soon.')
      setContactForm({ fullName: '', email: '', message: '' })
      setTimeout(() => setContactSuccess(''), 5000)
    } catch (error) {
      console.error('Error sending contact message:', error)
      
      // Handle validation errors
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors
        const errorMessages = Object.values(errors).join(', ')
        setContactError(errorMessages)
      } else {
        setContactError(
          error.response?.data?.message || 'Failed to send message. Please try again.'
        )
      }
    } finally {
      setContactLoading(false)
    }
  }

  const handleContactChange = (e) => {
    const { name, value } = e.target
    setContactForm((prev) => ({ ...prev, [name]: value }))
    setContactError('')
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>A fast, clear, and connected car inspection</h1>
            <p>
              Simplify, optimize, and confidently coordinate your appointments. 
              The innovative way to take care of your vehicle.
            </p>
            {!user && (
              <div className="hero-buttons">
                <Link to="/signup" className="btn btn-primary btn-large">
                  Get Started
                </Link>
              </div>
            )}
            {user && (
              <div className="hero-buttons">
                {user.role === 'USER' && (
                  <Link to="/appointments" className="btn btn-primary btn-large">
                    Book Appointment
                  </Link>
                )}
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="btn btn-primary btn-large">
                    Admin Dashboard
                  </Link>
                )}
                {user.role === 'CENTER' && (
                  <Link to="/center" className="btn btn-primary btn-large">
                    Center Dashboard
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="hero-illustration">
            <div className="illustration-container">
              <div className="car-illustration">
                <div className="car-body"></div>
                <div className="car-hood"></div>
                <div className="car-lift"></div>
                <div className="mechanic mechanic-left">
                  <div className="mechanic-body"></div>
                  <div className="mechanic-head"></div>
                </div>
                <div className="mechanic mechanic-right">
                  <div className="mechanic-body"></div>
                  <div className="mechanic-head"></div>
                </div>
                <div className="tools">
                  <div className="tool tool-1"></div>
                  <div className="tool tool-2"></div>
                  <div className="tool tool-3"></div>
                </div>
                <div className="connection-lines">
                  <div className="line line-1"></div>
                  <div className="line line-2"></div>
                  <div className="circle circle-1"></div>
                  <div className="circle circle-2"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section id="how-it-works" className="how-it-works">
        <div className="section-container">
          <h2 className="section-title">
            How It Works
            <span className="title-underline"></span>
          </h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon">
                <div className="icon-pin">
                  <span className="pin-icon">📍</span>
                  <div className="car-silhouette">🚗</div>
                </div>
              </div>
              <h3>Locate inspection centers</h3>
              <p>
                Easily find the nearest inspection centers to your location 
                with our advanced geolocation system.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <div className="icon-calendar">
                  <span className="calendar-icon">📅</span>
                  <div className="calendar-screen"></div>
                </div>
              </div>
              <h3>Check available dates</h3>
              <p>
                View all available time slots for each center in real-time 
                and choose the one that suits you best.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <div className="icon-clipboard">
                  <span className="clipboard-icon">📋</span>
                  <div className="checklist"></div>
                </div>
              </div>
              <h3>Track and manage appointments</h3>
              <p>
                Manage all your appointments from your dashboard. 
                Track the status of your bookings and receive real-time notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact-us" className="contact-section">
        <div className="section-container">
          <div className="contact-card">
            <h2 className="section-title">
              Contact Us
              <span className="title-underline"></span>
            </h2>
            <form onSubmit={handleContactSubmit} className="contact-form">
              {contactError && (
                <div className="alert alert-error">
                  <span>⚠️</span> {contactError}
                </div>
              )}
              {contactSuccess && (
                <div className="alert alert-success">
                  <span>✓</span> {contactSuccess}
                </div>
              )}
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={contactForm.fullName}
                  onChange={handleContactChange}
                  placeholder="Your full name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={contactForm.email}
                  onChange={handleContactChange}
                  placeholder="youremail@domain.com"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={contactForm.message}
                  onChange={handleContactChange}
                  placeholder="Write your message, feedback, or any questions you have"
                  rows="5"
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={contactLoading}
              >
                {contactLoading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home