import { Router } from 'express';
import { updateNote, getNoteById } from '../models/notesStore.js';

export const aiRouter = Router();

const XAI_BASE = 'https://api.groq.com/openai/v1';

async function callGrok(messages, systemPrompt) {
  const res = await fetch(`${XAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.XAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 1024,
      temperature: 0.7
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Grok API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// POST /api/ai/summarize/:id
aiRouter.post('/summarize/:id', async (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const summary = await callGrok(
      [{ role: 'user', content: `Please summarize this note:\n\nTitle: ${note.title}\n\n${note.content}` }],
      'You are a concise AI assistant. Summarize the given note in 2-3 sentences, capturing the key ideas. Be direct and informative. Return only the summary text, no preamble.'
    );

    const updated = updateNote(note.id, { summary });
    res.json({ summary, note: updated });
  } catch (err) {
    console.error('Summarize error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/flashcards/:id
aiRouter.post('/flashcards/:id', async (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const raw = await callGrok(
      [{ role: 'user', content: `Generate flashcards from this note:\n\nTitle: ${note.title}\n\n${note.content}` }],
      'You are a study assistant. Generate 3-5 flashcards from the given note. Return ONLY a valid JSON array like: [{"q":"question","a":"answer"}]. No markdown, no explanation, just the JSON array.'
    );

    let flashcards;
    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      flashcards = JSON.parse(cleaned);
    } catch {
      flashcards = [{ q: 'Parse error', a: raw }];
    }

    res.json({ flashcards });
  } catch (err) {
    console.error('Flashcards error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/quiz/:id
aiRouter.post('/quiz/:id', async (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const raw = await callGrok(
      [{ role: 'user', content: `Create a quiz question from this note:\n\nTitle: ${note.title}\n\n${note.content}` }],
      'You are a quiz generator. Create ONE multiple-choice question based on the note. Return ONLY valid JSON: {"question":"...","options":["A","B","C","D"],"answer":"A","explanation":"..."}. No markdown, no extra text.'
    );

    let quiz;
    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      quiz = JSON.parse(cleaned);
    } catch {
      quiz = { question: raw, options: [], answer: '', explanation: '' };
    }

    res.json({ quiz });
  } catch (err) {
    console.error('Quiz error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/expand/:id
aiRouter.post('/expand/:id', async (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const expanded = await callGrok(
      [{ role: 'user', content: `Expand and enrich this note with more detail:\n\nTitle: ${note.title}\n\n${note.content}` }],
      'You are a knowledgeable assistant. Expand the given note by adding more context, examples, and relevant details. Keep the same structure and tone. Return only the expanded note content, no preamble.'
    );

    res.json({ expanded });
  } catch (err) {
    console.error('Expand error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/tags/:id — auto-suggest tags
aiRouter.post('/tags/:id', async (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const raw = await callGrok(
      [{ role: 'user', content: `Suggest tags for this note:\n\nTitle: ${note.title}\n\n${note.content}` }],
      'You are a tagging assistant. Suggest 3-5 relevant lowercase tags for this note. Return ONLY a JSON array of strings like: ["tag1","tag2","tag3"]. No markdown, no explanation.'
    );

    let tags;
    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      tags = JSON.parse(cleaned);
    } catch {
      tags = [];
    }

    res.json({ tags });
  } catch (err) {
    console.error('Tags error:', err);
    res.status(500).json({ error: err.message });
  }
});
