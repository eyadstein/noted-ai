import { v4 as uuidv4 } from 'uuid';

// In-memory store (swap for MongoDB later)
let notes = [
  {
    id: uuidv4(),
    title: 'System Design: Distributed Chat',
    content: `Key concepts to cover for large-scale messaging systems. Focus on trade-offs between consistency and availability using the CAP theorem.

**Core Components:**
- WebSocket servers for real-time bidirectional communication
- Message queues (Kafka) for fan-out and decoupling
- Cassandra / DynamoDB for message storage at scale
- Redis pub/sub for presence and online status tracking
- CDN + S3 for media storage and delivery

**Scaling Challenges:**
- Hot partitions — consistent hashing to distribute load
- Message ordering — Lamport clocks or vector clocks
- Read replicas for high-traffic channels`,
    tags: ['system-design', 'backend', 'interviews'],
    summary: null,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    pinned: true,
    color: '#0a0a0a'
  },
  {
    id: uuidv4(),
    title: 'React Performance Patterns',
    content: `Notes on optimizing React apps for production.

**Key patterns:**
- useMemo and useCallback for expensive computations
- React.memo for preventing unnecessary re-renders
- Code splitting with React.lazy + Suspense
- Virtual scrolling for large lists (react-window)
- Avoiding prop drilling with Context + useReducer`,
    tags: ['react', 'frontend', 'performance'],
    summary: null,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    pinned: false,
    color: '#0a0a0a'
  }
];

export function getAllNotes() {
  return notes.sort((a, b) => {
    if (a.pinned !== b.pinned) return b.pinned - a.pinned;
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
}

export function getNoteById(id) {
  return notes.find(n => n.id === id) || null;
}

export function createNote(data) {
  const note = {
    id: uuidv4(),
    title: data.title || 'Untitled',
    content: data.content || '',
    tags: data.tags || [],
    summary: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: false,
    color: '#0a0a0a'
  };
  notes.unshift(note);
  return note;
}

export function updateNote(id, data) {
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return null;
  notes[idx] = { ...notes[idx], ...data, updatedAt: new Date().toISOString() };
  return notes[idx];
}

export function deleteNote(id) {
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return false;
  notes.splice(idx, 1);
  return true;
}

export function searchNotes(query) {
  const q = query.toLowerCase();
  return notes.filter(n =>
    n.title.toLowerCase().includes(q) ||
    n.content.toLowerCase().includes(q) ||
    n.tags.some(t => t.toLowerCase().includes(q))
  );
}
