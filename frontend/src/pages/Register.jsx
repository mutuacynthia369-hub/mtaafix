import { useState } from 'react'
import { Link } from 'react-router-dom'

function Register() {

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone_number: '',
    password: ''
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/accounts/register/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage('Registration successful! You can now log in.')

        setFormData({
          username: '',
          email: '',
          phone_number: '',
          password: ''
        })
      } else {
        setError(
          Object.values(data).flat().join(' ')
        )
      }

    } catch (err) {
      setError('Unable to connect to the server. Please try again.')
    }
  }

  return (
    <div className="auth-container">

      <div className="auth-card">

        <h2>Create Your Account</h2>

        <p>Join MtaaFix and help build a cleaner community.</p>

        {message && <div className="success-message">{message}</div>}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>

          <label>Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Enter your username"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>
          <input
            type="text"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            minLength="8"
            required
          />

          <button type="submit" className="auth-btn">
            Register
          </button>

        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>

      </div>

    </div>
  )
}

export default Register