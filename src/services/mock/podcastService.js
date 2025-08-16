import { buildScript } from './scriptTemplate.js';

const JOBS_KEY = 'mock:jobs';
const HISTORY_KEY = 'mock:history';

function read(key) { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } }
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function synthAudioBlobFromText(text) {
	// Generate a short sine-wave WAV file synchronously (no AudioContext needed)
	const duration = Math.min(10, Math.max(3, Math.ceil(text.length / 80)));
	const sampleRate = 44100;
	const frameCount = sampleRate * duration;
	const data = new Float32Array(frameCount);
	const freq = 220 + Math.random() * 110;
	for (let i = 0; i < frameCount; i++) {
		data[i] = Math.sin(2 * Math.PI * freq * (i / sampleRate)) * 0.06;
	}
	const wav = encodeWAV(data, sampleRate);
	return Promise.resolve(new Blob([wav], { type: 'audio/wav' }));
}

function encodeWAV(samples, sampleRate) {
	const buffer = new ArrayBuffer(44 + samples.length * 2);
	const view = new DataView(buffer);
	function writeString(view, offset, string) { for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i)); }
	let offset = 0;
	writeString(view, 0, 'RIFF');
	view.setUint32(4, 36 + samples.length * 2, true);
	writeString(view, 8, 'WAVE');
	writeString(view, 12, 'fmt ');
	view.setUint32(16, 16, true); // PCM
	view.setUint16(20, 1, true); // linear quantization
	view.setUint16(22, 1, true); // channels
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * 2, true); // byte rate
	view.setUint16(32, 2, true); // block align
	view.setUint16(34, 16, true); // bits per sample
	writeString(view, 36, 'data');
	view.setUint32(40, samples.length * 2, true);
	offset = 44;
	for (let i = 0; i < samples.length; i++, offset += 2) {
		const s = Math.max(-1, Math.min(1, samples[i]));
		view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
	}
	return view;
}

export const mockPodcastApi = {
	async generate({ query, speakerA, speakerB }) {
		const id = crypto.randomUUID();
		const scriptDraft = buildScript(query, speakerA, speakerB);
		const job = { id, query, speakerA, speakerB, scriptDraft, step: 'queued', message: 'Queued', createdAt: Date.now() };
		const jobs = read(JOBS_KEY);
		write(JOBS_KEY, [job, ...jobs]);
		setTimeout(() => {
			const list = read(JOBS_KEY).map(j => j.id === id ? { ...j, step: 'scripting', message: 'Drafting conversation' } : j);
			write(JOBS_KEY, list);
		}, 600);
		setTimeout(() => {
			const list = read(JOBS_KEY).map(j => j.id === id ? { ...j, step: 'synthesizing', message: 'Synthesizing voices' } : j);
			write(JOBS_KEY, list);
		}, 1600);
		setTimeout(() => {
			const list = read(JOBS_KEY).map(j => j.id === id ? { ...j, step: 'mixing', message: 'Mixing & mastering' } : j);
			write(JOBS_KEY, list);
		}, 2400);
		setTimeout(() => {
			const list = read(JOBS_KEY).map(j => j.id === id ? { ...j, step: 'finished', message: 'Finished' } : j);
			write(JOBS_KEY, list);
		}, 3400);
		return job;
	},

	async status(id) {
		const job = read(JOBS_KEY).find(j => j.id === id);
		return job || { step: 'error', message: 'Not found' };
	},

	async download(id) {
		const job = read(JOBS_KEY).find(j => j.id === id);
		if (!job) throw new Error('Job not found');
		const blob = await synthAudioBlobFromText(job.scriptDraft);
		const url = URL.createObjectURL(blob);
		const item = { id, title: `Podcast — ${new Date(job.createdAt).toLocaleTimeString()}`, url, createdAt: Date.now() };
		const history = read(HISTORY_KEY);
		write(HISTORY_KEY, [item, ...history]);
		return { url };
	},

	history() { return Promise.resolve(read(HISTORY_KEY)); },
};


