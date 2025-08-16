import { useEffect, useMemo, useRef, useState } from 'react';
import { mockPodcastApi } from '../services/mock/podcastService.js';
import { mockSearchApi } from '../services/mock/searchService.js';
import AudioPlayer from '../ui/AudioPlayer.jsx';

const voices = [
	{ id: 'calm-female', name: 'Calm — Female' },
	{ id: 'warm-male', name: 'Warm — Male' },
	{ id: 'bright-neutral', name: 'Bright — Neutral' },
];

export default function Generate() {
	const [query, setQuery] = useState('Explain the core concepts in simple terms.');
	const [speakerA, setSpeakerA] = useState(voices[0].id);
	const [speakerB, setSpeakerB] = useState(voices[1].id);
	const [script, setScript] = useState('');
	const [status, setStatus] = useState(null);
	const [audioUrl, setAudioUrl] = useState('');
	const [busy, setBusy] = useState(false);
	const [suggestions, setSuggestions] = useState([]);
	const debounceRef = useRef(null);

	useEffect(() => {
		if (!query) { setSuggestions([]); return; }
		clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(async () => {
			const res = await mockSearchApi.search(query);
			setSuggestions(res.suggestions);
		}, 250);
		return () => clearTimeout(debounceRef.current);
	}, [query]);

	const canGenerate = useMemo(() => query.trim().length > 0, [query]);

	async function handleGenerate() {
		setBusy(true);
		setStatus({ step: 'initializing', message: 'Initializing...' });
		const job = await mockPodcastApi.generate({ query, speakerA, speakerB });
		setScript(job.scriptDraft);
		setStatus({ step: 'scripting', message: 'Drafting conversation...' });
		const interval = setInterval(async () => {
			const s = await mockPodcastApi.status(job.id);
			setStatus(s);
			if (s.step === 'finished') {
				clearInterval(interval);
				const audio = await mockPodcastApi.download(job.id);
				setAudioUrl(audio.url);
				setBusy(false);
			}
		}, 800);
	}

	return (
		<div className="container">
			<h2 className="section-title">Generate Podcast</h2>
			<p className="muted">Ask a question or describe the topic. Choose voices and preview the script before generating audio.</p>
			<div className="spacer" />
			<div className="grid-2">
				<section className="panel" style={{ padding: 16 }}>
					<h3 style={{ marginTop: 0 }}>Prompt</h3>
					<textarea className="search-input" rows={5} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What should the hosts talk about?" />
					{suggestions.length > 0 && (
						<div className="divider" />
					)}
					{suggestions.length > 0 && (
						<div style={{ display: 'grid', gap: 8 }}>
							{suggestions.map((s, i) => (
								<button key={i} className="tag" onClick={() => setQuery(s)} style={{ textAlign: 'left' }}>{s}</button>
							))}
						</div>
					)}
					<div className="divider" />
					<div className="grid-2">
						<div>
							<label className="muted">Speaker A</label>
							<select className="search-input" value={speakerA} onChange={(e) => setSpeakerA(e.target.value)}>
								{voices.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
							</select>
						</div>
						<div>
							<label className="muted">Speaker B</label>
							<select className="search-input" value={speakerB} onChange={(e) => setSpeakerB(e.target.value)}>
								{voices.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
							</select>
						</div>
					</div>
					<div className="spacer" />
					<button className="primary-btn" disabled={!canGenerate || busy} onClick={handleGenerate}>Generate</button>
				</section>
				<section className="panel" style={{ padding: 16 }}>
					<h3 style={{ marginTop: 0 }}>Script Preview</h3>
					{!script && <p className="muted">Your scripted dialogue will appear here after you start generation.</p>}
					{script && (
						<pre style={{ whiteSpace: 'pre-wrap', background: '#0e1422', border: '1px solid var(--border)', padding: 12, borderRadius: 12 }}>
							{script}
						</pre>
					)}
					{status && (
						<div>
							<div className="divider" />
							<div className="status-row">
								<div className={`status-dot ${status.step === 'finished' ? 'ok' : status.step === 'error' ? 'err' : 'warn'}`} />
								<div>
									<div><strong>Status:</strong> {status.message}</div>
									<div className="muted">Step: {status.step}</div>
								</div>
							</div>
						</div>
					)}
					{audioUrl && (
						<>
							<div className="divider" />
							<AudioPlayer src={audioUrl} title="Generated Podcast" />
						</>
					)}
				</section>
			</div>
		</div>
	);
}


