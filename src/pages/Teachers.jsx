import React, { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useAuth }  from '../context/AuthContext'
import { teachers as initial } from '../data/mockData'
import { isValidPersonName, sanitizePersonNameInput } from '../utils/validation'
import styles from '../styles/Teachers.module.scss'

import Dialog        from '@mui/material/Dialog'
import DialogTitle   from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button        from '@mui/material/Button'
import TextField     from '@mui/material/TextField'
import MenuItem      from '@mui/material/MenuItem'

const emptyForm = { name:'', email:'', subject:'', status:'Active' }

function validateForm(f) {
  const e = {}
  if (!f.name.trim())    e.name    = 'Name is required'
  else if (!isValidPersonName(f.name)) e.name = 'Name must contain letters only'
  if (!f.subject.trim()) e.subject = 'Subject is required'
  if (!f.email.trim())   e.email   = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    e.email = 'Enter a valid email address'
  return e
}

function initials(name) {
  return name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
}

export default function Teachers() {
  const { darkMode } = useTheme()
  const { isAdmin }  = useAuth()

  const [teachers, setTeachers] = useState(initial)
  const [search, setSearch]     = useState('')

  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm]       = useState(emptyForm)
  const [errors, setErrors]   = useState({})

  const [viewTeacher, setViewTeacher] = useState(null)
  const [deleteId,    setDeleteId]    = useState(null)

  function handleField(f, v) {
    setForm(prev => ({ ...prev, [f]: v }))
    setErrors(prev => ({ ...prev, [f]: '' }))
  }

  function handleAdd() {
    const errs = validateForm(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setTeachers(prev => [...prev, {
      id: Date.now(), ...form,
      courses: 0, students: 0, rating: 0,
      joinDate: new Date().toISOString().slice(0,10),
    }])
    setAddOpen(false); setForm(emptyForm); setErrors({})
  }

  const filtered = teachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    t.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={styles.page}>

      <div className={styles.topBar}>
        <div className={styles.pageTitle}>👩‍🏫 Teachers</div>
        {isAdmin && (
          <Button variant="contained" onClick={() => setAddOpen(true)}>+ Add Teacher</Button>
        )}
      </div>

      

      <div className={styles.filters}>
        <input className={[styles.searchInput, darkMode ? styles.dark : ''].join(' ')}
          placeholder="Search by name, subject, or email..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className={styles.grid}>
        {filtered.map(t => (
          <div key={t.id} className={[styles.card, darkMode ? styles.dark : ''].join(' ')}>
            <div className={styles.cardTop}>
              <div className={styles.avatar}>{initials(t.name)}</div>
              <div>
                <div className={styles.name}>{t.name}</div>
                <div className={styles.subject}>{t.subject}</div>
              </div>
            </div>
            <div className={styles.email}>📧 {t.email}</div>
            <div className={styles.statsRow}>
              <div className={styles.statBox}>
                <div className={styles.statNum}>{t.courses}</div>
                <div className={styles.statLabel}>Courses</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statNum}>{t.students}</div>
                <div className={styles.statLabel}>Students</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statNum}>⭐{t.rating}</div>
                <div className={styles.statLabel}>Rating</div>
              </div>
            </div>
            <span className={`${styles.badge} ${styles[t.status.toLowerCase()]}`}>{t.status}</span>
            <div className={styles.cardActions}>
              <button className={styles.btnView}   onClick={() => setViewTeacher(t)}>View</button>
              {isAdmin && (
                <button className={styles.btnDelete} onClick={() => setDeleteId(t.id)}>Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Teacher — admin only */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); setErrors({}) }} maxWidth="xs" fullWidth>
        <DialogTitle>Add New Teacher</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth margin="dense" label="Full Name" required
            value={form.name} onChange={e => handleField('name', sanitizePersonNameInput(e.target.value))}
            error={!!errors.name} helperText={errors.name} />
          <TextField fullWidth margin="dense" label="Email Address" required type="email"
            value={form.email} onChange={e => handleField('email', e.target.value)}
            error={!!errors.email} helperText={errors.email} />
          <TextField fullWidth margin="dense" label="Subject / Expertise" required
            value={form.subject} onChange={e => handleField('subject', e.target.value)}
            error={!!errors.subject} helperText={errors.subject} />
          <TextField fullWidth margin="dense" label="Status" select
            value={form.status} onChange={e => handleField('status', e.target.value)}>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAddOpen(false); setForm(emptyForm); setErrors({}) }}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>Add Teacher</Button>
        </DialogActions>
      </Dialog>

      {/* View Teacher */}
      <Dialog open={!!viewTeacher} onClose={() => setViewTeacher(null)} maxWidth="xs" fullWidth>
        {viewTeacher && (
          <>
            <DialogTitle>{viewTeacher.name}</DialogTitle>
            <DialogContent dividers>
              <p><strong>📧 Email:</strong>    {viewTeacher.email}</p>
              <p><strong>📚 Subject:</strong>  {viewTeacher.subject}</p>
              <p><strong>🗓 Joined:</strong>   {viewTeacher.joinDate}</p>
              <p><strong>📖 Courses:</strong>  {viewTeacher.courses}</p>
              <p><strong>👥 Students:</strong> {viewTeacher.students}</p>
              <p><strong>⭐ Rating:</strong>   {viewTeacher.rating}</p>
              <p><strong>🟢 Status:</strong>   {viewTeacher.status}</p>
            </DialogContent>
            <DialogActions><Button onClick={() => setViewTeacher(null)}>Close</Button></DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete — admin only */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><p>Remove this teacher? This cannot be undone.</p></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button color="error" variant="contained"
            onClick={() => { setTeachers(p => p.filter(t => t.id !== deleteId)); setDeleteId(null) }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  )
}
