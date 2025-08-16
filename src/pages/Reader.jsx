import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Reader() {
	const [isDragging, setIsDragging] = useState(false);
	const [uploadedFiles, setUploadedFiles] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState([]);
	const [isProcessing, setIsProcessing] = useState(false);
	const [currentPdfIndex, setCurrentPdfIndex] = useState(0);
	const [adobeViewer, setAdobeViewer] = useState(null);
	const fileInputRef = useRef(null);
	const pdfViewerRef = useRef(null);
	const navigate = useNavigate();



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
		const files = Array.from(e.dataTransfer.files);
		if (files.length > 0) {
			handleBulkFileUpload(files);
		}
	};

	const handleBulkFileUpload = (files) => {
		const pdfFiles = files.filter(file => file.type === 'application/pdf');
		const nonPdfFiles = files.filter(file => file.type !== 'application/pdf');
		
		if (nonPdfFiles.length > 0) {
			alert(`Skipped ${nonPdfFiles.length} non-PDF file(s). Only PDF files are supported.`);
		}
		
		if (pdfFiles.length > 0) {
			setIsLoading(true);
			
			// Initialize progress for each file
			const initialProgress = pdfFiles.map(file => ({
				id: Math.random().toString(36).substr(2, 9),
				name: file.name,
				progress: 0,
				status: 'uploading'
			}));
			
			setUploadProgress(initialProgress);
			
			// Simulate upload progress for each file
			pdfFiles.forEach((file, index) => {
				const progressId = initialProgress[index].id;
				
				// Simulate progress updates
				const progressInterval = setInterval(() => {
					setUploadProgress(prev => 
						prev.map(item => {
							if (item.id === progressId) {
								const newProgress = Math.min(item.progress + Math.random() * 20, 100);
								return {
									...item,
									progress: newProgress,
									status: newProgress >= 100 ? 'completed' : 'uploading'
								};
							}
							return item;
						})
					);
				}, 200);
				
				// Complete upload after 2-4 seconds
				setTimeout(() => {
					clearInterval(progressInterval);
					setUploadProgress(prev => 
						prev.map(item => 
							item.id === progressId 
								? { ...item, progress: 100, status: 'completed' }
								: item
						)
					);
					
					// Add file to uploaded files
					setUploadedFiles(prev => [...prev, file]);
					
					// Check if all uploads are complete
					setTimeout(() => {
						const allCompleted = uploadProgress.every(item => item.status === 'completed');
						if (allCompleted) {
							setIsLoading(false);
						}
					}, 500);
				}, 2000 + Math.random() * 2000);
			});
		}
	};

	const handleUploadClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileInputChange = (e) => {
		const files = Array.from(e.target.files);
		if (files.length > 0) {
			handleBulkFileUpload(files);
		}
	};

	// Load Adobe PDF Embed API
	useEffect(() => {
		const loadAdobeAPI = async () => {
			if (window.AdobeDC) {
				setAdobeViewer(window.AdobeDC);
				return;
			}

			const script = document.createElement('script');
			script.src = 'https://documentcloud.adobe.com/view-sdk/main.js';
			script.onload = () => {
				setAdobeViewer(window.AdobeDC);
			};
			document.head.appendChild(script);
		};

		loadAdobeAPI();
	}, []);

	// Initialize PDF viewer when processing starts
	useEffect(() => {
		if (isProcessing && uploadedFiles.length > 0) {
			// Small delay to ensure DOM is ready
			setTimeout(() => {
				if (adobeViewer) {
					initializePdfViewer();
				} else {
					console.log('Adobe viewer not loaded yet, retrying...');
					// Retry after a short delay
					setTimeout(() => {
						if (window.AdobeDC) {
							setAdobeViewer(window.AdobeDC);
							initializePdfViewer();
						}
					}, 1000);
				}
			}, 100);
		}
	}, [isProcessing, adobeViewer, uploadedFiles, currentPdfIndex]);

	const initializePdfViewer = () => {
		if (!uploadedFiles[currentPdfIndex]) {
			console.log('No file at current index:', currentPdfIndex);
			return;
		}

		const file = uploadedFiles[currentPdfIndex];
		console.log('Initializing viewer for file:', file.name);

		// Clear previous viewer
		const container = document.getElementById('pdf-viewer-container');
		if (container) {
			container.innerHTML = '';
		}

		const fileReader = new FileReader();

		fileReader.onload = function(e) {
			const base64 = e.target.result.split(',')[1];
			console.log('File loaded, creating viewer...');
			
			if (window.AdobeDC && window.AdobeDC.View) {
				window.AdobeDC.View.createViewer({
					clientId: 'a2d7f06cea0c43f09a17bea4c32c9e93',
					divId: 'pdf-viewer-container',
					viewerConfig: {
						defaultViewMode: 'FIT_WIDTH',
						showDownloadPDF: false,
						showPrintPDF: false,
						showLeftHandPanel: false,
						showAnnotationTools: false,
						enableFormFilling: false,
						theme: {
							primary: '#FF2E2E',
							secondary: '#1F1F1F'
						}
					}
				}, {
					content: {
						location: {
							url: `data:application/pdf;base64,${base64}`
						}
					}
				});
			} else {
				console.error('Adobe DC View not available');
				// Fallback: show file info
				if (container) {
					container.innerHTML = `
						<div style="padding: 40px; text-align: center; color: var(--text-muted);">
							<div style="font-size: 3rem; margin-bottom: 16px;">📄</div>
							<h3>${file.name}</h3>
							<p>PDF loaded successfully</p>
							<p style="font-size: 14px; margin-top: 8px;">Adobe viewer loading...</p>
						</div>
					`;
				}
			}
		};

		fileReader.onerror = function() {
			console.error('Error reading file');
			const container = document.getElementById('pdf-viewer-container');
			if (container) {
				container.innerHTML = `
					<div style="padding: 40px; text-align: center; color: var(--brand);">
						<div style="font-size: 3rem; margin-bottom: 16px;">❌</div>
						<h3>Error loading PDF</h3>
						<p>Could not load ${file.name}</p>
					</div>
				`;
			}
		};

		fileReader.readAsDataURL(file);
	};

	const handleProcess = () => {
		setIsProcessing(true);
		setCurrentPdfIndex(0);
	};

	const handleTabChange = (index) => {
		setCurrentPdfIndex(index);
	};

	return (
		<div className="reader-container">
			<header className="reader-header">
				<div className="reader-logo">
					<span>PDF Reader</span>
				</div>
				{isProcessing ? (
					<button className="back-btn" onClick={() => setIsProcessing(false)}>
						← Back to Upload
					</button>
				) : (
					<button className="back-btn" onClick={() => navigate('/')}>
						← Back to Home
					</button>
				)}
			</header>

			<div className="reader-content">
				{isProcessing ? (
					<>
						{/* PDF Tabs */}
						<div className="pdf-tabs">
							{uploadedFiles.map((file, index) => (
								<button
									key={index}
									className={`pdf-tab ${currentPdfIndex === index ? 'active' : ''}`}
									onClick={() => handleTabChange(index)}
								>
									📄 {file.name}
								</button>
							))}
						</div>

						{/* PDF Viewer */}
						<main className="pdf-viewer" ref={pdfViewerRef}>
							<div id="pdf-viewer-container" className="adobe-pdf-container">
								<div style="padding: 40px; text-align: center; color: var(--text-muted);">
									<div style="font-size: 3rem; margin-bottom: 16px;">📄</div>
									<h3>Loading PDF Viewer...</h3>
									<p>Please wait while we initialize the viewer</p>
								</div>
							</div>
						</main>
					</>
				) : (


				<main className="pdf-viewer">
					{uploadedFiles.length === 0 ? (
						<div 
							className={`reader-dropzone ${isDragging ? 'dragover' : ''}`}
							onDragOver={handleDragOver}
							onDragLeave={handleDragLeave}
							onDrop={handleDrop}
							onClick={handleUploadClick}
						>
							<input
								ref={fileInputRef}
								type="file"
								accept=".pdf"
								multiple
								onChange={handleFileInputChange}
								style={{ display: 'none' }}
							/>
							<div className="upload-icon">
								<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path d="M12 16L12 8M12 8L15 11M12 8L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
									<path d="M3 15V16C3 18.8284 3 20.2426 3.87868 21.1213C4.75736 22 6.17157 22 9 22H15C17.8284 22 19.2426 22 20.1213 21.1213C21 20.2426 21 18.8284 21 16V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
								</svg>
							</div>
							<div className="upload-text">Drag & Drop your PDFs here</div>
							<div className="upload-subtext">or click to upload multiple files</div>
						</div>
					) : isLoading ? (
						<div className="loading-container">
							<div className="loading-spinner"></div>
							<p>Loading PDF...</p>
						</div>
					) : (
						<div className="pdf-content">
							<div className="pdf-header">
								<h3>PDF Files Ready</h3>
								<button 
									className="secondary-btn"
									onClick={() => {
										setUploadedFiles([]);
										setUploadProgress([]);
									}}
								>
									Clear All
								</button>
							</div>
							<div className="pdf-placeholder">
								<div className="pdf-icon">📄</div>
								<p>Successfully uploaded {uploadedFiles.length} PDF file{uploadedFiles.length !== 1 ? 's' : ''}</p>
								<p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
									Your files are ready for processing
								</p>
							</div>
							
							{/* Uploaded Files List */}
							<div className="uploaded-files-list">
								{uploadedFiles.map((file, index) => (
									<div key={index} className="uploaded-file-item">
										<div className="file-info">
											<div className="file-icon">📄</div>
											<div className="file-details">
												<h4>{file.name}</h4>
												<p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
											</div>
										</div>
										<button 
											className="remove-btn"
											onClick={() => {
												setUploadedFiles(prev => prev.filter((_, i) => i !== index));
											}}
										>
											×
										</button>
									</div>
								))}
							</div>
							
							{/* Process Button */}
							<div className="process-section">
								<button 
									className="primary-btn process-btn"
									onClick={handleProcess}
								>
									Process PDFs
								</button>
							</div>
						</div>
					)}
				</main>
				)}
				
				{/* Upload Progress Section */}
				{uploadProgress.length > 0 && uploadProgress.some(item => item.status === 'uploading') && (
					<div className="upload-progress-section">
						<div className="progress-header">
							<h3>Upload Progress</h3>
							<button 
								className="clear-progress-btn"
								onClick={() => setUploadProgress([])}
							>
								Clear
							</button>
						</div>
						<div className="progress-list">
							{uploadProgress.map((item) => (
								<div key={item.id} className="progress-item">
									<div className="progress-info">
										<div className="progress-filename">{item.name}</div>
										<div className="progress-status">
											{item.status === 'uploading' ? 'Uploading...' : 'Completed'}
										</div>
									</div>
									<div className="progress-bar-container">
										<div 
											className="progress-bar"
											style={{ width: `${item.progress}%` }}
										></div>
									</div>
									<div className="progress-percentage">{Math.round(item.progress)}%</div>
								</div>
							))}
						</div>
						
						{/* Uploaded Files Summary */}
						{uploadedFiles.length > 0 && (
							<div className="uploaded-summary">
								<div className="summary-header">
									<h4>Uploaded Files ({uploadedFiles.length})</h4>
								</div>
								<div className="uploaded-files-list">
									{uploadedFiles.map((file, index) => (
										<div key={index} className="uploaded-file-item">
											<div className="file-info">
												<div className="file-icon">📄</div>
												<div className="file-details">
													<h4>{file.name}</h4>
													<p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
												</div>
											</div>
											<button 
												className="remove-btn"
												onClick={() => {
													setUploadedFiles(prev => prev.filter((_, i) => i !== index));
												}}
											>
												×
											</button>
										</div>
									))}
								</div>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
