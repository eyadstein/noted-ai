import { useState, useEffect, useRef } from 'react';
import { api } from './utils/api.js';
import { useToast } from './hooks/useToast.js';
import NoteEditor from './components/NoteEditor.jsx';
import AIPanel from './components/AIPanel.jsx';

const MARQUEE_ITEMS = [
  'AI SUMMARIZATION', '✦', 'GROK POWERED', '✦',
  'FLASHCARDS', '✦', 'QUIZ MODE', '✦', 'AUTO TAGS', '✦',
  'EXPAND NOTES', '✦', 'INSTANT SEARCH', '✦'
];

function formatRelative(iso) {
  const diff = Date.now() - new Date(iso);
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d}d ago`;
}

function getPreview(content) {
  return content.replace(/[#*_`]/g, '').trim().slice(0, 80);
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast, showToast } = useToast();
  const cursorRef = useRef();
  const searchTimer = useRef();

  // Cursor glow
  useEffect(() => {
    const move = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px';
        cursorRef.current.style.top = e.clientY + 'px';
      }
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  // Load notes
  useEffect(() => {
    loadNotes();
  }, []);

  // Search debounce
  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => loadNotes(search), 300);
  }, [search]);

  async function loadNotes(q = '') {
    try {
      const data = await api.getNotes(q);
      setNotes(data.notes);
      if (!activeId && data.notes.length > 0) setActiveId(data.notes[0].id);
    } catch (err) {
      showToast('Failed to load notes', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function createNote() {
    try {
      const note = await api.createNote({ title: 'Untitled', content: '', tags: [] });
      setNotes(prev => [note, ...prev]);
      setActiveId(note.id);
      setAiOpen(false);
      showToast('New note created');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleSave(updated) {
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
  }

  function handleDelete(id) {
    const remaining = notes.filter(n => n.id !== id);
    setNotes(remaining);
    setActiveId(remaining.length > 0 ? remaining[0].id : null);
  }

  const activeNote = notes.find(n => n.id === activeId) || null;

  // Get all unique tags
  const allTags = [...new Set(notes.flatMap(n => n.tags))];

  // Filter by tag
  const visibleNotes = activeTag
    ? notes.filter(n => n.tags.includes(activeTag))
    : notes;

  return (
    <div className="app">
      {/* Cursor glow */}
      <div className="cursor-glow" ref={cursorRef} />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-text">NOTED</span>
          <span className="logo-ai">AI</span>
        </div>

        <div className="sidebar-search">
          <div className="search-input-wrap">
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sidebar-actions">
          <button className="btn-new-note" onClick={createNote}>
            <span>+</span> New Note
          </button>
        </div>

        {allTags.length > 0 && (
          <div className="sidebar-tags">
            <div className="sidebar-section-label">Tags</div>
            <div className="tag-list">
              {activeTag && (
                <button
                  className="tag-chip active"
                  onClick={() => setActiveTag(null)}
                >
                  ✕ clear
                </button>
              )}
              {allTags.map(t => (
                <button
                  key={t}
                  className={`tag-chip ${activeTag === t ? 'active' : ''}`}
                  onClick={() => setActiveTag(activeTag === t ? null : t)}
                >
                  #{t}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="notes-list">
          {loading && (
            <div style={{ padding: '20px 16px', color: 'var(--text3)', fontSize: 12 }}>
              Loading...
            </div>
          )}

          {!loading && visibleNotes.length === 0 && (
            <div style={{ padding: '20px 16px', color: 'var(--text3)', fontSize: 12 }}>
              {search ? 'No notes found' : 'No notes yet'}
            </div>
          )}

          {visibleNotes.map((note, i) => (
            <div
              key={note.id}
              className={`note-card ${note.id === activeId ? 'active' : ''}`}
              style={{ animationDelay: `${i * 30}ms` }}
              onClick={() => setActiveId(note.id)}
            >
              <div className="note-card-title">
                {note.pinned && <span className="pin-icon">◆</span>}
                {note.title || 'Untitled'}
              </div>
              <div className="note-card-preview">{getPreview(note.content) || '—'}</div>
              <div className="note-card-meta">
                <span className="note-card-date">{formatRelative(note.updatedAt)}</span>
                <div className="note-card-tags">
                  {note.tags.slice(0, 2).map(t => (
                    <span key={t} className="note-card-tag">#{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Marquee */}
        <div className="marquee-wrap">
          <div className="marquee-inner">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              item === '✦'
                ? <span key={i} className="marquee-dot" />
                : <span key={i} className="marquee-item">{item}</span>
            ))}
          </div>
        </div>
      </aside>

      {/* Editor */}
      <NoteEditor
        note={activeNote}
        onSave={handleSave}
        onDelete={handleDelete}
        onToggleAI={() => setAiOpen(o => !o)}
        aiOpen={aiOpen}
        showToast={showToast}
      />

      {/* AI Panel */}
      {aiOpen && (
        <AIPanel
          note={activeNote}
          onClose={() => setAiOpen(false)}
          showToast={showToast}
        />
      )}

      {/* Toast */}
      <div className={`toast ${toast.show ? 'show' : ''} ${toast.type}`}>
        {toast.msg}
      </div>
    </div>
  );
}
