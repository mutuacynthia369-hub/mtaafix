import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        username: '',
        password: ''
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    // Handle login
    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setLoading(true)

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/login/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            )

            const data = await response.json()

            console.log('LOGIN RESPONSE:', data)

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.error ||
                    data.non_field_errors?.[0] ||
                    'Invalid username or password.'
                )
            }

            // Save authentication token
            localStorage.setItem('token', data.token)

            // Save user information
            localStorage.setItem(
                'user',
                JSON.stringify({
                    id: data.user_id,
                    username: data.username,
                    role: data.role
                })
            )

            // Navigate to dashboard
            navigate('/dashboard')

        } catch (err) {
            console.error('Login error:', err)

            setError(
                err.message || 'Something went wrong. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="login-page">

            <header className="login-header">
                <Link to="/" className="login-logo">
                    MtaaFix
                </Link>
            </header>

            <div className="login-card">

                <div className="login-icon">🔐</div>

                <h2>Welcome Back!</h2>

                <p className="login-subtitle">
                    Login to your MtaaFix account
                </p>

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="login-field">
                        <label htmlFor="username">
                            Username
                        </label>

                        <input
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Enter your username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="login-field">
                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                </form>

                <div className="login-divider">
                    <span>OR</span>
                </div>

                <p className="login-register">
                    Don't have an account?{' '}
                    <Link to="/register">
                        Register here
                    </Link>
                </p>

                <Link to="/" className="login-home">
                    ← Back to Home
                </Link>

            </div>

            <footer className="login-footer">
                © 2026 MtaaFix. All rights reserved.
            </footer>

        </div>
    )
}

export default Login