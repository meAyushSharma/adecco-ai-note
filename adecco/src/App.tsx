import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link, Navigate } from 'react-router-dom';

// Types (unchanged)
interface Note {
  _id: string;
  title: string;
  content: string;
}

const API_BASE = "http://localhost:4000";

// Updated Theme – slightly softer dark mode, better accent
const theme = {
  bg: '#0d0d0d',
  card: '#141414',
  border: '#222',
  textPrimary: '#f0f0f0',
  textSecondary: '#a0a0a0',
  accent: '#ffffff',
  accentHover: '#e0e0e0',
  surface: '#1a1a1a',
  surfaceHover: '#222222',
  error: '#ff6b6b',
};

// Helper (unchanged)
const apiFetch = (endpoint: string, options: any = {}) => {
  const token = localStorage.getItem('token');
  return fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
};

// ──────────────────────────────────────────────

const AuthPage = ({ mode }: { mode: 'signup' | 'login' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = mode === 'signup' ? '/user' : '/login';
    
    const res = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json();

    if (data.success && data.token) {
      localStorage.setItem('token', data.token);
      navigate('/notes');
    } else {
      setError(data.reason || 'Authentication failed');
    }
  };

  return (
    <div style={styles.authWrapper}>
      <div style={styles.authCard}>
        <h1 style={styles.authTitle}>
          {mode === 'signup' ? 'Create Account' : 'Sign In'}
        </h1>
        <p style={styles.authSubtitle}>
          {mode === 'signup' 
            ? 'Start organizing your prompts today' 
            : 'Welcome back to Prompt Bucket'}
        </p>

        {error && <div style={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input
              style={styles.input}
              placeholder="Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}
          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit" style={styles.primaryButton}>
            {mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={styles.authFooter}>
          <span style={{ color: theme.textSecondary }}>
            {mode === 'signup' ? 'Already have an account?' : 'No account yet?'}
          </span>
          <Link 
            to={mode === 'signup' ? '/login' : '/signup'} 
            style={styles.authLink}
          >
            {mode === 'signup' ? 'Sign in' : 'Create one'}
          </Link>
        </div>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────

const NotesDashboard = () => {
  const [notes, setNotes] = useState<(Note & { summary?: string })[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchNotes = async () => {
    const res = await apiFetch('/api/notes');
    const data = await res.json();
    if (data.success) setNotes(data.notes);
    else if (res.status === 401) navigate('/login');
  };

  useEffect(() => { fetchNotes(); }, []);

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) return;
    const res = await apiFetch('/api/create', {
      method: 'POST',
      body: JSON.stringify({ title, content, labels: [] }),
    });
    if (res.ok) {
      setTitle(''); 
      setContent(''); 
      fetchNotes();
    }
  };

  const handleSummarize = async (id: string) => {
    setSummarizingId(id);
    try {
      const res = await apiFetch('/api/summarize', {
        method: 'POST',
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setNotes(prev => prev.map(n => 
          n._id === id ? { ...n, summary: data.summarization } : n
        ));
      }
    } catch (err) {
      console.error("AI Error:", err);
    } finally {
      setSummarizingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div style={styles.dashboard}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Prompt Bucket</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Log out
        </button>
      </header>

      <div style={styles.editorContainer}>
        <input
          style={styles.titleInput}
          placeholder="Note title..."
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          style={styles.contentArea}
          placeholder="Start writing your prompt..."
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <button 
          style={styles.saveButton}
          onClick={handleCreate}
          disabled={!title.trim() || !content.trim()}
        >
          Save Note
        </button>
      </div>

      <div style={styles.notesGrid}>
        {notes.map(note => (
          <div key={note._id} style={styles.noteCard}>
            <h3 style={styles.noteTitle}>{note.title}</h3>
            <div style={styles.noteContent}>
              {note.content}
            </div>

            {note.summary && (
              <div style={styles.summarySection}>
                <div style={styles.summaryHeader}>AI Summary</div>
                <p style={styles.summaryText}>{note.summary}</p>
              </div>
            )}

            <div style={styles.cardFooter}>
              <button
                style={{
                  ...styles.summarizeBtn,
                  opacity: summarizingId === note._id ? 0.5 : 1,
                }}
                onClick={() => handleSummarize(note._id)}
                disabled={summarizingId === note._id}
              >
                {summarizingId === note._id
                  ? 'Summarizing...'
                  : note.summary
                  ? 'Re-summarize'
                  : 'Summarize with AI'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────

export default function App() {
  return (
    <Router>
      <div style={{ backgroundColor: theme.bg, minHeight: '100vh', color: theme.textPrimary }}>
        <Routes>
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/notes" element={<NotesDashboard />} />
          <Route path="*" element={<Navigate to="/signup" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

// ────────────────────────────────────────────── Styles ──────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  // ── Auth ───────────────────────────────────────
  authWrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  authCard: {
    width: '100%',
    maxWidth: '380px',
    padding: '40px 32px',
    background: theme.card,
    borderRadius: '12px',
    border: `1px solid ${theme.border}`,
    boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
  },
  authTitle: {
    fontSize: '28px',
    fontWeight: 700,
    margin: '0 0 8px 0',
  },
  authSubtitle: {
    color: theme.textSecondary,
    fontSize: '15px',
    margin: '0 0 32px 0',
  },
  errorMessage: {
    color: theme.error,
    fontSize: '14px',
    marginBottom: '20px',
    padding: '10px',
    background: 'rgba(255,107,107,0.12)',
    borderRadius: '6px',
  },
  input: {
    display: 'block',
    width: '100%',
    padding: '13px 16px',
    marginBottom: '16px',
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    borderRadius: '8px',
    color: theme.textPrimary,
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  primaryButton: {
    width: '100%',
    padding: '14px',
    background: theme.accent,
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'background 0.2s',
  },
  authFooter: {
    marginTop: '28px',
    textAlign: 'center',
    fontSize: '14px',
  },
  authLink: {
    color: theme.accent,
    textDecoration: 'none',
    fontWeight: 600,
    marginLeft: '6px',
  },

  // ── Dashboard ──────────────────────────────────
  dashboard: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '32px 24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '48px',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 800,
    letterSpacing: '-0.5px',
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: theme.textSecondary,
    fontSize: '14px',
    cursor: 'pointer',
    padding: '8px 12px',
    borderRadius: '6px',
    transition: 'all 0.15s',
  },

  editorContainer: {
    marginBottom: '64px',
    paddingBottom: '32px',
    borderBottom: `1px solid ${theme.border}`,
  },
  titleInput: {
    width: '100%',
    fontSize: '28px',
    fontWeight: 600,
    background: 'none',
    border: 'none',
    color: theme.textPrimary,
    outline: 'none',
    marginBottom: '16px',
    padding: '0',
  },
  contentArea: {
    width: '100%',
    minHeight: '140px',
    background: 'none',
    border: 'none',
    outline: 'none',
    color: theme.textSecondary,
    fontSize: '16px',
    lineHeight: 1.6,
    resize: 'vertical',
    padding: '0',
  },
  saveButton: {
    marginTop: '16px',
    padding: '10px 24px',
    background: theme.surface,
    color: theme.textPrimary,
    border: `1px solid ${theme.border}`,
    borderRadius: '999px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  notesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  noteCard: {
    background: theme.card,
    border: `1px solid ${theme.border}`,
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.18s ease',
  },
  noteTitle: {
    fontSize: '18px',
    fontWeight: 600,
    margin: '0 0 12px 0',
  },
  noteContent: {
    color: theme.textSecondary,
    fontSize: '14.5px',
    lineHeight: 1.55,
    marginBottom: '16px',
    whiteSpace: 'pre-wrap',
    flex: 1,
  },
  summarySection: {
    background: theme.surface,
    borderRadius: '8px',
    padding: '14px',
    margin: '16px 0',
    borderLeft: `3px solid ${theme.accent}`,
  },
  summaryHeader: {
    fontSize: '11px',
    fontWeight: 700,
    color: theme.textSecondary,
    letterSpacing: '0.6px',
    marginBottom: '8px',
    textTransform: 'uppercase',
  },
  summaryText: {
    fontSize: '13.5px',
    lineHeight: 1.5,
    color: '#e0e0e0',
    margin: 0,
  },
  cardFooter: {
    marginTop: 'auto',
    paddingTop: '12px',
    borderTop: `1px solid ${theme.border}`,
  },
  summarizeBtn: {
    background: 'none',
    border: 'none',
    color: theme.accent,
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
  },
};