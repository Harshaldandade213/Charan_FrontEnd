import { useEffect, useState } from 'react';
import { mockPodcastApi } from '../services/mock/podcastService.js';
import AudioPlayer from '../ui/AudioPlayer.jsx';

export default function History() {
	const [items, setItems] = useState([]);

	useEffect(() => {
		mockPodcastApi.history().then(setItems);
	}, []);

	return (
		<div className="container">
			<h2 className="section-title">History</h2>
			<p className="muted">Recently generated podcasts. Your items are stored locally for demo purposes.</p>
			<div className="spacer" />
			<section className="panel" style={{ padding: 16 }}>
				{items.length === 0 ? (
					<p className="muted">No items yet. Generate a podcast to see it here.</p>
				) : (
					<div style={{ display: 'grid', gap: 16 }}>
						{items.map(item => (
							<div key={item.id} className="panel" style={{ padding: 16 }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
									<div style={{ display: 'grid', gap: 6 }}>
										<strong>{item.title}</strong>
										<span className="muted" style={{ fontSize: 12 }}>{new Date(item.createdAt).toLocaleString()}</span>
									</div>
									<a className="tag" href={item.url} download>Download</a>
								</div>
								<div className="divider" />
								<AudioPlayer src={item.url} title={item.title} />
							</div>
						))}
					</div>
				)}
			</section>
		</div>
	);
}


