import { useEffect, useRef, useState } from 'react';
import { mockFileApi } from '../services/mock/fileService.js';
import { formatBytes } from '../utils/helpers.js';

const ACCEPTED = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
const MAX_MB = 20;

export default function Documents() {
	const [files, setFiles] = useState([]);
	const [isDragging, setIsDragging] = useState(false);
	const [busy, setBusy] = useState(false);
	const inputRef = useRef(null);

	useEffect(() => {
		mockFileApi.list().then(setFiles);
	}, []);

	function validate(file) {
		const validType = ACCEPTED.includes(file.type);
		const validSize = file.size <= MAX_MB * 1024 * 1024;
		return { valid: validType && validSize, validType, validSize };
	}

	async function handleFiles(selected) {
		const items = Array.from(selected);
		if (items.length === 0) return;
		setBusy(true);
		const uploaded = [];
		for (const file of items) {
			const { valid, validType, validSize } = validate(file);
			if (!valid) {
				const reason = !validType ? 'Unsupported type' : !validSize ? `Exceeds ${MAX_MB}MB` : 'Invalid file';
				uploaded.push({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, status: 'error', reason });
				continue;
			}
			const res = await mockFileApi.upload(file);
			uploaded.push(res);
		}
		const list = await mockFileApi.list();
		setFiles(list);
		setBusy(false);
	}

	function onDrop(e) {
		e.preventDefault();
		setIsDragging(false);
		handleFiles(e.dataTransfer.files);
	}

	return (
		<div className="container">
			<h2 className="section-title">Documents</h2>
			<p className="muted">Upload PDFs, DOCX, or TXT. Drag & drop or choose files. Max {MAX_MB}MB each.</p>
			<div className="spacer" />
			<div className={`dropzone panel ${isDragging ? 'dragover' : ''}`}
				onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
				onDragLeave={() => setIsDragging(false)}
				onDrop={onDrop}
			>
				<input ref={inputRef} type="file" multiple accept={ACCEPTED.join(',')} onChange={(e) => handleFiles(e.target.files)} />
				<div>
					<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
						<img alt="upload" src="https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=600&auto=format&fit=crop" style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }} />
						<div>
							<strong>Drag and drop</strong> files here or <button className="primary-btn" onClick={() => inputRef.current?.click()} disabled={busy}>Browse</button>
						</div>
						<div className="muted" style={{ fontSize: 12 }}>Accepted: PDF, DOCX, TXT</div>
					</div>
				</div>
			</div>
			<div className="spacer" />
			<section className="panel" style={{ padding: 16 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h3 style={{ margin: 0 }}>Library</h3>
					<button className="tag" onClick={async () => { setBusy(true); await mockFileApi.clear(); setFiles([]); setBusy(false); }} disabled={busy}>Clear All</button>
				</div>
				<div className="divider" />
				{files.length === 0 ? (
					<p className="muted">No documents yet. Upload to get started.</p>
				) : (
					<div className="file-list">
						{files.map((f) => (
							<div key={f.id} className="file-item">
								<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
									<div className="pill" style={{ width: 36, textAlign: 'center' }}>{(f.type || '').includes('pdf') ? 'PDF' : (f.type || '').includes('word') ? 'DOCX' : 'TXT'}</div>
									<div className="file-name">{f.name}</div>
									<div className="muted">{formatBytes(f.size)}</div>
								</div>
								<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
									{f.status === 'processing' && <span className="pill">Processing…</span>}
									{f.status === 'ready' && <span className="pill" style={{ color: '#8affc1' }}>Indexed</span>}
									{f.status === 'error' && <span className="pill danger">{f.reason || 'Error'}</span>}
									<button className="tag" onClick={async () => { setBusy(true); await mockFileApi.remove(f.id); setFiles(await mockFileApi.list()); setBusy(false); }} disabled={busy}>Delete</button>
								</div>
							</div>
						))}
					</div>
				)}
			</section>
		</div>
	);
}


