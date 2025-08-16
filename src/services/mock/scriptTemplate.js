const voiceName = (id) => ({
	'calm-female': 'Alexis',
	'warm-male': 'Noah',
	'bright-neutral': 'Riley',
}[id] || 'Host');

export function buildScript(query, a, b) {
	const A = voiceName(a);
	const B = voiceName(b);
	return `${A}: Welcome to our AI-powered podcast! Today, we explore: ${query}\n\n` +
		`${B}: Great topic. Let’s break it down with clear, practical insights.\n\n` +
		`${A}: First, a quick overview with plain language, then examples you can use right away.\n\n` +
		`${B}: We’ll keep it conversational and concise—perfect for listening on the go.\n\n` +
		`${A}: By the end, you’ll understand the core ideas and how to apply them.\n\n` +
		`${B}: Let’s get started.`;
}


