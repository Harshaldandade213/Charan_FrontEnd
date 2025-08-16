const FILES_KEY = 'mock:files';

function readFiles() {
	try { return JSON.parse(localStorage.getItem(FILES_KEY) || '[]'); } catch { return []; }
}

function writeFiles(list) {
	localStorage.setItem(FILES_KEY, JSON.stringify(list));
}

function inferTypeFromName(name) {
	const lower = (name || '').toLowerCase();
	if (lower.endsWith('.pdf')) return 'application/pdf';
	if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	return 'text/plain';
}

export const mockFileApi = {
	async list() {
		return readFiles();
	},

	async upload(file) {
		const id = crypto.randomUUID();
		const entry = {
			id,
			name: file.name,
			size: file.size,
			type: file.type || inferTypeFromName(file.name),
			status: 'processing',
			createdAt: Date.now(),
		};
		const list = readFiles();
		writeFiles([entry, ...list]);
		// Simulate async processing
		setTimeout(() => {
			const updated = readFiles().map((f) => f.id === id ? { ...f, status: 'ready' } : f);
			writeFiles(updated);
		}, 1200 + Math.random() * 1000);
		return entry;
	},

	async remove(id) {
		const list = readFiles().filter((f) => f.id !== id);
		writeFiles(list);
	},

	async clear() {
		writeFiles([]);
	},
};


