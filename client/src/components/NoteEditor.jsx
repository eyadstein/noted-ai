import { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../utils/api.js';

export default function NoteEditor({ note, onSave, onDelete, onToggleAI, aiOpen, showToast }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const autoSave = useRef();

  useEffect(() => {
    if (!note) return;
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags || []);
    setDirty(false);
  }, [note?.id]);

  const markDirty = useCallback(() => {
    setDirty(true);
    clearTimeout(autoSave.current);
    autoSave.current = setTimeout(() => handleSave(true), 3000);
  }, []);

  const handleSave = async (silent = false) => {
    if (!note || saving) return;
    setSaving(true);
    try {
      const updated = await api.updateNote(note.id, { title, content, tags });
      onSave(updated);
      setDirty(false);
      if (!silent) showToast('Saved', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!note || !confirm('Delete this note?')) return;
    try {
      await api.deleteNote(note.id);
      onDelete(note.id);
      showToast('Note deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().toLowerCase().replace(/^#/, '').replace(/,/g, '');
      if (t && !tags.includes(t)) {
        const next = [...tags, t];
        setTags(next);
        markDirty();
      }
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
      markDirty();
    }
  };

  const removeTag = (t) => {
    setTags(tags.filter(x => x !== t));
    markDirty();
  };

  const formatDate = (d) => {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (!note) {
    return (
      <div className="main">
        <div className="empty-state">
          <div className="empty-display">NOTED</div>
          <p className="empty-sub">Select a note or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="main">
      <div className="editor">
        {/* Topbar */}
        <div className="editor-topbar">
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' }}>
            {formatDate(note.createdAt)}
          </span>
          {dirty && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--accent)', opacity: 0.7 }}>
              ● unsaved
            </span>
          )}
          <div className="editor-topbar-actions">
            <button
              className={`btn-icon ${aiOpen ? 'accent' : ''}`}
              onClick={onToggleAI}
              title="Toggle AI panel"
              style={{ fontSize: 13 }}
            >
              ✦
            </button>
            <button className="btn-icon danger" onClick={handleDelete} title="Delete note">
              ✕
            </button>
            <button
              className="btn-save"
              onClick={() => handleSave(false)}
              disabled={saving || !dirty}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        {/* Title */}
        <textarea
          className="editor-title-input"
          value={title}
          onChange={e => { setTitle(e.target.value); markDirty(); }}
          placeholder="UNTITLED"
          rows={1}
          style={{ height: 'auto', minHeight: 0 }}
          onInput={e => {
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
          }}
        />

        {/* Tags */}
        <div className="editor-tags-bar">
          {tags.map(t => (
            <span key={t} className="editor-tag">
              #{t}
              <button className="editor-tag-remove" onClick={() => removeTag(t)}>×</button>
            </span>
          ))}
          <input
            className="tag-add-input"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={addTag}
            placeholder="+ tag"
          />
        </div>

        {/* Content */}
        <div className="editor-content">
          <textarea
            className="editor-textarea"
            value={content}
            onChange={e => { setContent(e.target.value); markDirty(); }}
            placeholder="Start writing..."
          />
        </div>
      </div>
    </div>
  );
}
