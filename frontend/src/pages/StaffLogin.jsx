import { useState } from 'react'
import axios from 'axios'
import '../styles/StaffLogin.css'

export default function StaffLogin({ onLogin }) {
  const [email, setEmail] = useState('nasky@naskys.local')
  const [password, setPassword] = useState('nasky123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post('http://localhost:5000/api/auth/staff/login', {
        email,
        password
      })
      console.log('Login successful:', response.data)
      onLogin(response.data)
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message)
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="staff-login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🍰 Naskys Dessert Shop</h1>
          <p>Staff Portal - POS System</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-credentials">
          <p>Demo Credentials:</p>
          <small>👤 Owner: nasky@naskys.local / nasky123</small>
          <small>👤 Manager: dbmanager@naskys.local / dbmanager123</small>
        </div>
      </div>
    </div>
  )
}
