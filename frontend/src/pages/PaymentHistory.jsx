import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function PaymentHistory() {
    const navigate = useNavigate()

    const [payments, setPayments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const token = localStorage.getItem('token')

    const loadPayments = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/payments/my-payments/',
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error('Unable to load payment history.')
            }

            setPayments(
                Array.isArray(data) ? data : data.results || []
            )

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadPayments()
    }, [])

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <h1>MtaaFix</h1>
            </header>

            <main className="dashboard-content">

                <h2>My Payment History</h2>

                <p>
                    View and track your M-Pesa waste collection payments.
                </p>

                <button onClick={loadPayments}>
                    Refresh Payments
                </button>

                {loading && <p>Loading payment history...</p>}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {!loading && !error && payments.length === 0 && (
                    <p>You have not made any payments yet.</p>
                )}

                {payments.map(payment => (
                    <div className="dashboard-card" key={payment.id}>

                        <h3>Payment #{payment.id}</h3>

                        <p>
                            <strong>Collection Request:</strong>{' '}
                            {payment.waste_collection}
                        </p>

                        <p>
                            <strong>Amount:</strong>{' '}
                            KES {payment.amount}
                        </p>

                        <p>
                            <strong>Payment Method:</strong>{' '}
                            {payment.payment_method}
                        </p>

                        <p>
                            <strong>Phone Number:</strong>{' '}
                            {payment.phone_number}
                        </p>

                        <p>
                            <strong>Status:</strong>{' '}
                            {payment.payment_status}
                        </p>

                        <p>
                            <strong>M-Pesa Receipt:</strong>{' '}
                            {payment.mpesa_receipt_number || 'Not yet available'}
                        </p>

                        <p>
                            <strong>Payment Date:</strong>{' '}
                            {payment.created_at
                                ? new Date(payment.created_at).toLocaleString()
                                : 'Not available'}
                        </p>

                    </div>
                ))}

                <button onClick={() => navigate('/dashboard')}>
                    Back to Dashboard
                </button>

            </main>

        </div>
    )
}

export default PaymentHistory