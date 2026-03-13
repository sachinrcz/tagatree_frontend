import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import AdminPage from './AdminPage'

const SESSION_KEY = 'tt_admin_auth'
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD as string

function AdminGuard() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1')
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)

  if (authed) return <AdminPage />

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (input === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, '1')
      setAuthed(true)
    } else {
      setError(true)
      setInput('')
    }
  }

  return (
    <div style={gateStyles.page}>
      <form onSubmit={handleSubmit} style={gateStyles.card}>
        <h2 style={gateStyles.title}>Admin Access</h2>
        <input
          type="password"
          autoFocus
          placeholder="Password"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(false) }}
          style={{ ...gateStyles.input, ...(error ? gateStyles.inputError : {}) }}
        />
        {error && <p style={gateStyles.error}>Incorrect password</p>}
        <button type="submit" style={gateStyles.btn}>Enter</button>
      </form>
    </div>
  )
}

const gateStyles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#0f172a',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    background: '#1e293b',
    padding: '2rem',
    borderRadius: 10,
    width: 300,
  },
  title: {
    margin: 0,
    color: '#f8fafc',
    fontSize: '1.2rem',
    textAlign: 'center',
  },
  input: {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    padding: '0.5rem 0.75rem',
    color: '#f1f5f9',
    fontSize: '1rem',
    outline: 'none',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  error: {
    margin: 0,
    color: '#f87171',
    fontSize: '0.85rem',
    textAlign: 'center',
  },
  btn: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '0.55rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.95rem',
  },
}

function Home() {
  return null
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tt-admin" element={<AdminGuard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
