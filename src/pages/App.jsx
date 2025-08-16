import { NavLink, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Home from './Home.jsx';
import Generate from './Generate.jsx';
import History from './History.jsx';
import Reader from './Reader.jsx';

export default function App() {
	const [isScrolled, setIsScrolled] = useState(false);
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	useEffect(() => {
		const handleScroll = () => {
			setIsScrolled(window.scrollY > 20);
		};

		window.addEventListener('scroll', handleScroll);
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const toggleMobileMenu = () => {
		setIsMobileMenuOpen(!isMobileMenuOpen);
	};

	return (
		<div className="shell">
			<header className={`topbar ${isScrolled ? 'scrolled' : ''}`}>
				<div className="brand">
					<div className="brand-mark">
						<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="brand-logo">
							<defs>
								<linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
									<stop offset="0%" stopColor="currentColor" stopOpacity="1"/>
									<stop offset="100%" stopColor="currentColor" stopOpacity="0.8"/>
								</linearGradient>
							</defs>
							{/* Main microphone body */}
							<path d="M16 8C18.2091 8 20 9.79086 20 12V18C20 20.2091 18.2091 22 16 22C13.7909 22 12 20.2091 12 18V12C12 9.79086 13.7909 8 16 8Z" fill="url(#logoGradient)" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
							{/* Microphone stand */}
							<path d="M16 22V26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
							{/* Base */}
							<path d="M12 26H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
							{/* Sound waves */}
							<path d="M8 16C8 16 9 15 10 15C11 15 12 16 12 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
							<path d="M20 16C20 16 21 15 22 15C23 15 24 16 24 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
							{/* Inner detail */}
							<circle cx="16" cy="15" r="2" fill="currentColor" opacity="0.3"/>
						</svg>
					</div>
					<span>Podcast Generator</span>
				</div>
				
				<nav className={`nav ${isMobileMenuOpen ? 'active' : ''}`}>
					<NavLink to="/" end onClick={() => setIsMobileMenuOpen(false)}>Home</NavLink>
					<NavLink to="/reader" onClick={() => setIsMobileMenuOpen(false)}>Reader</NavLink>
					<NavLink to="/generate" onClick={() => setIsMobileMenuOpen(false)}>Generate</NavLink>
					<NavLink to="/history" onClick={() => setIsMobileMenuOpen(false)}>History</NavLink>
				</nav>

				<div className="nav-cta">
					<button className="primary-btn">
						<span>Get Started</span>
					</button>
				</div>

				<div 
					className={`mobile-menu-toggle ${isMobileMenuOpen ? 'active' : ''}`}
					onClick={toggleMobileMenu}
				>
					<span></span>
					<span></span>
					<span></span>
				</div>
			</header>

			<main>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/reader" element={<Reader />} />
					<Route path="/generate" element={<Generate />} />
					<Route path="/history" element={<History />} />
				</Routes>
			</main>

			<footer className="site-footer">
				<div className="container inner">
					<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
						<div className="brand-mark" />
						<strong>Podcast Generator</strong>
					</div>
					<div className="muted">© {new Date().getFullYear()} — Crafted with a modern, minimal design.</div>
				</div>
			</footer>
		</div>
	);
}


