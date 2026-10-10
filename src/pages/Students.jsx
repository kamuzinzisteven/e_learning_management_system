import React, { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useAuth }  from '../context/AuthContext'
import { students as initial, courses } from '../data/mockData'
import { isValidPersonName, sanitizePersonNameInput } from '../utils/validation'
import styles from '../styles/Students.module.scss'

import Dialog        from '@mui/material/Dialog'
import DialogTitle   from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button        from '@mui/material/Button'
import TextField     from '@mui/material/TextField'
import MenuItem      from '@mui/material/MenuItem'

const ITEMS_PER_PAGE = 5

function getTodayDate() {
  return new Date().toISOString().slice(0, 10)
}

const emptyForm = { name: '', email: '', status: 'Active', courseId: '', enrollmentDate: getTodayDate() }

function validateForm(f) {
  const e = {}
  if (!f.name.trim())  e.name  = 'Name is required'
  else if (!isValidPersonName(f.name)) e.name = 'Name must contain letters only'
  if (!f.email.trim()) e.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    e.email = 'Enter a valid email address'
  if (!f.courseId) e.courseId = 'Select a course'
  if (!f.enrollmentDate) e.enrollmentDate = 'Enrollment date is required'
  return e
}

function gradeClass(g) {
  if (!g) return ''
  if (g.startsWith('A')) return styles.a
  if (g.startsWith('B')) return styles.b
  if (g.startsWith('C')) return styles.c
  return styles.d
}

export default function Students() {
  const { darkMode } = useTheme()
  const { isAdmin }  = useAuth()

  const [students, setStudents] = useState(initial)
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('All')
  const [sortField, setSortField] = useState('name')
  const [sortDir,   setSortDir]   = useState('asc')
  const [page, setPage]           = useState(1)

  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm]       = useState(emptyForm)
  const [errors, setErrors]   = useState({})

  const [viewStudent, setViewStudent] = useState(null)
  const [deleteId,    setDeleteId]    = useState(null)

  function handleSort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }
  function sortIcon(f) { return sortField === f ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕' }

  let list = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                        s.email.toLowerCase().includes(search.toLowerCase())
    const matchStatus = status === 'All' || s.status === status
    return matchSearch && matchStatus
  })

  list = [...list].sort((a, b) => {
    let A = a[sortField], B = b[sortField]
    if (typeof A === 'string') A = A.toLowerCase()
    if (typeof B === 'string') B = B.toLowerCase()
    if (A < B) return sortDir === 'asc' ? -1 :  1
    if (A > B) return sortDir === 'asc' ?  1 : -1
    return 0
  })

  const totalPages = Math.ceil(list.length / ITEMS_PER_PAGE)
  const paginated  = list.slice((page-1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  function handleAdd() {
    const errs = validateForm(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setStudents(prev => [...prev, {
      id: Date.now(), ...form,
      enrolledCourses: [Number(form.courseId)], progress: 0, grade: 'N/A',
      joinDate: form.enrollmentDate,
    }])
    setAddOpen(false); setForm(emptyForm); setErrors({})
  }

  function handleField(f, v) {
    setForm(prev => ({ ...prev, [f]: v }))
    setErrors(prev => ({ ...prev, [f]: '' }))
  }

  function courseNames(ids) {
    return ids.map(id => courses.find(c => c.id === id)?.title || 'Unknown').join(', ') || 'None'
  }

  return (
    <div className={styles.page}>

      <div className={styles.topBar}>
        <div className={styles.pageTitle}>👨‍🎓 Students</div>
        {isAdmin && (
          <Button variant="contained" onClick={() => setAddOpen(true)}>+ Add Student</Button>
        )}
      </div>


      <div className={styles.filters}>
        <input className={[styles.searchInput, darkMode ? styles.dark : ''].join(' ')}
          placeholder="Search by name or email..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        <select className={[styles.filterSelect, darkMode ? styles.dark : ''].join(' ')}
          value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option>All</option><option>Active</option><option>Inactive</option>
        </select>
      </div>

      <div className={[styles.tableWrap, darkMode ? styles.dark : ''].join(' ')}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>Name{sortIcon('name')}</th>
              <th onClick={() => handleSort('email')}>Email{sortIcon('email')}</th>
              <th onClick={() => handleSort('progress')}>Progress{sortIcon('progress')}</th>
              <th onClick={() => handleSort('grade')}>Grade{sortIcon('grade')}</th>
              <th onClick={() => handleSort('status')}>Status{sortIcon('status')}</th>
              <th onClick={() => handleSort('joinDate')}>Joined{sortIcon('joinDate')}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width:`${s.progress}%` }} />
                  </div>
                  <small>{s.progress}%</small>
                </td>
                <td><span className={`${styles.grade} ${gradeClass(s.grade)}`}>{s.grade}</span></td>
                <td>
                  <span className={`${styles.badge} ${styles[s.status.toLowerCase()]}`}>{s.status}</span>
                </td>
                <td>{s.joinDate}</td>
                <td>
                  <button className={styles.btnView} onClick={() => setViewStudent(s)}>View</button>
                  {/* Delete — admin only */}
                  {isAdmin && (
                    <button className={styles.btnDelete} onClick={() => setDeleteId(s.id)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.pagination}>
          <button className={[styles.pageBtn, darkMode?styles.dark:''].join(' ')}
            onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>‹</button>
          {Array.from({length:totalPages},(_,i) => (
            <button key={i+1}
              className={[styles.pageBtn, page===i+1?styles.active:'', darkMode?styles.dark:''].join(' ')}
              onClick={() => setPage(i+1)}>{i+1}</button>
          ))}
          <button className={[styles.pageBtn, darkMode?styles.dark:''].join(' ')}
            onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}>›</button>
        </div>
      </div>

      {/* Add Student — admin only */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); setErrors({}) }} maxWidth="xs" fullWidth>
        <DialogTitle>Add New Student</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth margin="dense" label="Full Name" required
            value={form.name} onChange={e => handleField('name', sanitizePersonNameInput(e.target.value))}
            error={!!errors.name} helperText={errors.name} />
          <TextField fullWidth margin="dense" label="Email Address" required type="email"
            value={form.email} onChange={e => handleField('email', e.target.value)}
            error={!!errors.email} helperText={errors.email} />
          <TextField fullWidth margin="dense" label="Initial Course" required select
            value={form.courseId} onChange={e => handleField('courseId', e.target.value)}
            error={!!errors.courseId} helperText={errors.courseId || 'Choose the first course for this student'}>
            {courses.map(course => (
              <MenuItem key={course.id} value={course.id}>
                {course.title}
              </MenuItem>
            ))}
          </TextField>
          <TextField fullWidth margin="dense" label="Enrollment Date" required type="date"
            value={form.enrollmentDate} onChange={e => handleField('enrollmentDate', e.target.value)}
            error={!!errors.enrollmentDate} helperText={errors.enrollmentDate}
            InputLabelProps={{ shrink: true }} />
          <TextField fullWidth margin="dense" label="Status" select
            value={form.status} onChange={e => handleField('status', e.target.value)}>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAddOpen(false); setForm(emptyForm); setErrors({}) }}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>Add Student</Button>
        </DialogActions>
      </Dialog>

      {/* View Student */}
      <Dialog open={!!viewStudent} onClose={() => setViewStudent(null)} maxWidth="xs" fullWidth>
        {viewStudent && (
          <>
            <DialogTitle>{viewStudent.name}</DialogTitle>
            <DialogContent dividers>
              <p><strong>📧 Email:</strong>    {viewStudent.email}</p>
              <p><strong>📅 Joined:</strong>   {viewStudent.joinDate}</p>
              <p><strong>📊 Progress:</strong> {viewStudent.progress}%</p>
              <p><strong>🎓 Grade:</strong>    {viewStudent.grade}</p>
              <p><strong>🟢 Status:</strong>   {viewStudent.status}</p>
              <p style={{ marginTop:8 }}>
                <strong>📚 Enrolled Courses:</strong><br />
                {courseNames(viewStudent.enrolledCourses)}
              </p>
            </DialogContent>
            <DialogActions><Button onClick={() => setViewStudent(null)}>Close</Button></DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete — admin only */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><p>Remove this student? This cannot be undone.</p></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button color="error" variant="contained"
            onClick={() => { setStudents(p => p.filter(s => s.id !== deleteId)); setDeleteId(null) }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  )
}
