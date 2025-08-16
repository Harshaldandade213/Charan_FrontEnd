export const mockSearchApi = {
	async search(q) {
		const corpus = [
			'Summarize the key points and provide examples.',
			'Explain the topic as a conversation between two hosts.',
			'Highlight trade-offs and practical tips.',
			'Contrast approaches and suggest best practices.',
			'Provide a real-world analogy to simplify the concept.',
			'Create a 5-minute overview for beginners.',
		];
		const suggestions = corpus.filter(s => s.toLowerCase().includes(q.toLowerCase().slice(0, 5))).slice(0, 4);
		return { suggestions };
	},
};


