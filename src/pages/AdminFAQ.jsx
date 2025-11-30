import React, { useState, useEffect } from 'react'
import { faqService } from '../services/faqService'
import './AdminFAQ.css'

const AdminFAQ = () => {
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingFAQ, setEditingFAQ] = useState(null)
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    displayOrder: 0,
    active: true,
  })

  useEffect(() => {
    loadFAQs()
  }, [])

  const loadFAQs = async () => {
    try {
      setLoading(true)
      const data = await faqService.getAll()
      setFaqs(data)
      setError('')
    } catch (error) {
      console.error('Error loading FAQs:', error)
      setError('Error loading FAQs. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      if (editingFAQ) {
        await faqService.update(editingFAQ.id, formData)
      } else {
        await faqService.create(formData)
      }
      setShowForm(false)
      setEditingFAQ(null)
      setFormData({ question: '', answer: '', displayOrder: 0, active: true })
      loadFAQs()
    } catch (error) {
      console.error('Error saving FAQ:', error)
      setError(error.response?.data?.message || 'Error saving FAQ. Please try again.')
    }
  }

  const handleEdit = (faq) => {
    setEditingFAQ(faq)
    setFormData({
      question: faq.question,
      answer: faq.answer,
      displayOrder: faq.displayOrder || 0,
      active: faq.active !== undefined ? faq.active : true,
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this FAQ?')) {
      try {
        await faqService.delete(id)
        loadFAQs()
      } catch (error) {
        console.error('Error deleting FAQ:', error)
        setError('Error deleting FAQ. Please try again.')
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingFAQ(null)
    setFormData({ question: '', answer: '', displayOrder: 0, active: true })
    setError('')
  }

  if (loading) {
    return (
      <div className="admin-faq-loading">
        <div className="loading-spinner"></div>
        <p>Loading FAQs...</p>
      </div>
    )
  }

  return (
    <div className="admin-faq-page">
      <div className="admin-faq-header">
        <h1>📋 FAQ Management</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add New FAQ
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="faq-form-modal">
          <div className="faq-form-content">
            <div className="faq-form-header">
              <h2>{editingFAQ ? 'Edit FAQ' : 'Add New FAQ'}</h2>
              <button className="close-btn" onClick={handleCancel}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="faq-form">
              <div className="form-group">
                <label>Question *</label>
                <input
                  type="text"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  required
                  maxLength={500}
                  placeholder="Enter the question"
                />
                <span className="char-count">{formData.question.length}/500</span>
              </div>

              <div className="form-group">
                <label>Answer *</label>
                <textarea
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  required
                  maxLength={2000}
                  rows={5}
                  placeholder="Enter the answer"
                />
                <span className="char-count">{formData.answer.length}/2000</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                  <small>Lower numbers appear first</small>
                </div>

                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    />
                    Active
                  </label>
                  <small>Only active FAQs are shown to users</small>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={handleCancel}>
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

      <div className="faqs-list">
        {faqs.length === 0 ? (
          <div className="empty-state">
            <p>No FAQs found. Click "Add New FAQ" to create one.</p>
          </div>
        ) : (
          <div className="faqs-table">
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
                {faqs.map((faq) => (
                  <tr key={faq.id} className={!faq.active ? 'inactive' : ''}>
                    <td>{faq.displayOrder || 0}</td>
                    <td className="question-cell">{faq.question}</td>
                    <td className="answer-cell">{faq.answer.substring(0, 100)}...</td>
                    <td>
                      <span className={`status-badge ${faq.active ? 'active' : 'inactive'}`}>
                        {faq.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(faq)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(faq.id)}
                          title="Delete"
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
        )}
      </div>
    </div>
  )
}

export default AdminFAQ

