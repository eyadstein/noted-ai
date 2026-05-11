import { useState } from 'react';
import { api } from '../utils/api.js';

export default function AIPanel({ note, onClose, showToast }) {
  const [loading, setLoading] = useState(null);
  const [results, setResults] = useState([]);
  const [quizAnswered, setQuizAnswered] = useState(null);

  const run = async (action, label) => {
    if (!note) return;
    setLoading(action);
    try {
      let result;
      switch (action) {
        case 'summarize': {
          const data = await api.summarize(note.id);
          result = { type: 'summary', label: '✦ AI Summary', content: data.summary };
          break;
        }
        case 'flashcards': {
          const data = await api.flashcards(note.id);
          result = { type: 'flashcards', label: '✦ Flashcards', cards: data.flashcards };
          break;
        }
        case 'quiz': {
          const data = await api.quiz(note.id);
          result = { type: 'quiz', label: '✦ Quiz Me', quiz: data.quiz };
          setQuizAnswered(null);
          break;
        }
        case 'expand': {
          const data = await api.expand(note.id);
          result = { type: 'expand', label: '✦ Expanded', content: data.expanded };
          break;
        }
        case 'tags': {
          const data = await api.suggestTags(note.id);
          result = { type: 'tags', label: '✦ Suggested Tags', tags: data.tags };
          break;
        }
      }
      setResults(prev => [result, ...prev].slice(0, 6));
      showToast(`${label} ready`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(null);
    }
  };

  const actions = [
    { id: 'summarize', emoji: '◎', label: 'Summarize' },
    { id: 'flashcards', emoji: '⊞', label: 'Flashcards' },
    { id: 'quiz', emoji: '?', label: 'Quiz Me' },
    { id: 'expand', emoji: '↗', label: 'Expand' },
    { id: 'tags', emoji: '#', label: 'Auto Tags' },
  ];

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <div className="ai-panel-title">
          GROK <span className="ai-badge">AI</span>
        </div>
        <button className="btn-icon" onClick={onClose} style={{ width: 24, height: 24, fontSize: 12 }}>✕</button>
      </div>

      <div className="ai-actions">
        {actions.map(a => (
          <button
            key={a.id}
            className="ai-action-btn"
            disabled={!note || loading !== null}
            onClick={() => run(a.id, a.label)}
          >
            <span className="btn-emoji" style={{ fontFamily: 'monospace' }}>{a.emoji}</span>
            {a.label}
          </button>
        ))}
      </div>

      <div className="ai-output">
        {loading && (
          <div className="ai-loading">
            <div className="spinner" />
            Running {loading}...
          </div>
        )}

        {results.length === 0 && !loading && (
          <div style={{ padding: '20px 0', color: 'var(--text3)', fontSize: 12, lineHeight: 1.7 }}>
            Select a note and pick an AI action above.<br />
            Powered by Grok via xAI API.
          </div>
        )}

        {results.map((r, i) => (
          <div key={i} className="ai-result-block">
            <div className="ai-result-label">{r.label}</div>

            {r.type === 'summary' && (
              <p className="ai-result-text">{r.content}</p>
            )}

            {r.type === 'expand' && (
              <p className="ai-result-text" style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{r.content}</p>
            )}

            {r.type === 'flashcards' && (
              <div>
                {(r.cards || []).map((c, ci) => (
                  <div key={ci} className="flashcard">
                    <div className="flashcard-q">Q: {c.q}</div>
                    <div className="flashcard-a">A: {c.a}</div>
                  </div>
                ))}
              </div>
            )}

            {r.type === 'quiz' && r.quiz && (
              <div className="quiz-block">
                <div className="quiz-question">{r.quiz.question}</div>
                <div className="quiz-options">
                  {(r.quiz.options || []).map((opt, oi) => {
                    let cls = 'quiz-option';
                    if (quizAnswered !== null) {
                      if (opt.startsWith(r.quiz.answer)) cls += ' correct';
                      else if (opt === quizAnswered && opt !== r.quiz.answer) cls += ' wrong';
                    }
                    return (
                      <button
                        key={oi}
                        className={cls}
                        onClick={() => setQuizAnswered(opt)}
                        disabled={quizAnswered !== null}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizAnswered && r.quiz.explanation && (
                  <div className="quiz-explanation">{r.quiz.explanation}</div>
                )}
              </div>
            )}

            {r.type === 'tags' && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {(r.tags || []).map((t, ti) => (
                  <span key={ti} className="tag-chip" style={{ fontSize: 11 }}>#{t}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
