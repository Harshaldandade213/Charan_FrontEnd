## Podcast Generator Frontend (Mocked)

Run a stunning, Adobe-like UI to upload docs, search, generate AI podcast scripts, and play/download audio — all fully mocked so you need no backend to test.

### Quick Start

1. Install Node.js >= 16
2. Install deps

```bash
npm install
```

3. Start dev server

```bash
npm run dev
```

4. Open `http://localhost:5173`

### Features

- Drag & drop uploads (bulk + single), validation, progress simulation
- Prompt-based podcast generation with voice selection
- Live status updates across steps (script → synth → mix)
- Script preview and built-in audio player with download
- Search suggestions, history of generated items
- Polished dark UI with responsive layout

### Mocked Services

- `src/services/mock/fileService.js`: Simulates upload/indexing and stores files in localStorage
- `src/services/mock/podcastService.js`: Generates a draft script, simulates progress, and builds a short WAV audio blob
- `src/services/mock/searchService.js`: Returns simple prompt suggestions

Replace mock services with real API calls later.

### Build

```bash
npm run build && npm run preview
```


