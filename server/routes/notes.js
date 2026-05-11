import { Router } from 'express';
import {
  getAllNotes, getNoteById, createNote,
  updateNote, deleteNote, searchNotes
} from '../models/notesStore.js';

export const notesRouter = Router();

// GET all notes
notesRouter.get('/', (req, res) => {
  const { q } = req.query;
  const notes = q ? searchNotes(q) : getAllNotes();
  res.json({ notes, count: notes.length });
});

// GET single note
notesRouter.get('/:id', (req, res) => {
  const note = getNoteById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// POST create note
notesRouter.post('/', (req, res) => {
  const note = createNote(req.body);
  res.status(201).json(note);
});

// PUT update note
notesRouter.put('/:id', (req, res) => {
  const note = updateNote(req.params.id, req.body);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// DELETE note
notesRouter.delete('/:id', (req, res) => {
  const deleted = deleteNote(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Note not found' });
  res.json({ success: true });
});
