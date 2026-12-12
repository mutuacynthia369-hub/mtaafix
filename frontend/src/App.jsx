import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ReportIssue from './pages/ReportIssue'
import MyReports from './pages/MyReports'
import WasteCollection from './pages/WasteCollection'
import MyCollections from './pages/MyCollections'
import Payments from './pages/Payments'
import PaymentHistory from './pages/PaymentHistory'

import './App.css'

function Home() {
    return (
        <div>
            <nav className="navbar">
                <h1>MtaaFix</h1>

                <div>
                    <Link to="/">Home</Link>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>
            </nav>

            <section className="hero">
                <h1>Making Our Communities Cleaner and Better</h1>

                <p>
                    MtaaFix helps residents report community issues and
                    request private waste collection services.
                </p>

                <Link to="/register">Get Started</Link>
            </section>

            <section className="services">
                <h2>Our Services</h2>

                <div className="dashboard-cards">

                    <div className="dashboard-card">
                        <h3>Report Community Issues</h3>
                        <p>
                            Report problems such as broken streetlights,
                            drainage and poor roads.
                        </p>
                    </div>

                    <div className="dashboard-card">
                        <h3>Private Waste Collection</h3>
                        <p>
                            Request private garbage collection
                            for your property.
                        </p>
                    </div>

                    <div className="dashboard-card">
                        <h3>M-Pesa Payments</h3>
                        <p>
                            Make payments for private waste
                            collection services.
                        </p>
                    </div>

                </div>
            </section>

            <section className="about">
                <h2>About MtaaFix</h2>

                <p>
                    MtaaFix is a community management platform
                    designed to improve communication between
                    residents and local administrators while
                    supporting efficient waste collection.
                </p>
            </section>

            <footer>
                <p>© 2026 MtaaFix. All rights reserved.</p>
            </footer>
        </div>
    )
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/register" element={<Register />} />

                <Route path="/login" element={<Login />} />

                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/report-issue" element={<ReportIssue />} />

                <Route path="/my-reports" element={<MyReports />} />

                <Route path="/waste-collection" element={<WasteCollection />} />

                <Route path="/my-collections" element={<MyCollections />} />

                <Route path="/payments" element={<Payments />} />

                <Route path="/payment-history" element={<PaymentHistory />} />

            </Routes>
        </BrowserRouter>
    )
}

export default App