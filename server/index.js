import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { notesRouter } from './routes/notes.js';
import { aiRouter } from './routes/ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    'http://localhost:5173',
    /\.vercel\.app$/  // allows any vercel.app subdomain
  ]
}));

// Routes
app.use('/api/notes', notesRouter);
app.use('/api/ai', aiRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Noted AI server running on http://localhost:${PORT}`);
  console.log(`   Grok API: ${process.env.XAI_API_KEY ? '✓ Connected' : '✗ Missing XAI_API_KEY'}\n`);
});
