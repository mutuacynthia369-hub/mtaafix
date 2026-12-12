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
        <div className="home-page">

            {/* Navigation */}
            <nav className="navbar">
                <Link to="/" className="logo">
                    🌿 MtaaFix
                </Link>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/login">Login</Link>
                    <Link to="/register" className="nav-register">
                        Register
                    </Link>
                </div>
            </nav>


            {/* Hero Section */}
            <section className="hero">

                <div className="hero-content">

                    <span className="hero-label">
                        BUILDING CLEANER COMMUNITIES
                    </span>

                    <h1>
                        Making Our Communities
                        <span> Cleaner and Better.</span>
                    </h1>

                    <p>
                        MtaaFix connects residents, administrators and
                        waste collectors to solve community problems
                        and improve waste management.
                    </p>

                    <Link to="/register" className="get-started">
                        Get Started →
                    </Link>

                </div>


                {/* Waste Management Image */}
                <div className="hero-image">
                    <img
                        src="/images/mtaafix-waste1.png"
                        alt="MtaaFix waste management and recycling"
                    />
                </div>

            </section>


            {/* Services Section */}
            <section className="services">

                <div className="section-heading">
                    <span>WHAT WE OFFER</span>

                    <h2>Our Services</h2>

                    <p>
                        Simple solutions for cleaner and healthier communities.
                    </p>
                </div>


                <div className="service-cards">

                    <div className="service-card">
                        <div className="service-icon">🏘️</div>

                        <h3>Report Community Issues</h3>

                        <p>
                            Report problems such as broken streetlights,
                            damaged roads, blocked drainage and garbage
                            accumulation.
                        </p>
                    </div>


                    <div className="service-card">
                        <div className="service-icon">♻️</div>

                        <h3>Private Waste Collection</h3>

                        <p>
                            Request convenient garbage collection services
                            for your home or property.
                        </p>
                    </div>


                    <div className="service-card">
                        <div className="service-icon">📱</div>

                        <h3>Secure M-Pesa Payments</h3>

                        <p>
                            Pay for private waste collection services
                            conveniently using M-Pesa.
                        </p>
                    </div>

                </div>

            </section>


            {/* About Section */}
            <section className="about">

                <div className="about-content">

                    <span>ABOUT US</span>

                    <h2>
                        A Better Community Starts With Us.
                    </h2>

                    <p>
                        MtaaFix is a web-based community management platform
                        designed to make reporting local problems and
                        requesting private waste collection easier.
                        We encourage accountability, cleaner surroundings
                        and better service delivery.
                    </p>

                    <Link to="/register" className="about-button">
                        Join MtaaFix →
                    </Link>

                </div>

            </section>


            {/* Footer */}
            <footer className="footer">

                <div>
                    <h2>🌿 MtaaFix</h2>

                    <p>
                        Working together for cleaner communities.
                    </p>
                </div>


                <div className="footer-links">
                    <Link to="/">Home</Link>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>


                <p className="copyright">
                    © 2026 MtaaFix. All rights reserved.
                </p>

            </footer>

        </div>
    )
}


function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Homepage */}
                <Route path="/" element={<Home />} />

                {/* Authentication */}
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                {/* Dashboard */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Community Reports */}
                <Route path="/report-issue" element={<ReportIssue />} />
                <Route path="/my-reports" element={<MyReports />} />

                {/* Waste Collection */}
                <Route
                    path="/waste-collection"
                    element={<WasteCollection />}
                />

                <Route
                    path="/my-collections"
                    element={<MyCollections />}
                />

                {/* Payments */}
                <Route path="/payments" element={<Payments />} />

                <Route
                    path="/payment-history"
                    element={<PaymentHistory />}
                />

            </Routes>

        </BrowserRouter>
    )
}


export default App