import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { userService } from '../services/userService'
import { centerService } from '../services/centerService'
import api from '../services/api'
import Swal from 'sweetalert2'
import './Profile.css'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const isCenter = user?.role === 'CENTER'
  const [activeTab, setActiveTab] = useState('profile') // 'profile', 'password', or 'center' (for CENTER role)

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
  })

  const [centerData, setCenterData] = useState({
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

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    loadUserProfile()
  }, [])

  const loadUserProfile = async () => {
    try {
      setLoading(true)
      const userData = await userService.getCurrent()
      setProfileData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
      })
      
      // Load center data if user is CENTER
      if (isCenter && userData.centerId) {
        try {
          const center = await centerService.getMyCenter()
          setCenterData({
            name: center.name || '',
            address: center.address || '',
            city: center.city || '',
            latitude: center.latitude || null,
            longitude: center.longitude || null,
            userName: userData.name || '',
            userEmail: userData.email || '',
            userPassword: '',
            userPhone: userData.phone || '',
          })
        } catch (error) {
          console.error('Error loading center data:', error)
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      setError('Failed to load profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      await api.put('/users/me', profileData)
      // Update user in context
      updateUser({
        ...user,
        name: profileData.name,
        email: profileData.email,
      })
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 5000)
    } catch (error) {
      console.error('Error updating profile:', error)
      setError(
        error.response?.data?.message || 'Failed to update profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setSaving(true)

    try {
      await api.put('/users/me/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      })
      setSuccess('Password changed successfully!')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setTimeout(() => setSuccess(''), 5000)
    } catch (error) {
      console.error('Error changing password:', error)
      setError(
        error.response?.data?.message ||
          'Failed to change password. Please check your current password.'
      )
    } finally {
      setSaving(false)
    }
  }


  const getInitials = (name, email) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    if (email) {
      return email.charAt(0).toUpperCase()
    }
    return 'U'
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>👤 My Profile</h1>
        <p>Manage your account information and settings</p>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          {isCenter ? 'User Information' : 'Profile Information'}
        </button>
        {isCenter && (
          <button
            className={`tab-button ${activeTab === 'center' ? 'active' : ''}`}
            onClick={() => setActiveTab('center')}
          >
            Center Information
          </button>
        )}
        <button
          className={`tab-button ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          Change Password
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

      <div className="profile-content">
        {activeTab === 'profile' && (
          <div className="profile-form-section">
            <form onSubmit={handleProfileSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="name">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  value={profileData.email}
                  onChange={(e) =>
                    setProfileData({ ...profileData, email: e.target.value })
                  }
                  required
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  value={profileData.phone}
                  onChange={(e) =>
                    setProfileData({ ...profileData, phone: e.target.value })
                  }
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'center' && isCenter && (
          <div className="center-form-section">
            <form onSubmit={async (e) => {
              e.preventDefault()
              setError('')
              setSuccess('')
              setSaving(true)

              try {
                // Prepare data for update - only send password if it's not empty
                const updateData = {
                  name: centerData.name.trim(),
                  address: centerData.address.trim(),
                  city: centerData.city.trim(),
                  latitude: centerData.latitude || null,
                  longitude: centerData.longitude || null,
                  userName: centerData.userName.trim(),
                  userEmail: centerData.userEmail.trim(),
                  userPassword: centerData.userPassword && centerData.userPassword.trim() ? centerData.userPassword.trim() : null,
                  userPhone: centerData.userPhone && centerData.userPhone.trim() ? centerData.userPhone.trim() : null,
                }
                await centerService.updateMyCenter(updateData)
                await loadUserProfile()
                Swal.fire({
                  icon: 'success',
                  title: 'Success!',
                  text: 'Center information updated successfully!',
                  timer: 2000,
                  showConfirmButton: false
                })
                setSuccess('Center information updated successfully!')
                setTimeout(() => setSuccess(''), 5000)
              } catch (error) {
                console.error('Error updating center:', error)
                const errorMessage = error.response?.data?.message || 'Failed to update center information. Please try again.'
                setError(errorMessage)
                Swal.fire({
                  icon: 'error',
                  title: 'Error',
                  text: errorMessage
                })
              } finally {
                setSaving(false)
              }
            }} className="profile-form">
              <h3 style={{ marginBottom: '1.5rem', color: '#2d3748' }}>Center Information</h3>
              
              <div className="form-group">
                <label htmlFor="centerName">
                  Center Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="centerName"
                  value={centerData.name}
                  onChange={(e) =>
                    setCenterData({ ...centerData, name: e.target.value })
                  }
                  required
                  placeholder="Enter center name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="centerAddress">
                  Address <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="centerAddress"
                  value={centerData.address}
                  onChange={(e) =>
                    setCenterData({ ...centerData, address: e.target.value })
                  }
                  required
                  placeholder="Enter center address"
                />
              </div>

              <div className="form-group">
                <label htmlFor="centerCity">
                  City <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="centerCity"
                  value={centerData.city}
                  onChange={(e) =>
                    setCenterData({ ...centerData, city: e.target.value })
                  }
                  required
                  placeholder="Enter city"
                />
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e2e8f0' }}>
                <h4 style={{ marginBottom: '1.5rem', color: '#2d3748', fontSize: '1.1rem', fontWeight: '700' }}>
                  User Account Information
                </h4>
                
                <div className="form-group">
                  <label htmlFor="centerUserName">
                    User Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="centerUserName"
                    value={centerData.userName}
                    onChange={(e) =>
                      setCenterData({ ...centerData, userName: e.target.value })
                    }
                    required
                    placeholder="Enter user name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="centerUserEmail">
                    User Email <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id="centerUserEmail"
                    value={centerData.userEmail}
                    onChange={(e) =>
                      setCenterData({ ...centerData, userEmail: e.target.value })
                    }
                    required
                    placeholder="Enter user email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="centerUserPassword">
                    New Password (leave empty to keep current)
                  </label>
                  <input
                    type="password"
                    id="centerUserPassword"
                    value={centerData.userPassword}
                    onChange={(e) =>
                      setCenterData({ ...centerData, userPassword: e.target.value })
                    }
                    placeholder="Enter new password (optional)"
                    minLength={6}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="centerUserPhone">User Phone</label>
                  <input
                    type="tel"
                    id="centerUserPhone"
                    value={centerData.userPhone}
                    onChange={(e) =>
                      setCenterData({ ...centerData, userPhone: e.target.value })
                    }
                    placeholder="Enter user phone"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Center Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="password-form-section">
            <form onSubmit={handlePasswordSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="currentPassword">
                  Current Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  required
                  placeholder="Enter your current password"
                />
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">
                  New Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  required
                  minLength={6}
                  placeholder="Enter your new password (min. 6 characters)"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm New Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                  placeholder="Confirm your new password"
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile

