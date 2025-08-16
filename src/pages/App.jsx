import { NavLink, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Home from './Home.jsx';
import Generate from './Generate.jsx';
import History from './History.jsx';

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
					<div className="brand-mark" />
					<span>Podcast Generator</span>
				</div>
				
				<nav className={`nav ${isMobileMenuOpen ? 'active' : ''}`}>
					<NavLink to="/" end onClick={() => setIsMobileMenuOpen(false)}>Home</NavLink>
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


