import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

function Dashboard() {
    const navigate = useNavigate()

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const token = localStorage.getItem('token')

    const [reports, setReports] = useState([])
    const [collections, setCollections] = useState([])
    const [collectorCollections, setCollectorCollections] = useState([])
    const [adminPayments, setAdminPayments] = useState([])

    const [reportStats, setReportStats] = useState({})
    const [collectionStats, setCollectionStats] = useState({})

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    // LOAD ADMINISTRATOR INFORMATION
    const loadAdminData = async () => {
        setLoading(true)
        setError('')

        try {
            const headers = {
                Authorization: `Token ${token}`
            }

            const responses = await Promise.all([
                fetch('http://127.0.0.1:8000/api/reports/admin/all-reports/', { headers }),
                fetch('http://127.0.0.1:8000/api/reports/admin/statistics/', { headers }),
                fetch('http://127.0.0.1:8000/api/waste-collection/admin/all-collections/', { headers }),
                fetch('http://127.0.0.1:8000/api/waste-collection/admin/statistics/', { headers }),
                fetch('http://127.0.0.1:8000/api/payments/admin/all-payments/', { headers })
            ])

            const data = await Promise.all(
                responses.map(response => response.json())
            )

            if (responses.some(response => !response.ok)) {
                throw new Error('Unable to load administrator information.')
            }

            setReports(
                Array.isArray(data[0]) ? data[0] : data[0].results || []
            )

            setReportStats(data[1])

            setCollections(
                Array.isArray(data[2]) ? data[2] : data[2].results || []
            )

            setCollectionStats(data[3])

            setAdminPayments(
                Array.isArray(data[4]) ? data[4] : data[4].results || []
            )

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    // LOAD COLLECTOR REQUESTS
    const loadCollectorData = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/waste-collection/collector/my-collections/',
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error('Unable to load collector requests.')
            }

            setCollectorCollections(
                Array.isArray(data) ? data : data.results || []
            )

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    // LOAD DATA ACCORDING TO USER ROLE
    useEffect(() => {
        if (!user || !token) {
            navigate('/login')
            return
        }

        if (user.role === 'ADMIN') {
            loadAdminData()
        }

        if (user.role === 'COLLECTOR') {
            loadCollectorData()
        }
    }, [])

    // UPDATE COMMUNITY REPORT STATUS
    const updateReportStatus = async (id, status) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/api/reports/${id}/status/`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Token ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            )

            if (!response.ok) {
                throw new Error('Unable to update report status.')
            }

            await loadAdminData()
            alert('Report status updated successfully.')

        } catch (err) {
            alert(err.message)
        }
    }

    // APPROVE OR CANCEL WASTE COLLECTION
    const updateCollectionStatus = async (id, status) => {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/api/waste-collection/${id}/status/`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Token ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            )

            if (!response.ok) {
                throw new Error('Unable to update collection status.')
            }

            await loadAdminData()
            alert('Collection status updated successfully.')

        } catch (err) {
            alert(err.message)
        }
    }

    // ASSIGN COLLECTOR
    const assignCollector = async (id) => {
        const collectorId = prompt(
            'Enter the registered collector user ID:'
        )

        if (!collectorId) return

        if (!/^[0-9]+$/.test(collectorId)) {
            alert('Please enter a valid collector ID.')
            return
        }

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/api/waste-collection/${id}/assign-collector/`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Token ${token}`
                    },
                    body: JSON.stringify({
                        assigned_collector: Number(collectorId)
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(JSON.stringify(data))
            }

            await loadAdminData()
            alert('Collector assigned successfully.')

        } catch (err) {
            alert(err.message)
        }
    }

    // MARK COLLECTION AS COMPLETED
    const completeCollection = async (id) => {
        const confirmCompletion = window.confirm(
            'Have you completed this waste collection?'
        )

        if (!confirmCompletion) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/api/waste-collection/collector/${id}/complete/`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Token ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(JSON.stringify(data))
            }

            await loadCollectorData()
            alert('Collection completed successfully.')

        } catch (err) {
            alert(err.message)
        }
    }

    if (!user) {
        return null
    }

    // PAYMENT STATISTICS
    const totalPayments = adminPayments.length

    const completedPayments = adminPayments.filter(
        payment => payment.payment_status === 'COMPLETED'
    ).length

    const pendingPayments = adminPayments.filter(
        payment => payment.payment_status === 'PENDING'
    ).length

    const failedPayments = adminPayments.filter(
        payment => payment.payment_status === 'FAILED'
    ).length

    const totalAmountReceived = adminPayments
        .filter(payment => payment.payment_status === 'COMPLETED')
        .reduce((total, payment) => total + Number(payment.amount), 0)

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <h1>MtaaFix</h1>
                <button onClick={handleLogout}>Logout</button>
            </header>

            <main className="dashboard-content">

                <h2>Welcome, {user.username}!</h2>
                <p>Role: {user.role}</p>


                {/* RESIDENT DASHBOARD */}

                {user.role === 'RESIDENT' && (
                    <>
                        <h2>Resident Dashboard</h2>

                        <p>
                            Manage your community reports and waste collection services.
                        </p>

                        <div className="dashboard-cards">

                            <div className="dashboard-card">
                                <h3>Report an Issue</h3>
                                <p>
                                    Report problems such as broken streetlights and drainage.
                                </p>
                                <button onClick={() => navigate('/report-issue')}>
                                    Report Issue
                                </button>
                            </div>

                            <div className="dashboard-card">
                                <h3>Private Waste Collection</h3>
                                <p>
                                    Request garbage collection at your property.
                                </p>
                                <button onClick={() => navigate('/waste-collection')}>
                                    Request Collection
                                </button>
                            </div>

                            <div className="dashboard-card">
                                <h3>My Reports</h3>
                                <p>
                                    Track the progress of your public reports.
                                </p>
                                <button onClick={() => navigate('/my-reports')}>
                                    View Reports
                                </button>
                            </div>

                            <div className="dashboard-card">
                                <h3>My Collections</h3>
                                <p>
                                    Check your waste collection requests.
                                </p>
                                <button onClick={() => navigate('/my-collections')}>
                                    View Collections
                                </button>
                            </div>

                            <div className="dashboard-card">
                                <h3>Payments</h3>
                                <p>
                                    Pay for your private waste collection using M-Pesa.
                                </p>
                                <button onClick={() => navigate('/payments')}>
                                    Make Payment
                                </button>
                            </div>

                            <div className="dashboard-card">
                                <h3>Payment History</h3>
                                <p>
                                    View your previous M-Pesa transactions and receipts.
                                </p>
                                <button onClick={() => navigate('/payment-history')}>
                                    View Payment History
                                </button>
                            </div>

                        </div>
                    </>
                )}


                {/* ADMINISTRATOR DASHBOARD */}

                {user.role === 'ADMIN' && (
                    <section className="admin-section">

                        <h2>Administrator Dashboard</h2>

                        <p>
                            Manage community reports, waste collection requests,
                            payments and service operations.
                        </p>

                        {error && (
                            <p className="error-message">{error}</p>
                        )}

                        {loading && (
                            <p>Loading administrator information...</p>
                        )}

                        <button onClick={loadAdminData}>
                            Refresh Dashboard
                        </button>


                        {/* COMMUNITY REPORT STATISTICS */}

                        <h2>Community Report Statistics</h2>

                        <div className="dashboard-cards">

                            <div className="dashboard-card">
                                <h3>Total Reports</h3>
                                <p>{reportStats.total_reports ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Pending Reports</h3>
                                <p>{reportStats.pending_reports ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>In Progress</h3>
                                <p>{reportStats.in_progress_reports ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Resolved</h3>
                                <p>{reportStats.resolved_reports ?? 0}</p>
                            </div>

                        </div>


                        {/* WASTE COLLECTION STATISTICS */}

                        <h2>Waste Collection Statistics</h2>

                        <div className="dashboard-cards">

                            <div className="dashboard-card">
                                <h3>Total Collections</h3>
                                <p>{collectionStats.total_collections ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Pending</h3>
                                <p>{collectionStats.pending_collections ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Approved</h3>
                                <p>{collectionStats.approved_collections ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Assigned</h3>
                                <p>{collectionStats.assigned_collections ?? 0}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Collected</h3>
                                <p>{collectionStats.collected_collections ?? 0}</p>
                            </div>

                        </div>


                        {/* PAYMENT STATISTICS */}

                        <h2>Payment Statistics</h2>

                        <div className="dashboard-cards">

                            <div className="dashboard-card">
                                <h3>Total Payments</h3>
                                <p>{totalPayments}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Completed Payments</h3>
                                <p>{completedPayments}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Pending Payments</h3>
                                <p>{pendingPayments}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Failed Payments</h3>
                                <p>{failedPayments}</p>
                            </div>

                            <div className="dashboard-card">
                                <h3>Amount Received</h3>
                                <p>KES {totalAmountReceived.toFixed(2)}</p>
                            </div>

                        </div>


                        {/* MANAGE COMMUNITY REPORTS */}

                        <h2>Manage Community Reports</h2>

                        {reports.length === 0 && (
                            <p>No community reports available.</p>
                        )}

                        {reports.map(report => (
                            <div className="dashboard-card" key={report.id}>

                                <h3>{report.title}</h3>

                                <p>
                                    <strong>Report ID:</strong> {report.id}
                                </p>

                                <p>
                                    <strong>Category:</strong> {report.category}
                                </p>

                                <p>
                                    <strong>Location:</strong> {report.location}
                                </p>

                                <p>
                                    <strong>Description:</strong> {report.description}
                                </p>

                                <p>
                                    <strong>Status:</strong> {report.status}
                                </p>

                                <label>Update Report Status</label>

                                <select
                                    value={report.status}
                                    onChange={(e) =>
                                        updateReportStatus(report.id, e.target.value)
                                    }
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="RESOLVED">Resolved</option>
                                    <option value="REJECTED">Rejected</option>
                                </select>

                            </div>
                        ))}


                        {/* MANAGE WASTE COLLECTION REQUESTS */}

                        <h2>Manage Waste Collection Requests</h2>

                        {collections.length === 0 && (
                            <p>No collection requests available.</p>
                        )}

                        {collections.map(collection => (
                            <div className="dashboard-card" key={collection.id}>

                                <h3>Collection Request #{collection.id}</h3>

                                <p>
                                    <strong>Resident:</strong> {collection.resident}
                                </p>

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

                                <p>
                                    <strong>Assigned Collector:</strong>{' '}
                                    {collection.assigned_collector || 'Not assigned'}
                                </p>

                                {collection.status === 'PENDING' && (
                                    <>
                                        <button
                                            onClick={() =>
                                                updateCollectionStatus(collection.id, 'APPROVED')
                                            }
                                        >
                                            Approve Request
                                        </button>

                                        <button
                                            onClick={() =>
                                                updateCollectionStatus(collection.id, 'CANCELLED')
                                            }
                                        >
                                            Cancel Request
                                        </button>
                                    </>
                                )}

                                {collection.status === 'APPROVED' && (
                                    <button
                                        onClick={() => assignCollector(collection.id)}
                                    >
                                        Assign Collector
                                    </button>
                                )}

                            </div>
                        ))}


                        {/* ADMINISTRATOR PAYMENT MANAGEMENT */}

                        <h2>Manage Resident Payments</h2>

                        {adminPayments.length === 0 && (
                            <p>No payment records available.</p>
                        )}

                        {adminPayments.map(payment => (
                            <div className="dashboard-card" key={payment.id}>

                                <h3>Payment #{payment.id}</h3>

                                <p>
                                    <strong>Resident ID:</strong> {payment.resident}
                                </p>

                                <p>
                                    <strong>Collection Request:</strong> {payment.waste_collection}
                                </p>

                                <p>
                                    <strong>Amount:</strong> KES {payment.amount}
                                </p>

                                <p>
                                    <strong>Payment Method:</strong> {payment.payment_method}
                                </p>

                                <p>
                                    <strong>Phone Number:</strong> {payment.phone_number}
                                </p>

                                <p>
                                    <strong>Payment Status:</strong> {payment.payment_status}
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

                    </section>
                )}


                {/* COLLECTOR DASHBOARD */}

                {user.role === 'COLLECTOR' && (
                    <section className="collector-section">

                        <h2>Collector Dashboard</h2>

                        <p>
                            View your assigned waste collection requests and update their progress.
                        </p>

                        {error && (
                            <p className="error-message">{error}</p>
                        )}

                        {loading && (
                            <p>Loading collection requests...</p>
                        )}

                        <button onClick={loadCollectorData}>
                            Refresh Requests
                        </button>

                        {collectorCollections.length === 0 && !loading && (
                            <p>You have no assigned collection requests.</p>
                        )}

                        {collectorCollections.map(collection => (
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

                                {collection.status === 'ASSIGNED' && (
                                    <button
                                        onClick={() => completeCollection(collection.id)}
                                    >
                                        Mark as Collected
                                    </button>
                                )}

                            </div>
                        ))}

                    </section>
                )}

            </main>
        </div>
    )
}

export default Dashboard