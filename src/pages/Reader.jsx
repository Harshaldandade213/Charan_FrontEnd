import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiService } from '../lib/api';

export default function Reader() {
	const [isDragging, setIsDragging] = useState(false);
	const [uploadedFiles, setUploadedFiles] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState([]);
	const [isProcessing, setIsProcessing] = useState(false);
	const [currentPdfIndex, setCurrentPdfIndex] = useState(0);
	const [adobeViewer, setAdobeViewer] = useState(null);
	const [adobeApiReady, setAdobeApiReady] = useState(false);
	
	const fileInputRef = useRef(null);
	const pdfViewerRef = useRef(null);
	const navigate = useNavigate();
	const location = useLocation();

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
			
			// Simple upload simulation
			setTimeout(() => {
				setUploadedFiles(prev => [...prev, ...pdfFiles]);
				setIsLoading(false);
			}, 1000);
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

	// Initialize with files from navigation state
	useEffect(() => {
		if (location.state?.uploadedFiles) {
			setUploadedFiles(location.state.uploadedFiles);
		}
	}, [location.state]);

	// Load Adobe PDF Embed API with proper initialization
	useEffect(() => {
		console.log('Setting up Adobe PDF Embed API...');
		
		// Check if already loaded
		if (window.AdobeDC && window.AdobeDC.View && typeof window.AdobeDC.View.createViewer === 'function') {
			console.log('Adobe API already loaded');
			setAdobeViewer(window.AdobeDC);
			setAdobeApiReady(true);
			return;
		}

		// Load the script only if not already loaded
		if (!document.querySelector('script[src*="view-sdk"]')) {
			console.log('Loading Adobe PDF Embed API script...');
			const script = document.createElement('script');
			script.src = 'https://documentcloud.adobe.com/view-sdk/main.js';
			script.async = true;
			
			script.onload = () => {
				console.log('Adobe script loaded successfully');
			};
			
			script.onerror = () => {
				console.error('Failed to load Adobe PDF Embed API script');
			};
			
			document.head.appendChild(script);
		} else {
			console.log('Adobe script already exists');
		}

		// Add event listener for Adobe DC View SDK ready event
		const handleAdobeReady = () => {
			console.log('Adobe DC View SDK ready event fired');
			
			// Set a timeout to ensure full initialization
			setTimeout(() => {
				console.log('Checking Adobe API after ready event...');
				console.log('window.AdobeDC:', !!window.AdobeDC);
				console.log('window.AdobeDC.View:', !!(window.AdobeDC && window.AdobeDC.View));
				
				if (window.AdobeDC && window.AdobeDC.View) {
					console.log('Available methods on AdobeDC.View:', Object.keys(window.AdobeDC.View));
					
					// Force set as ready even if methods are empty (Adobe sometimes doesn't expose them immediately)
					console.log('Setting Adobe API as ready...');
					setAdobeViewer(window.AdobeDC);
					setAdobeApiReady(true);
				}
			}, 1000); // 1-second delay
		};

		// Listen for the ready event
		document.addEventListener("adobe_dc_view_sdk.ready", handleAdobeReady);

		// Cleanup function
		return () => {
			document.removeEventListener("adobe_dc_view_sdk.ready", handleAdobeReady);
		};
	}, []);

	// Initialize PDF viewer when processing starts
	useEffect(() => {
		if (isProcessing && uploadedFiles.length > 0 && adobeApiReady) {
			initializePdfViewer();
		}
	}, [isProcessing, adobeApiReady, uploadedFiles, currentPdfIndex]);

	const initializePdfViewer = () => {
		console.log('Initializing PDF viewer...');
		
		if (!uploadedFiles[currentPdfIndex]) {
			console.log('No file at current index');
			return;
		}

		const file = uploadedFiles[currentPdfIndex];
		console.log('Loading file:', file.name);
		
		const container = document.getElementById('pdf-viewer-container');
		if (container) {
			container.innerHTML = '';
		}

		const fileReader = new FileReader();

		fileReader.onload = function(e) {
			console.log('File read successfully, creating Adobe viewer...');
			const base64 = e.target.result.split(',')[1];
			
			// Check if Adobe API is properly loaded
			if (window.AdobeDC && window.AdobeDC.View) {
				console.log('Creating Adobe PDF Embed viewer...');
				try {
					// Use the proper Adobe PDF Embed API
					if (typeof window.AdobeDC.View.createViewer === 'function') {
						console.log('Using Adobe createViewer method...');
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
						console.log('Adobe PDF Embed viewer created successfully');
					} else if (typeof window.AdobeDC.View.previewFile === 'function') {
						console.log('Using Adobe previewFile method...');
						window.AdobeDC.View.previewFile({
							content: {
								location: {
									url: `data:application/pdf;base64,${base64}`
								}
							},
							metaData: {
								fileName: file.name
							}
						}, {
							embedMode: 'SIZED_CONTAINER',
							clientId: 'a2d7f06cea0c43f09a17bea4c32c9e93'
						});
						console.log('Adobe PDF Embed viewer created successfully with previewFile');
					} else {
						console.log('Adobe methods not available, trying direct call...');
						// Try to call the method directly even if not detected
						try {
							window.AdobeDC.View.createViewer({
								clientId: 'a2d7f06cea0c43f09a17bea4c32c9e93',
								divId: 'pdf-viewer-container'
							}, {
								content: {
									location: {
										url: `data:application/pdf;base64,${base64}`
									}
								}
							});
							console.log('Adobe PDF Embed viewer created with direct call');
						} catch (directError) {
							console.error('Direct Adobe call failed:', directError);
							showFallbackContent(container, file);
						}
					}
				} catch (error) {
					console.error('Error creating Adobe PDF Embed viewer:', error);
					showFallbackContent(container, file);
				}
			} else {
				console.log('Adobe API not ready, showing fallback');
				showFallbackContent(container, file);
			}
		};

		fileReader.onerror = function() {
			console.error('Error reading file');
			showFallbackContent(container, file);
		};

		fileReader.readAsDataURL(file);
	};

	const showFallbackContent = (container, file) => {
		if (container) {
			container.textContent = `PDF loaded: ${file.name} (Adobe viewer loading...)`;
		}
	};

	const handleProcess = () => {
		console.log('Process button clicked');
		console.log('Adobe API ready:', adobeApiReady);
		
		// Always try to proceed if AdobeDC exists
		if (window.AdobeDC && window.AdobeDC.View) {
			console.log('Adobe API found, proceeding...');
			setAdobeViewer(window.AdobeDC);
			setAdobeApiReady(true);
			setIsProcessing(true);
			setCurrentPdfIndex(0);
		} else {
			console.log('Adobe API not found, showing alert...');
			alert('Adobe PDF Viewer is not available. Please refresh the page and try again.');
		}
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
								{!adobeApiReady ? (
									<div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
										<div style={{ fontSize: '3rem', marginBottom: '16px' }}>📄</div>
										<h3>Loading Adobe PDF Viewer...</h3>
										<p>Please wait while we initialize the viewer</p>
									</div>
								) : (
									<div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
										<div style={{ fontSize: '3rem', marginBottom: '16px' }}>📄</div>
										<h3>Initializing PDF...</h3>
										<p>Loading {uploadedFiles[currentPdfIndex]?.name}</p>
									</div>
								)}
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
										disabled={!adobeApiReady}
									>
										{adobeApiReady ? 'Process PDFs' : 'Loading Adobe Viewer...'}
									</button>
									{!adobeApiReady && (
										<div style={{ textAlign: 'center', marginTop: '8px' }}>
											<p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
												Adobe PDF Viewer is loading, please wait...
											</p>
											<button 
												className="secondary-btn"
												onClick={() => window.location.reload()}
												style={{ fontSize: '11px', padding: '4px 8px' }}
											>
												Refresh Page
											</button>
										</div>
									)}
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

