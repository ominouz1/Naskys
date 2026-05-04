import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import StaffLogin from './pages/StaffLogin'
import StaffDashboard from './pages/StaffDashboard'
import './App.css'

export default function App() {
  const [staffUser, setStaffUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedStaff = localStorage.getItem('staffUser')
    if (storedStaff) {
      try {
        setStaffUser(JSON.parse(storedStaff))
      } catch (e) {
        localStorage.removeItem('staffUser')
      }
    }
    setLoading(false)
  }, [])

  const handleStaffLogin = (staff) => {
    setStaffUser(staff)
    localStorage.setItem('staffUser', JSON.stringify(staff))
  }

  const handleStaffLogout = () => {
    setStaffUser(null)
    localStorage.removeItem('staffUser')
  }

  if (loading) return <div>Loading...</div>

  return (
    <Router>
      <Routes>
        {staffUser ? (
          <Route path="/*" element={<StaffDashboard staff={staffUser} onLogout={handleStaffLogout} />} />
        ) : (
          <>
            <Route path="/" element={<StaffLogin onLogin={handleStaffLogin} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </Router>
  )
}
