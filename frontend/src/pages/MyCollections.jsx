import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function MyCollections() {
    const navigate = useNavigate()

    const [collections, setCollections] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                const response = await fetch(
                    'http://127.0.0.1:8000/api/waste-collection/my-collections/',
                    {
                        headers: {
                            'Authorization': `Token ${localStorage.getItem('token')}`
                        }
                    }
                )

                const data = await response.json()

                if (response.ok) {
                    setCollections(
                        Array.isArray(data) ? data : data.results || []
                    )
                } else {
                    setError('Unable to load your collections.')
                }

            } catch (err) {
                setError('Unable to connect to the server.')
            } finally {
                setLoading(false)
            }
        }

        fetchCollections()
    }, [])

    return (
        <div className="dashboard-content">

            <h2>My Collections</h2>

            <p>Track your private waste collection requests.</p>

            {loading && <p>Loading your collections...</p>}

            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}

            {!loading && !error && collections.length === 0 && (
                <p>You have not submitted any collection requests yet.</p>
            )}

            <div className="dashboard-cards">

                {collections.map((collection) => (
                    <div className="dashboard-card" key={collection.id}>

                        <h3>Collection Request #{collection.id}</h3>

                        <p>
                            <strong>Location:</strong> {collection.location}
                        </p>

                        <p>
                            <strong>Waste Type:</strong> {collection.waste_type}
                        </p>

                        <p>
                            <strong>Description:</strong> {collection.description}
                        </p>

                        <p>
                            <strong>Collection Date:</strong> {collection.collection_date}
                        </p>

                        <p>
                            <strong>Status:</strong> {collection.status}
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

export default MyCollections