import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Payments() {
    const navigate = useNavigate()

    const [phoneNumber, setPhoneNumber] = useState('')
    const [collectionId, setCollectionId] = useState('')
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()

        setMessage('')
        setError('')
        setLoading(true)

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/payments/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        waste_collection: Number(collectionId),
                        phone_number: phoneNumber,
                        amount: 500,
                        payment_method: 'MPESA'
                    })
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessage(
                    data.message || 'Payment request submitted successfully. Check your phone for the M-Pesa prompt.'
                )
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

            <h2>M-Pesa Payments</h2>

            <p>Pay for your private waste collection service.</p>

            <h3>Collection Fee: KES 500</h3>

            {message && (
                <p style={{ color: 'green' }}>{message}</p>
            )}

            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}

            <form onSubmit={handleSubmit}>

                <label>Collection Request ID</label>

                <input
                    type="number"
                    value={collectionId}
                    onChange={(e) => setCollectionId(e.target.value)}
                    placeholder="Enter your collection ID"
                    min="1"
                    required
                />

                <label>M-Pesa Phone Number</label>

                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="2547XXXXXXXX"
                    pattern="254[0-9]{9}"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Processing...' : 'Pay KES 500'}
                </button>

            </form>

            <button onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>

        </div>
    )
}

export default Payments