import React, { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useAuth }  from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import useApiData from '../hooks/useApiData'
import { apiRequest } from '../api'
import styles from '../styles/Courses.module.scss'

import Dialog        from '@mui/material/Dialog'
import DialogTitle   from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button        from '@mui/material/Button'
import TextField     from '@mui/material/TextField'
import MenuItem      from '@mui/material/MenuItem'
import Alert         from '@mui/material/Alert'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

// ── Constants ─────────────────────────────────────
const ITEMS_PER_PAGE = 4
const CATEGORIES     = ['All', 'Development', 'Design', 'Data Science', 'Marketing', 'Security']
const DIFFICULTIES   = ['All', 'Beginner', 'Intermediate', 'Advanced']
const SORT_OPTIONS   = ['Default', 'Title A-Z', 'Title Z-A', 'Most Enrolled', 'Highest Rated']
const MODULE_TYPES   = ['Video', 'Assignment', 'Quiz', 'Reading']
const CATEGORY_ICONS = { Development: '💻', Design: '🎨', 'Data Science': '🔬', Marketing: '📣', Security: '🔒' }
const MAX_FILE_SIZE  = 2 * 1024 * 1024
const ALLOWED_IMG    = ['image/jpeg', 'image/png', 'image/webp']

const emptyCourse = {
  title: '', category: 'Development', difficulty: 'Beginner',
  instructorEmail: '', duration: '', description: '',
}

const emptyModule = { title: '', duration: '', type: 'Video' }

function validateCourse(f) {
  const e = {}
  if (!f.title.trim())           e.title = 'Title is required'
  if (!f.instructorEmail.trim()) e.instructorEmail = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.instructorEmail))
    e.instructorEmail = 'Enter a valid email (e.g. name@example.com)'
  if (!f.duration)               e.duration = 'Duration is required'
  else if (isNaN(f.duration) || Number(f.duration) <= 0)
    e.duration = 'Duration must be a positive number'
  if (!f.description.trim())     e.description = 'Description is required'
  return e
}

function validateModule(f) {
  const e = {}
  if (!f.title.trim()) e.title = 'Module title is required'
  if (!f.duration)     e.duration = 'Duration is required'
  else if (isNaN(f.duration) || Number(f.duration) <= 0)
    e.duration = 'Duration must be a positive number'
  return e
}

function validateImage(file) {
  if (!ALLOWED_IMG.includes(file.type)) return 'Only JPG, PNG or WEBP images allowed'
  if (file.size > MAX_FILE_SIZE) return 'Image must be smaller than 2MB'
  return null
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read course thumbnail'))
    reader.readAsDataURL(file)
  })
}

export default function Courses() {
  const { darkMode } = useTheme()
  const { isAdmin, currentUser } = useAuth()
  const canManageCourses = isAdmin || currentUser?.role === 'Teacher'

  const { addNotification } = useNotifications()
  const { data: courses, loading, error, reload: reloadCourses } = useApiData('/courses', [])
  const { data: teachers, error: teachersError } = useApiData('/users?role=Teacher', [])
  const { data: enrollments, error: enrollmentsError, reload: reloadEnrollments } = useApiData('/enrollments', [])
  const [search, setSearch]         = useState('')
  const [category, setCategory]     = useState('All')
  const [difficulty, setDifficulty] = useState('All')
  const [sortBy, setSortBy]         = useState('Default')
  const [page, setPage]             = useState(1)

  const [addOpen, setAddOpen]           = useState(false)
  const [courseForm, setCourseForm]     = useState(emptyCourse)
  const [courseErrors, setCourseErrors] = useState({})
  const [thumbFile, setThumbFile]       = useState(null)
  const [thumbPreview, setThumbPreview] = useState(null)
  const [thumbError, setThumbError]     = useState('')

  const [viewCourse, setViewCourse] = useState(null)
  const [modOpen, setModOpen]       = useState(false)
  const [moduleForm, setModuleForm] = useState(emptyModule)
  const [moduleErrors, setModuleErrors] = useState({})
  const [deleteId, setDeleteId]     = useState(null)
  const [serverError, setServerError] = useState('')

  // ── Filter + Sort + Paginate ──────────────────
  let filtered = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
                        c.instructor.toLowerCase().includes(search.toLowerCase())
    const matchCat    = category   === 'All' || c.category   === category
    const matchDiff   = difficulty === 'All' || c.difficulty === difficulty
    return matchSearch && matchCat && matchDiff
  })

  if (sortBy === 'Title A-Z')     filtered = [...filtered].sort((a,b) => a.title.localeCompare(b.title))
  if (sortBy === 'Title Z-A')     filtered = [...filtered].sort((a,b) => b.title.localeCompare(a.title))
  if (sortBy === 'Most Enrolled') filtered = [...filtered].sort((a,b) => b.enrolled - a.enrolled)
  if (sortBy === 'Highest Rated') filtered = [...filtered].sort((a,b) => b.rating   - a.rating)

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated  = filtered.slice((page-1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  function resetPage(setter) { return val => { setter(val); setPage(1) } }
  function canManageCourse(course) {
    return isAdmin || (
      currentUser?.role === 'Teacher' &&
      course.instructorEmail === currentUser.email
    )
  }

  function isEnrolled(courseId) {
    return enrollments.some(enrollment => Number(enrollment.course_id) === Number(courseId))
  }

  async function handleEnroll(course) {
    try {
      setServerError('')
      await apiRequest('/enrollments', {
        method: 'POST',
        body: JSON.stringify({ student_id: currentUser.id, course_id: course.id }),
      })
      await reloadEnrollments()
      addNotification({
        title: 'Course enrollment complete',
        message: `You are now enrolled in ${course.title}. Its assignments and exams are available.`,
        type: 'course',
        link: '/courses',
      })
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  // ── Thumbnail pick ────────────────────────────
  function handleThumbChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const err = validateImage(file)
    if (err) { setThumbError(err); return }
    setThumbError('')
    setThumbFile(file)
    setThumbPreview(URL.createObjectURL(file))
  }

  // ── Add Course ────────────────────────────────
  async function handleAddCourse() {
    const formToSubmit = isAdmin
      ? courseForm
      : { ...courseForm, instructorEmail: currentUser?.email || '' }
    const errs = validateCourse(formToSubmit)
    if (Object.keys(errs).length > 0) { setCourseErrors(errs); return }
    try {
      setServerError('')
      await apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: courseForm.title.trim(),
          category: courseForm.category,
          difficulty: courseForm.difficulty,
          description: courseForm.description.trim(),
          duration: Number(courseForm.duration),
          instructorEmail: formToSubmit.instructorEmail.trim(),
          thumbnail_url: thumbFile ? await fileToDataUrl(thumbFile) : '',
        }),
      })
      await reloadCourses()
      addNotification({
        title: 'New course added',
        message: `${courseForm.title} is now available in the course catalog.`,
        type: 'course',
        link: '/courses',
      })
      setAddOpen(false)
      setCourseForm(emptyCourse)
      setCourseErrors({})
      setThumbFile(null); setThumbPreview(null); setThumbError('')
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  function handleCourseField(field, val) {
    setCourseForm(prev => ({ ...prev, [field]: val }))
    setCourseErrors(prev => ({ ...prev, [field]: '' }))
  }

  // ── Add Module ────────────────────────────────
  async function handleAddModule() {
    const errs = validateModule(moduleForm)
    if (Object.keys(errs).length > 0) { setModuleErrors(errs); return }
    try {
      setServerError('')
      await apiRequest(`/courses/${viewCourse.id}/modules`, {
        method: 'POST',
        body: JSON.stringify({
          title: moduleForm.title.trim(),
          duration: Number(moduleForm.duration),
          type: moduleForm.type,
        }),
      })
      const updatedCourses = await reloadCourses()
      setViewCourse(updatedCourses.find(course => course.id === viewCourse.id))
      setModOpen(false); setModuleForm(emptyModule); setModuleErrors({})
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  function handleModuleField(field, val) {
    setModuleForm(prev => ({ ...prev, [field]: val }))
    setModuleErrors(prev => ({ ...prev, [field]: '' }))
  }

  // ── Delete ────────────────────────────────────
  async function handleDelete() {
    try {
      setServerError('')
      await apiRequest(`/courses/${deleteId}`, { method: 'DELETE' })
      await reloadCourses()
      setDeleteId(null)
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  function chartData(course) {
    return course.modules.map(m => ({
      name: m.title.length > 12 ? m.title.slice(0,12)+'…' : m.title,
      hours: m.duration,
    }))
  }

  return (
    <div className={styles.page}>

      {/* ── Top bar ── */}
      <div className={styles.topBar}>
        <div className={styles.pageTitle}>📚 Course Catalog</div>
        {canManageCourses && (
          <Button variant="contained" onClick={() => setAddOpen(true)}>
            + Add New Course
          </Button>
        )}
      </div>

      {serverError && <Alert severity="error">{serverError}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      {teachersError && <Alert severity="error">{teachersError}</Alert>}
      {enrollmentsError && <Alert severity="error">{enrollmentsError}</Alert>}
      {loading && <Alert severity="info">Loading courses...</Alert>}

      {/* ── Filters & Sort ── */}
      <div className={styles.filters}>
        <input
          className={[styles.searchInput, darkMode ? styles.dark : ''].join(' ')}
          placeholder="Search by title or instructor..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
        />
        <select className={[styles.filterSelect, darkMode ? styles.dark : ''].join(' ')}
          value={category} onChange={e => resetPage(setCategory)(e.target.value)}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className={[styles.filterSelect, darkMode ? styles.dark : ''].join(' ')}
          value={difficulty} onChange={e => resetPage(setDifficulty)(e.target.value)}>
          {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className={[styles.filterSelect, darkMode ? styles.dark : ''].join(' ')}
          value={sortBy} onChange={e => setSortBy(e.target.value)}>
          {SORT_OPTIONS.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* ── Course Cards ── */}
      {paginated.length === 0 ? (
        <Alert severity="info">No courses match your filters.</Alert>
      ) : (
        <div className={styles.grid}>
          {paginated.map(course => (
            <div key={course.id} className={[styles.card, darkMode ? styles.dark : ''].join(' ')}>
              <div className={styles.thumbnail}>
                {course.thumbnailUrl
                  ? <img src={course.thumbnailUrl} alt="thumb" className={styles.thumbnailImg} />
                  : (CATEGORY_ICONS[course.category] || '📚')
                }
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTitle}>{course.title}</div>
                <div className={styles.cardMeta}>👩‍🏫 {course.instructor} · ⏱ {course.duration}h</div>
                <div className={styles.cardRow}>
                  <span className={`${styles.badge} ${styles[course.difficulty.toLowerCase()]}`}>
                    {course.difficulty}
                  </span>
                  <span className={styles.cardMeta}>⭐ {course.rating || 'N/A'} · 👥 {course.enrolled}</span>
                </div>
                <div className={styles.progressWrap}>
                  <div className={styles.progressLabel}>
                    <span>Progress</span><span>{course.progress}%</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={styles.btnView} onClick={() => setViewCourse(course)}>
                  View
                </button>
                {currentUser?.role === 'Student' && !isEnrolled(course.id) && (
                  <button
                    className={styles.btnView}
                    onClick={() => handleEnroll(course)}
                    type="button"
                  >
                    Enroll
                  </button>
                )}
                {canManageCourse(course) && (
                  <button className={styles.btnDelete} onClick={() => setDeleteId(course.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      <div className={styles.pagination}>
        <button className={[styles.pageBtn, darkMode ? styles.dark : ''].join(' ')}
          onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}>‹</button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button key={i+1}
            className={[styles.pageBtn, page === i+1 ? styles.active : '', darkMode ? styles.dark : ''].join(' ')}
            onClick={() => setPage(i+1)}>{i+1}</button>
        ))}
        <button className={[styles.pageBtn, darkMode ? styles.dark : ''].join(' ')}
          onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}>›</button>
      </div>


      {/* ══ ADD COURSE DIALOG — staff only ══ */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); setCourseErrors({}) }} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Course</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth margin="dense" label="Course Title" required
            value={courseForm.title} onChange={e => handleCourseField('title', e.target.value)}
            error={!!courseErrors.title} helperText={courseErrors.title} />
          {isAdmin ? (
            <TextField fullWidth margin="dense" label="Instructor" required select
              value={courseForm.instructorEmail} onChange={e => handleCourseField('instructorEmail', e.target.value)}
              error={!!courseErrors.instructorEmail} helperText={courseErrors.instructorEmail}>
              {teachers.map(teacher => <MenuItem key={teacher.id} value={teacher.email}>{teacher.name}</MenuItem>)}
            </TextField>
          ) : (
            <TextField fullWidth margin="dense" label="Instructor" value={currentUser?.name || ''} disabled />
          )}
          <TextField fullWidth margin="dense" label="Duration (hours)" required type="number"
            value={courseForm.duration} onChange={e => handleCourseField('duration', e.target.value)}
            error={!!courseErrors.duration} helperText={courseErrors.duration} inputProps={{ min: 1 }} />
          <TextField fullWidth margin="dense" label="Category" select
            value={courseForm.category} onChange={e => handleCourseField('category', e.target.value)}>
            {CATEGORIES.filter(c => c !== 'All').map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField fullWidth margin="dense" label="Difficulty" select
            value={courseForm.difficulty} onChange={e => handleCourseField('difficulty', e.target.value)}>
            {DIFFICULTIES.filter(d => d !== 'All').map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField fullWidth margin="dense" label="Description" required multiline rows={3}
            value={courseForm.description} onChange={e => handleCourseField('description', e.target.value)}
            error={!!courseErrors.description} helperText={courseErrors.description} />

          {/* Thumbnail upload */}
          <p style={{ marginTop: 12, marginBottom: 4, fontSize: '0.85rem', color: '#475569' }}>
            <strong>Course Thumbnail</strong> (JPG, PNG, WEBP — max 2MB)
          </p>
          <label>
            <div className={styles.uploadArea}>
              <div style={{ fontSize: '2rem' }}>🖼️</div>
              <div className={styles.uploadText}>
                {thumbFile ? thumbFile.name : 'Click to upload thumbnail'}
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }} onChange={handleThumbChange} />
            </div>
          </label>
          {thumbError && <Alert severity="error" style={{ marginTop: 8 }}>{thumbError}</Alert>}
          {thumbPreview && !thumbError && (
            <img src={thumbPreview} alt="preview" className={styles.previewImg} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAddOpen(false); setCourseForm(emptyCourse); setCourseErrors({});
            setThumbFile(null); setThumbPreview(null); setThumbError('') }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddCourse}>Add Course</Button>
        </DialogActions>
      </Dialog>


      {/* ══ VIEW COURSE DIALOG ══ */}
      <Dialog open={!!viewCourse} onClose={() => setViewCourse(null)} maxWidth="md" fullWidth>
        {viewCourse && (
          <>
            <DialogTitle>{viewCourse.title}</DialogTitle>
            <DialogContent dividers>
              {viewCourse.thumbnailUrl && (
                <img src={viewCourse.thumbnailUrl} alt="thumb"
                  style={{ width:'100%', height:160, objectFit:'cover', borderRadius:8, marginBottom:12 }} />
              )}
              <p style={{ marginBottom: 12 }}>{viewCourse.description}</p>
              <p><strong>👩‍🏫 Instructor:</strong> {viewCourse.instructor}</p>
              <p><strong>📧 Email:</strong> {viewCourse.instructorEmail}</p>
              <p><strong>⏱ Duration:</strong> {viewCourse.duration} hours</p>
              <p><strong>👥 Enrolled:</strong> {viewCourse.enrolled}</p>
              <p><strong>⭐ Rating:</strong> {viewCourse.rating || 'N/A'}</p>
              <p style={{ marginBottom: 12 }}>
                <strong>📂 Category:</strong> {viewCourse.category} &nbsp;|&nbsp;
                <strong>📊 Difficulty:</strong> {viewCourse.difficulty}
              </p>
              <p><strong>📈 Progress:</strong> {viewCourse.progress}%</p>
              <p style={{ marginBottom: 12 }}>
                <strong>✅ Completion Rate:</strong> {viewCourse.completionRate}%
              </p>

              {/* Modules list */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 8 }}>
                <strong>📋 Modules ({viewCourse.modules.length})</strong>
                {canManageCourse(viewCourse) && (
                  <Button size="small" variant="outlined"
                    onClick={() => { setModOpen(true); setModuleForm(emptyModule) }}>
                    + Add Module
                  </Button>
                )}
              </div>

              {viewCourse.modules.length === 0 && (
                <p style={{ color:'#94a3b8', fontSize:'0.85rem' }}>
                  No modules yet.{canManageCourse(viewCourse) ? ' Click "+ Add Module" to add one.' : ''}
                </p>
              )}

              {viewCourse.modules.map(m => (
                <div key={m.id} className={styles.moduleItem}>
                  <span>{m.title}</span>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span style={{ fontSize:'0.8rem', color:'#94a3b8' }}>⏱ {m.duration}h</span>
                    <span className={`${styles.moduleType} ${styles[m.type.toLowerCase()]}`}>{m.type}</span>
                  </div>
                </div>
              ))}

              {viewCourse.modules.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <strong>Module Duration Chart (hours)</strong>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={chartData(viewCourse)} margin={{ top: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="hours" fill="#1d5fad" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewCourse(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>


      {/* ══ ADD MODULE DIALOG — admin only ══ */}
      <Dialog open={modOpen} onClose={() => { setModOpen(false); setModuleErrors({}) }} maxWidth="xs" fullWidth>
        <DialogTitle>Add New Module</DialogTitle>
        <DialogContent dividers>
          <TextField fullWidth margin="dense" label="Module Title" required
            value={moduleForm.title} onChange={e => handleModuleField('title', e.target.value)}
            error={!!moduleErrors.title} helperText={moduleErrors.title} />
          <TextField fullWidth margin="dense" label="Duration (hours)" required type="number"
            value={moduleForm.duration} onChange={e => handleModuleField('duration', e.target.value)}
            error={!!moduleErrors.duration} helperText={moduleErrors.duration} inputProps={{ min: 1 }} />
          <TextField fullWidth margin="dense" label="Type" select
            value={moduleForm.type} onChange={e => handleModuleField('type', e.target.value)}>
            {MODULE_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setModOpen(false); setModuleForm(emptyModule); setModuleErrors({}) }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddModule}>Add Module</Button>
        </DialogActions>
      </Dialog>


      {/* ══ DELETE DIALOG — admin only ══ */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><p>Are you sure you want to delete this course? This cannot be undone.</p></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>

    </div>
  )
}
