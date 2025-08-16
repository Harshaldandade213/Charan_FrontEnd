import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

export default function Home() {
	const [currentWordIndex, setCurrentWordIndex] = useState(0);
	const [currentText, setCurrentText] = useState('');
	const [isDeleting, setIsDeleting] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [uploadedFiles, setUploadedFiles] = useState([]);
	const [activeTab, setActiveTab] = useState('search');
	const [showResults, setShowResults] = useState(false);
	
	const words = ['engaging', 'natural', 'conversations'];
	const typeSpeed = 150;
	const deleteSpeed = 100;
	const pauseTime = 2000;
	
	const uploadBoxRef = useRef(null);
	const fileInputRef = useRef(null);

	// Typewriter animation effect
	useEffect(() => {
		const currentWord = words[currentWordIndex];
		
		if (!isDeleting) {
			// Typing
			if (currentText.length < currentWord.length) {
				const timeout = setTimeout(() => {
					setCurrentText(currentWord.slice(0, currentText.length + 1));
				}, typeSpeed);
				return () => clearTimeout(timeout);
			} else {
				// Pause before deleting
				const timeout = setTimeout(() => {
					setIsDeleting(true);
				}, pauseTime);
				return () => clearTimeout(timeout);
			}
		} else {
			// Deleting
			if (currentText.length > 0) {
				const timeout = setTimeout(() => {
					setCurrentText(currentText.slice(0, -1));
				}, deleteSpeed);
				return () => clearTimeout(timeout);
			} else {
				// Move to next word
				setIsDeleting(false);
				setCurrentWordIndex((prev) => (prev + 1) % words.length);
			}
		}
	}, [currentText, currentWordIndex, isDeleting, words]);

	// Drag and drop handlers
	const handleDragOver = (e) => {
		e.preventDefault();
		setIsDragging(true);
	};

	const handleDragLeave = (e) => {
		e.preventDefault();
		setIsDragging(false);
	};

	const handleDrop = (e) => {
		e.preventDefault();
		setIsDragging(false);
		const files = e.dataTransfer.files;
		if (files.length > 0) {
			handleFileUpload(files);
		}
	};

	const handleFileUpload = (files) => {
		const newFiles = Array.from(files).map(file => ({
			id: Date.now() + Math.random(),
			name: file.name,
			size: file.size,
			type: file.type,
			uploadedAt: new Date(),
			status: 'uploaded'
		}));
		
		setUploadedFiles(prev => [...prev, ...newFiles]);
		setShowResults(true);
		setActiveTab('search');
	};

	const handleUploadClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileInputChange = (e) => {
		const files = e.target.files;
		if (files.length > 0) {
			handleFileUpload(files);
		}
	};

	const formatFileSize = (bytes) => {
		if (bytes === 0) return '0 Bytes';
		const k = 1024;
		const sizes = ['Bytes', 'KB', 'MB', 'GB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
	};

	const getFileIcon = (type) => {
		if (type.includes('pdf')) return '📄';
		if (type.includes('word') || type.includes('document')) return '📝';
		return '📄';
	};

	return (
		<>
			<section className="hero-full">
				<div className="container hero-inner">
					<div className="hero-grid">
						{/* Left Column - Text Content */}
						<div>
							<div className="kicker">AI Podcast Studio</div>
							<h1 className="hero-title">
								Transform documents into{' '}
								<span className="typewriter-container">
									<span className="typewriter-text">{currentText}</span>
									<span className="typewriter-cursor"></span>
								</span>
							</h1>
							<p className="hero-sub">
								Upload files, search content, and generate two‑speaker podcasts with premium audio.
							</p>
						</div>

						{/* Right Column - Upload Box */}
						<div>
							<div 
								ref={uploadBoxRef}
								className={`hero-upload-box ${isDragging ? 'dragover' : ''}`}
								onDragOver={handleDragOver}
								onDragLeave={handleDragLeave}
								onDrop={handleDrop}
								onClick={handleUploadClick}
							>
								<input
									ref={fileInputRef}
									type="file"
									multiple
									accept=".pdf,.docx,.txt"
									onChange={handleFileInputChange}
								/>
								<div className="upload-icon">
									<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
										<path d="M12 16L12 8M12 8L15 11M12 8L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
										<path d="M3 15V16C3 18.8284 3 20.2426 3.87868 21.1213C4.75736 22 6.17157 22 9 22H15C17.8284 22 19.2426 22 20.1213 21.1213C21 20.2426 21 18.8284 21 16V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
									</svg>
								</div>
								<div className="upload-text">Drag & Drop your files here</div>
								<div className="upload-subtext">or click to upload</div>
							</div>
						</div>
					</div>

					{/* Results Area */}
					{showResults && (
						<div className={`results-area ${showResults ? 'show' : ''}`}>
							<div className="tabs">
								<button 
									className={`tab ${activeTab === 'search' ? 'active' : ''}`}
									onClick={() => setActiveTab('search')}
								>
									Search Content
								</button>
								<button 
									className={`tab ${activeTab === 'generate' ? 'active' : ''}`}
									onClick={() => setActiveTab('generate')}
								>
									Generate Podcast
								</button>
								<button 
									className={`tab ${activeTab === 'history' ? 'active' : ''}`}
									onClick={() => setActiveTab('history')}
								>
									History
								</button>
							</div>

							<div className={`tab-content ${activeTab === 'search' ? 'active' : ''}`}>
								<h3 style={{ margin: '0 0 20px', color: 'var(--text)' }}>Uploaded Files</h3>
								<div className="file-list">
									{uploadedFiles.map(file => (
										<div key={file.id} className="file-item">
											<div className="file-info">
												<div className="file-icon">
													{getFileIcon(file.type)}
												</div>
												<div className="file-details">
													<h4>{file.name}</h4>
													<p>{formatFileSize(file.size)} • {file.status}</p>
												</div>
											</div>
											<div className="pill">{file.type.split('/')[1]?.toUpperCase() || 'FILE'}</div>
										</div>
									))}
								</div>
							</div>

							<div className={`tab-content ${activeTab === 'generate' ? 'active' : ''}`}>
								<h3 style={{ margin: '0 0 20px', color: 'var(--text)' }}>Generate Podcast</h3>
								<p style={{ color: 'var(--text-muted)', margin: '0 0 20px' }}>
									Select files and generate a two-speaker podcast with AI.
								</p>
								<div style={{ display: 'flex', gap: 12 }}>
									<button className="primary-btn">Generate Podcast</button>
									<button className="secondary-btn">Select Voices</button>
								</div>
							</div>

							<div className={`tab-content ${activeTab === 'history' ? 'active' : ''}`}>
								<h3 style={{ margin: '0 0 20px', color: 'var(--text)' }}>Generation History</h3>
								<p style={{ color: 'var(--text-muted)' }}>
									No podcasts generated yet. Upload files and generate your first podcast!
								</p>
							</div>
						</div>
					)}
				</div>
			</section>

			<div className="container">
				<div className="spacer" />
				<div className="features-grid">
					<div className="feature-card">
						<div className="feature-icon">🚀</div>
						<div className="feature-content">
							<h3 className="feature-title">Next-Gen Capabilities</h3>
							<p className="feature-description">Step into the future of reading with cutting-edge AI features.</p>
						</div>
					</div>
					<div className="feature-card">
						<div className="feature-icon">🧠</div>
						<div className="feature-content">
							<h3 className="feature-title">Intelligent Insights</h3>
							<p className="feature-description">Automated research, audience profiling, keyword mapping.</p>
						</div>
					</div>
					<div className="feature-card">
						<div className="feature-icon">🎙️</div>
						<div className="feature-content">
							<h3 className="feature-title">Narration Mode</h3>
							<p className="feature-description">AI summaries in natural voices.</p>
						</div>
					</div>
					<div className="feature-card">
						<div className="feature-icon">♿</div>
						<div className="feature-content">
							<h3 className="feature-title">Inclusive Access</h3>
							<p className="feature-description">Dyslexia-friendly fonts, text-to-speech, accessibility tools.</p>
						</div>
					</div>
					<div className="feature-card">
						<div className="feature-icon">✨</div>
						<div className="feature-content">
							<h3 className="feature-title">Smart Emphasis</h3>
							<p className="feature-description">Automatically highlights the most relevant details.</p>
						</div>
					</div>
					<div className="feature-card">
						<div className="feature-icon">📊</div>
						<div className="feature-content">
							<h3 className="feature-title">Reading Tracker</h3>
							<p className="feature-description">Predicts reading time, shows progress.</p>
						</div>
					</div>

				</div>
				<div className="spacer" />
			</div>
		</>
	);
}


