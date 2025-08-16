import { useEffect, useRef, useState } from 'react';

export default function AudioPlayer({ src, title }) {
	const audioRef = useRef(null);
	const [isPlaying, setIsPlaying] = useState(false);
	const [progress, setProgress] = useState(0);
	const [duration, setDuration] = useState(0);
	const [volume, setVolume] = useState(0.9);

	useEffect(() => {
		const a = audioRef.current;
		if (!a) return;
		const onTime = () => setProgress(a.currentTime);
		const onLoaded = () => setDuration(a.duration || 0);
		a.addEventListener('timeupdate', onTime);
		a.addEventListener('loadedmetadata', onLoaded);
		return () => {
			a.removeEventListener('timeupdate', onTime);
			a.removeEventListener('loadedmetadata', onLoaded);
		};
	}, [src]);

	useEffect(() => {
		if (audioRef.current) audioRef.current.volume = volume;
	}, [volume]);

	function toggle() {
		const a = audioRef.current;
		if (!a) return;
		if (isPlaying) { a.pause(); setIsPlaying(false); } else { a.play(); setIsPlaying(true); }
	}

	function onSeek(e) {
		const a = audioRef.current; if (!a) return;
		a.currentTime = Number(e.target.value);
		setProgress(a.currentTime);
	}

	return (
		<div className="audio-card">
			<div className="audio-art">PG</div>
			<div>
				<div style={{ display: 'flex', justifyContent: 'space-between' }}>
					<strong>{title}</strong>
					<a className="tag" href={src} download>Download</a>
				</div>
				<input className="slider" type="range" min="0" max={duration || 0} step="0.01" value={progress} onChange={onSeek} />
				<div className="muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
					<span>{formatTime(progress)}</span>
					<span>{formatTime(duration)}</span>
				</div>
			</div>
			<div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
				<button className="primary-btn" onClick={toggle}>{isPlaying ? 'Pause' : 'Play'}</button>
				<input className="slider" type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
			</div>
			<audio ref={audioRef} src={src} onEnded={() => setIsPlaying(false)} preload="metadata" />
		</div>
	);
}

function formatTime(sec) {
	if (!sec || Number.isNaN(sec)) return '0:00';
	const m = Math.floor(sec / 60);
	const s = Math.floor(sec % 60).toString().padStart(2, '0');
	return `${m}:${s}`;
}


