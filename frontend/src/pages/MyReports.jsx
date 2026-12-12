import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function MyReports() {
    const navigate = useNavigate()

    const [reports, setReports] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await fetch(
                    'http://127.0.0.1:8000/api/reports/my-reports/',
                    {
                        headers: {
                            'Authorization': `Token ${localStorage.getItem('token')}`
                        }
                    }
                )

                const data = await response.json()

                if (response.ok) {
                    setReports(Array.isArray(data) ? data : data.results || [])
                } else {
                    setError('Unable to load your reports.')
                }

            } catch (err) {
                setError('Unable to connect to the server.')
            } finally {
                setLoading(false)
            }
        }

        fetchReports()
    }, [])

    return (
        <div className="dashboard-content">

            <h2>My Reports</h2>
            <p>Track the progress of community issues you have reported.</p>

            {loading && <p>Loading your reports...</p>}

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {!loading && !error && reports.length === 0 && (
                <p>You have not submitted any reports yet.</p>
            )}

            <div className="dashboard-cards">

                {reports.map((report) => (
                    <div className="dashboard-card" key={report.id}>

                        <h3>{report.title}</h3>

                        <p><strong>Category:</strong> {report.category}</p>

                        <p><strong>Location:</strong> {report.location}</p>

                        <p><strong>Description:</strong> {report.description}</p>

                        <p>
                            <strong>Status:</strong> {report.status}
                        </p>

                        <p>
                            <strong>Date:</strong>{' '}
                            {new Date(report.created_at).toLocaleDateString()}
                        </p>

                    </div>
                ))}

            </div>

            <button onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>

        </div>
    )
}

export default MyReports
