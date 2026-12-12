import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function ReportIssue() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        location: ''
    })

    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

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
        setLoading(true)

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/reports/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(formData)
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessage('Your report was submitted successfully!')

                setFormData({
                    title: '',
                    category: '',
                    description: '',
                    location: ''
                })
            } else {
                setError(JSON.stringify(data))
            }

        } catch (err) {
            setError('Unable to connect to the server.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="dashboard-content">

            <h2>Report a Community Issue</h2>

            <p>Tell us about a problem affecting your community.</p>

            <form onSubmit={handleSubmit}>

                <label>Issue Title</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <label>Category</label>
                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select category</option>
                    <option value="GARBAGE">Garbage</option>
                    <option value="ROADS">Roads</option>
                    <option value="DRAINAGE">Drainage</option>
                    <option value="STREETLIGHT">Streetlight</option>
                    <option value="WATER">Water</option>
                    <option value="OTHER">Other</option>
                </select>

                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                />

                <label>Location</label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit Report'}
                </button>

            </form>

            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <button onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>

        </div>
    )
}

export default ReportIssue
