import { useEffect, useState } from 'react'

interface Cycle {
  cycle_id: string
  name: string
  cycle_end_date: string
  capacity: number
  paid_count: number
  remaining: number
  active: boolean
  updated_at: string
}

const API = '/api/cycles'

function isCurrentCycle(cycle: Cycle): boolean {
  const today = new Date().toISOString().split('T')[0]
  return cycle.cycle_end_date >= today
}

export default function AdminPage() {
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', cycleEndDate: '', capacity: '', paidCount: '', active: false })
  const [submitting, setSubmitting] = useState(false)

  async function fetchCycles() {
    try {
      const res = await fetch(API)
      if (!res.ok) throw new Error('Failed to fetch cycles')
      const data: Cycle[] = await res.json()
      setCycles(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCycles() }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          cycleEndDate: form.cycleEndDate,
          capacity: Number(form.capacity),
          paidCount: Number(form.paidCount),
          active: form.active,
        }),
      })
      if (!res.ok) throw new Error('Failed to create cycle')
      setForm({ name: '', cycleEndDate: '', capacity: '', paidCount: '', active: false })
      await fetchCycles()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggleActive(id: string, current: boolean) {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !current }),
      })
      if (!res.ok) throw new Error('Failed to update cycle')
      await fetchCycles()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this cycle?')) return
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete cycle')
      await fetchCycles()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const currentCycles = cycles.filter(isCurrentCycle)
  const pastCycles = cycles.filter((c) => !isCurrentCycle(c))

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Admin — Cycle Management</h1>

      {error && (
        <div style={styles.error}>
          {error}
          <button onClick={() => setError(null)} style={styles.dismissBtn}>✕</button>
        </div>
      )}

      {/* Add Cycle Form */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Add Cycle</h2>
        <form onSubmit={handleAdd} style={styles.form}>
          <label style={styles.label}>
            Name
            <input
              type="text"
              required
              placeholder="e.g. Cycle 2026-Q1"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            End Date
            <input
              type="date"
              required
              value={form.cycleEndDate}
              onChange={(e) => setForm((f) => ({ ...f, cycleEndDate: e.target.value }))}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            Capacity
            <input
              type="number"
              required
              min={0}
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
              style={styles.input}
            />
          </label>
          <label style={styles.label}>
            Paid Count
            <input
              type="number"
              required
              min={0}
              value={form.paidCount}
              onChange={(e) => setForm((f) => ({ ...f, paidCount: e.target.value }))}
              style={styles.input}
            />
          </label>
          <label style={{ ...styles.label, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            Active
          </label>
          <button type="submit" disabled={submitting} style={styles.addBtn}>
            {submitting ? 'Adding…' : 'Add Cycle'}
          </button>
        </form>
      </section>

      {/* Current Cycles */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Current Cycles</h2>
        {loading ? (
          <p style={styles.muted}>Loading…</p>
        ) : currentCycles.length === 0 ? (
          <p style={styles.muted}>No active cycles.</p>
        ) : (
          <CycleTable cycles={currentCycles} onDelete={handleDelete} onToggleActive={handleToggleActive} highlight />
        )}
      </section>

      {/* Past Cycles */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Past Cycles</h2>
        {loading ? (
          <p style={styles.muted}>Loading…</p>
        ) : pastCycles.length === 0 ? (
          <p style={styles.muted}>No past cycles.</p>
        ) : (
          <CycleTable cycles={pastCycles} onDelete={handleDelete} onToggleActive={handleToggleActive} />
        )}
      </section>
    </div>
  )
}

function CycleTable({
  cycles,
  onDelete,
  onToggleActive,
  highlight = false,
}: {
  cycles: Cycle[]
  onDelete: (id: string) => void
  onToggleActive: (id: string, current: boolean) => void
  highlight?: boolean
}) {
  return (
    <table style={styles.table}>
      <thead>
        <tr>
          {['Name', 'End Date', 'Capacity', 'Paid', 'Remaining', 'Active', 'Updated', ''].map((h) => (
            <th key={h} style={styles.th}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {cycles.map((c) => (
          <tr key={c.cycle_id} style={highlight ? styles.currentRow : undefined}>
            <td style={styles.td}>{c.name}</td>
            <td style={styles.td}>{c.cycle_end_date}</td>
            <td style={styles.td}>{c.capacity}</td>
            <td style={styles.td}>{c.paid_count}</td>
            <td style={styles.td}>{c.remaining}</td>
            <td style={styles.td}>
              <button
                onClick={() => onToggleActive(c.cycle_id, c.active)}
                style={c.active ? styles.activeBtn : styles.inactiveBtn}
              >
                {c.active ? 'Active' : 'Inactive'}
              </button>
            </td>
            <td style={styles.td}>{new Date(c.updated_at).toLocaleString()}</td>
            <td style={styles.td}>
              <button onClick={() => onDelete(c.cycle_id)} style={styles.deleteBtn}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: 900,
    margin: '0 auto',
    padding: '2rem 1.5rem',
    fontFamily: 'system-ui, sans-serif',
    color: '#e2e8f0',
    background: '#0f172a',
    minHeight: '100vh',
  },
  title: {
    fontSize: '1.8rem',
    marginBottom: '2rem',
    color: '#f8fafc',
    borderBottom: '1px solid #334155',
    paddingBottom: '0.75rem',
  },
  section: {
    marginBottom: '2.5rem',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    alignItems: 'flex-end',
    background: '#1e293b',
    padding: '1.25rem',
    borderRadius: 8,
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: '0.85rem',
    color: '#94a3b8',
  },
  input: {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    padding: '0.45rem 0.7rem',
    color: '#f1f5f9',
    fontSize: '0.95rem',
    outline: 'none',
  },
  addBtn: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '0.5rem 1.2rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.95rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#1e293b',
    borderRadius: 8,
    overflow: 'hidden',
  },
  th: {
    textAlign: 'left',
    padding: '0.7rem 1rem',
    fontSize: '0.8rem',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid #334155',
  },
  td: {
    padding: '0.7rem 1rem',
    fontSize: '0.9rem',
    borderBottom: '1px solid #1e293b',
  },
  currentRow: {
    background: '#172554',
    borderLeft: '3px solid #3b82f6',
  },
  activeBtn: {
    background: '#14532d',
    color: '#86efac',
    border: 'none',
    borderRadius: 4,
    padding: '0.3rem 0.7rem',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  inactiveBtn: {
    background: '#1e293b',
    color: '#64748b',
    border: '1px solid #334155',
    borderRadius: 4,
    padding: '0.3rem 0.7rem',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  deleteBtn: {
    background: '#7f1d1d',
    color: '#fca5a5',
    border: 'none',
    borderRadius: 4,
    padding: '0.3rem 0.7rem',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  error: {
    background: '#7f1d1d',
    color: '#fca5a5',
    padding: '0.75rem 1rem',
    borderRadius: 6,
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dismissBtn: {
    background: 'transparent',
    border: 'none',
    color: '#fca5a5',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  muted: {
    color: '#475569',
    fontSize: '0.9rem',
  },
}
