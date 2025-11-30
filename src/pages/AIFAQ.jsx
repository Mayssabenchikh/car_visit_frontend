import React, { useState, useRef, useEffect } from 'react'
import { chatService } from '../services/chatService'
import { faqService } from '../services/faqService'
import './AIFAQ.css'

const AIFAQ = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your AI assistant for car inspection appointments. How can I help you today?',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('faq') // 'faq' or 'chat'
  const [faqItems, setFaqItems] = useState([])
  const [loadingFAQs, setLoadingFAQs] = useState(true)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Load FAQs from API
  useEffect(() => {
    loadFAQs()
  }, [])

  const loadFAQs = async () => {
    try {
      setLoadingFAQs(true)
      const faqs = await faqService.getActive()
      setFaqItems(faqs)
    } catch (error) {
      console.error('Error loading FAQs:', error)
      // Fallback to empty array if API fails
      setFaqItems([])
    } finally {
      setLoadingFAQs(false)
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const response = await chatService.sendMessage(userMessage)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.response },
      ])
    } catch (error) {
      console.error('Error sending message:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      })
      
      // Afficher le message d'erreur du backend s'il existe, sinon un message par défaut
      const errorMessage = error.response?.data?.response || 
                          error.response?.data?.message || 
                          'Une erreur s\'est produite lors de la communication avec l\'IA. Veuillez réessayer plus tard.'
      
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: errorMessage,
        },
      ])
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="ai-faq-page">
      <div className="ai-faq-header">
        <h1>❓ FAQ with AI Assistant</h1>
        <p>Find answers to common questions or chat with our AI assistant</p>
      </div>

      <div className="ai-faq-tabs">
        <button
          className={`tab-button ${activeTab === 'faq' ? 'active' : ''}`}
          onClick={() => setActiveTab('faq')}
        >
          📋 Frequently Asked Questions
        </button>
        <button
          className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          🤖 AI Chat Assistant
        </button>
      </div>

      <div className="ai-faq-content">
        {activeTab === 'faq' && (
          <div className="faq-section">
            {loadingFAQs ? (
              <div className="faq-loading">
                <div className="loading-spinner"></div>
                <p>Loading FAQs...</p>
              </div>
            ) : faqItems.length === 0 ? (
              <div className="faq-empty">
                <p>No FAQs available at the moment. Please check back later.</p>
              </div>
            ) : (
              <>
                <div className="faq-list">
                  {faqItems.map((item) => (
                    <div key={item.id} className="faq-item">
                      <div className="faq-question">
                        <span className="faq-icon">❓</span>
                        <h3>{item.question}</h3>
                      </div>
                      <div className="faq-answer">
                        <p>{item.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="faq-footer">
                  <p>
                    Still have questions? Switch to the <strong>AI Chat Assistant</strong> tab
                    to get personalized help!
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-section">
            <div className="chat-messages">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message ${
                    msg.role === 'user' ? 'user-message' : 'assistant-message'
                  }`}
                >
                  <div className="message-avatar">
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">{msg.content}</div>
                </div>
              ))}
              {loading && (
                <div className="message assistant-message">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSend} className="chat-input-form">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question here..."
                disabled={loading}
                className="chat-input"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !input.trim()}
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default AIFAQ

