# Noted AI

> AI-powered note-taking app with Grok summarization, flashcards, quiz mode, and smart tagging.

[![Live Demo](https://img.shields.io/badge/demo-live-c8f135?style=flat-square&labelColor=0a0a0a)](https://noted-ai-red.vercel.app)
![Stack](https://img.shields.io/badge/stack-React_+_Node.js_+_Groq_AI-00d4ff?style=flat-square&labelColor=0a0a0a)
![Version](https://img.shields.io/badge/version-1.0.0-c8f135?style=flat-square&labelColor=0a0a0a)
![License](https://img.shields.io/badge/license-MIT-gray?style=flat-square&labelColor=0a0a0a)

**🔗 Live:** [noted-ai-red.vercel.app](https://noted-ai-red.vercel.app)
**⚙️ API:** [noted-ai-production.up.railway.app](https://noted-ai-production.up.railway.app)

---

## Features

| Feature | Description |
|---|---|
| **✦ AI Summarize** | Generate a 2-3 sentence summary of any note via Groq |
| **⊞ Flashcards** | Auto-generate Q&A flashcards for studying |
| **? Quiz Mode** | Multiple-choice quiz with answer explanation |
| **↗ Expand** | Let AI enrich your notes with more detail and context |
| **# Auto Tags** | AI-suggested tags based on content |
| **⌕ Instant Search** | Full-text search across titles, content, and tags |
| **↻ Auto-save** | Notes auto-save 3 seconds after you stop typing |
| **🏷 Tag Filtering** | Filter notes by clicking any tag in the sidebar |

---

## Architecture

```
noted-ai/
├── client/                    # React frontend (Vite) → Vercel
│   ├── src/
│   │   ├── App.jsx            # Root — state, layout, note selection
│   │   ├── components/
│   │   │   ├── NoteEditor.jsx # Title, content, tag editor + auto-save
│   │   │   └── AIPanel.jsx    # Groq AI actions + result display
│   │   ├── hooks/
│   │   │   └── useToast.js    # Toast notification hook
│   │   ├── utils/
│   │   │   └── api.js         # REST client — fetch wrapper
│   │   └── styles/
│   │       └── globals.css    # Design system — dark, editorial
│   └── index.html
│
└── server/                    # Node.js + Express backend → Railway
    ├── index.js               # Express setup, CORS, routes
    ├── routes/
    │   ├── notes.js           # CRUD: GET/POST/PUT/DELETE /api/notes
    │   └── ai.js              # AI: summarize, flashcards, quiz, expand, tags
    └── models/
        └── notesStore.js      # In-memory store (swap for MongoDB)
```

---

## Deployment

| Service | Platform | URL |
|---|---|---|
| Frontend | Vercel | [noted-ai-red.vercel.app](https://noted-ai-red.vercel.app) |
| Backend | Railway | [noted-ai-production.up.railway.app](https://noted-ai-production.up.railway.app) |

---

## Quick Start (local)

### 1. Get your free Groq API key
Sign up at [console.groq.com](https://console.groq.com) — no credit card needed.

### 2. Setup server
```bash
cd server
cp .env.example .env
# Add your Groq key: XAI_API_KEY=gsk_...
npm install
npm run dev
```

### 3. Setup client
```bash
cd client
npm install
npm run dev
```

### 4. Open the app
```
http://localhost:5173
```

---

## API Endpoints

### Notes
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/notes` | Get all notes (optional `?q=search`) |
| `GET` | `/api/notes/:id` | Get single note |
| `POST` | `/api/notes` | Create note |
| `PUT` | `/api/notes/:id` | Update note |
| `DELETE` | `/api/notes/:id` | Delete note |

### AI (Groq LLaMA 3.3)
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/ai/summarize/:id` | Generate 2-3 sentence summary |
| `POST` | `/api/ai/flashcards/:id` | Generate Q&A flashcard set |
| `POST` | `/api/ai/quiz/:id` | Generate multiple-choice quiz |
| `POST` | `/api/ai/expand/:id` | Expand note with more detail |
| `POST` | `/api/ai/tags/:id` | Suggest relevant tags |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, vanilla CSS |
| Backend | Node.js, Express (ES Modules) |
| AI | Groq API — LLaMA 3.3 70B |
| Storage | In-memory (ready for MongoDB swap) |
| Fonts | Bebas Neue (display) + DM Sans (body) |
| Hosting | Vercel (frontend) + Railway (backend) |

---

## Upgrading to MongoDB

Replace `server/models/notesStore.js` with a Mongoose model:

```js
import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  title: String,
  content: String,
  tags: [String],
  summary: String,
  pinned: { type: Boolean, default: false },
}, { timestamps: true });

export const Note = mongoose.model('Note', NoteSchema);
```

---

## Portfolio context

This is **Project 2 of 5** in a progressively complex portfolio:

| # | Project | Skills | Status |
|---|---|---|---|
| 1 | Tab Commander Pro | Chrome APIs · JS | ✅ Live |
| **2** | **Noted AI** | React · Node.js · Groq AI | ✅ **Live** |
| 3 | RAG App | Python · LangChain · Vector DB | ⏳ |
| 4 | Job Application Tracker | Service workers · background sync | ⏳ |
| 5 | Productivity OS | Full-stack · Auth · PostgreSQL | ⏳ |

---

## License

MIT © 2025
