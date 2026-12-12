import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function WasteCollection() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        location: '',
        waste_type: 'Household Waste',
        description: '',
        collection_date: ''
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
                'http://127.0.0.1:8000/api/waste-collection/',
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
                setMessage('Your waste collection request was submitted successfully!')

                setFormData({
                    location: '',
                    waste_type: 'Household Waste',
                    description: '',
                    collection_date: ''
                })
            } else {
                setError(JSON.stringify(data))
            }
        } catch (err) {
            setError('Unable to connect to the server.')
        }
    }

    return (
        <div className="dashboard-content">
            <h2>Private Waste Collection</h2>
            <p>Request private garbage collection for your property.</p>

            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <label>Collection Location</label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter your location"
                    required
                />

                <label>Waste Type</label>
                <select
                    name="waste_type"
                    value={formData.waste_type}
                    onChange={handleChange}
                >
                    <option>Household Waste</option>
                    <option>Commercial Waste</option>
                    <option>Garden Waste</option>
                    <option>Other</option>
                </select>

                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe the waste to be collected"
                    required
                />

                <label>Preferred Collection Date</label>
                <input
                    type="date"
                    name="collection_date"
                    value={formData.collection_date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                />

                <button type="submit">Submit Request</button>
            </form>

            <button onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>
        </div>
    )
}

export default WasteCollection