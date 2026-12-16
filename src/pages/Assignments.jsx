import React, { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import useApiData from '../hooks/useApiData'
import { apiRequest } from '../api'
import styles from '../styles/Assignments.module.scss'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import MenuItem from '@mui/material/MenuItem'

const ALLOWED_EXT = ['.pdf', '.zip', '.docx', '.png', '.jpg', '.jpeg', '.mp4', '.ipynb']
const MAX_SIZE_MB = 2
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

function validateFile(file) {
  if (!file) return 'Please select a file'
  const ext = '.' + file.name.split('.').pop().toLowerCase()
  if (!ALLOWED_EXT.includes(ext)) {
    return `File type not allowed. Allowed: ${ALLOWED_EXT.join(', ')}`
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `File too large. Max size is ${MAX_SIZE_MB}MB`
  }
  return null
}

const emptyForm = {
  title: '',
  courseId: '',
  dueDate: '',
  maxGrade: '',
  description: '',
}

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function validateForm(form) {
  const errors = {}
  const today = getTodayDate()
  if (!form.title.trim()) errors.title = 'Title is required'
  if (!form.courseId) errors.courseId = 'Select a course'
  if (!form.dueDate) errors.dueDate = 'Due date is required'
  else if (form.dueDate < today) errors.dueDate = 'Due date cannot be in the past'
  if (!form.maxGrade) errors.maxGrade = 'Max grade is required'
  else if (isNaN(form.maxGrade) || Number(form.maxGrade) <= 0) {
    errors.maxGrade = 'Must be a positive number'
  }
  if (!form.description.trim()) errors.description = 'Description is required'
  return errors
}

export default function Assignments() {
  const { darkMode } = useTheme()
  const { isAdmin, currentUser } = useAuth()
  const canManageAssignments = isAdmin || currentUser?.role === 'Teacher'
  const { addNotification } = useNotifications()

  const { data: assignments, loading, error, reload: reloadAssignments } = useApiData('/assignments', [])
  const { data: courses, error: coursesError } = useApiData('/courses', [])
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})

  const [submitOpen, setSubmitOpen] = useState(false)
  const [submitAssign, setSubmitAssign] = useState(null)
  const [uploadFile, setUploadFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [submitDone, setSubmitDone] = useState(false)

  const [gradeInputs, setGradeInputs] = useState({})
  const [serverError, setServerError] = useState('')

  function handleField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  async function handleAddSubmit() {
    const errors = validateForm(form)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      setServerError('')
      await apiRequest('/assignments', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title.trim(),
          course_id: Number(form.courseId),
          due_date: form.dueDate,
          max_grade: Number(form.maxGrade),
          description: form.description.trim(),
        }),
      })
      await reloadAssignments()
      const courseName = courses.find(course => Number(course.id) === Number(form.courseId))?.title || 'the selected course'
      addNotification({
        title: 'New assessment added',
        message: `${form.title} is now available in ${courseName}.`,
        type: 'assignment',
        link: '/assignments',
      })
      setAddOpen(false)
      setForm(emptyForm)
      setFormErrors({})
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  function handleFileChange(e) {
    const file = e.target.files[0]
    setFileError('')
    setPreviewUrl(null)
    setUploadFile(null)

    const error = validateFile(file)
    if (error) {
      setFileError(error)
      return
    }

    setUploadFile(file)
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  async function handleSubmit() {
    if (!uploadFile) {
      setFileError('Please choose a file first')
      return
    }

    const error = validateFile(uploadFile)
    if (error) {
      setFileError(error)
      return
    }

    try {
      setServerError('')
      const fileDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('Could not read the selected file.'))
        reader.readAsDataURL(uploadFile)
      })
      const fileData = String(fileDataUrl).split(',')[1] || ''
      await apiRequest('/submissions', {
        method: 'POST',
        body: JSON.stringify({
          assignment_id: Number(submitAssign.id),
          file_url: uploadFile.name,
          file_data: fileData,
          content: '',
        }),
      })
      await reloadAssignments()
      if (currentUser?.email) {
        addNotification({
          title: 'Assignment submitted',
          message: `Your submission for ${submitAssign.title} was received successfully.`,
          type: 'submission',
          recipients: [currentUser.email.toLowerCase()],
          link: '/assignments',
        })
      }
      setSubmitDone(true)
      setTimeout(() => {
        setSubmitOpen(false)
        setSubmitDone(false)
        setUploadFile(null)
        setPreviewUrl(null)
        setFileError('')
      }, 1500)
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  async function handleGrade(assignId, studentId) {
    const key = `${assignId}-${studentId}`
    const grade = Number(gradeInputs[key])
    const assignment = assignments.find(item => item.id === assignId)

    if (isNaN(grade) || grade < 0 || grade > (assignment?.maxGrade || 100)) {
      alert(`Grade must be between 0 and ${assignment?.maxGrade || 100}`)
      return
    }

    const submission = assignment?.submissions.find(item => Number(item.studentId) === Number(studentId))
    if (!submission) {
      setServerError('Submission not found. Refresh the page and try again.')
      return
    }
    try {
      setServerError('')
      await apiRequest(`/submissions/${submission.id}`, {
        method: 'PUT',
        body: JSON.stringify({ grade, feedback: '' }),
      })
      await reloadAssignments()
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.pageTitle}>Assignments</div>
        {canManageAssignments && (
          <Button variant="contained" onClick={() => setAddOpen(true)}>
            + Add Assignment
          </Button>
        )}
      </div>

      {serverError && <Alert severity="error">{serverError}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      {coursesError && <Alert severity="error">{coursesError}</Alert>}
      {loading && <Alert severity="info">Loading assignments...</Alert>}
      <div className={styles.grid}>
        {assignments.map(assignment => (
          <div
            key={assignment.id}
            className={[styles.card, darkMode ? styles.dark : ''].join(' ')}
          >
            <div className={styles.cardTitle}>{assignment.title}</div>
            <div className={styles.cardMeta}>
              {assignment.courseName} · {assignment.instructor}
            </div>
            <div className={styles.cardMeta}>
              Due: {assignment.dueDate} · Max: {assignment.maxGrade} pts
            </div>
            <div className={styles.cardDesc}>{assignment.description}</div>

            <div className={styles.subTitle}>Submissions ({assignment.submissions.length})</div>
            {assignment.submissions.map(submission => (
              <div key={submission.id} className={styles.subItem}>
                <span>{submission.studentName}</span>
                <div className={styles.subActions}>
                  {submission.status === 'Graded' ? (
                    <span className={`${styles.badge} ${styles.graded}`}>
                      {submission.grade} pts
                    </span>
                  ) : (
                    <>
                      {canManageAssignments && (
                        <>
                          <input
                            className={[styles.gradeInput, darkMode ? styles.dark : ''].join(' ')}
                            type="number"
                            placeholder="Grade"
                            min={0}
                            max={assignment.maxGrade}
                            value={gradeInputs[`${assignment.id}-${submission.studentId}`] || ''}
                            onChange={e =>
                              setGradeInputs(prev => ({
                                ...prev,
                                [`${assignment.id}-${submission.studentId}`]: e.target.value,
                              }))
                            }
                          />
                          <button
                            className={styles.gradeBtn}
                            onClick={() => handleGrade(assignment.id, submission.studentId)}
                          >
                            Save
                          </button>
                        </>
                      )}
                    </>
                  )}
                  <span className={`${styles.badge} ${styles[submission.status.toLowerCase()]}`}>
                    {submission.status}
                  </span>
                </div>
              </div>
            ))}

            {currentUser?.role === 'Student' && <button
              className={styles.submitBtn}
              onClick={() => {
                setSubmitAssign(assignment)
                setSubmitOpen(true)
                setUploadFile(null)
                setFileError('')
                setPreviewUrl(null)
              }}
            >
              Submit My Solution
            </button>}
          </div>
        ))}
      </div>

      <Dialog
        open={addOpen}
        onClose={() => {
          setAddOpen(false)
          setFormErrors({})
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Assignment</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            margin="dense"
            label="Assignment Title"
            required
            value={form.title}
            onChange={e => handleField('title', e.target.value)}
            error={!!formErrors.title}
            helperText={formErrors.title}
          />
          <TextField fullWidth margin="dense" label="Course Name" required select
            value={form.courseId} onChange={e => handleField('courseId', e.target.value)}
            error={!!formErrors.courseId} helperText={formErrors.courseId}>
            {courses.map(course => <MenuItem key={course.id} value={course.id}>{course.title}</MenuItem>)}
          </TextField>
          <TextField
            fullWidth
            margin="dense"
            label="Due Date"
            required
            type="date"
            value={form.dueDate}
            onChange={e => handleField('dueDate', e.target.value)}
            error={!!formErrors.dueDate}
            helperText={formErrors.dueDate}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: getTodayDate() }}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Max Grade (points)"
            required
            type="number"
            value={form.maxGrade}
            onChange={e => handleField('maxGrade', e.target.value)}
            error={!!formErrors.maxGrade}
            helperText={formErrors.maxGrade}
            inputProps={{ min: 1 }}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Description"
            required
            multiline
            rows={3}
            value={form.description}
            onChange={e => handleField('description', e.target.value)}
            error={!!formErrors.description}
            helperText={formErrors.description}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setAddOpen(false)
              setForm(emptyForm)
              setFormErrors({})
            }}
          >
            Cancel
          </Button>
          <Button variant="contained" onClick={handleAddSubmit}>
            Add Assignment
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={submitOpen} onClose={() => setSubmitOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Solution - {submitAssign?.title}</DialogTitle>
        <DialogContent dividers>
          <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 8 }}>
            Allowed: {ALLOWED_EXT.join(', ')} · Max size: {MAX_SIZE_MB}MB
          </p>
          <label>
            <div className={[styles.uploadArea, darkMode ? styles.dark : ''].join(' ')}>
              <div className={styles.uploadIcon}>📂</div>
              <div className={styles.uploadText}>
                {uploadFile ? uploadFile.name : 'Click here to choose your file'}
              </div>
              <input
                type="file"
                accept={ALLOWED_EXT.join(',')}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </div>
          </label>
          {fileError && <div className={styles.errorText}>Warning: {fileError}</div>}
          {uploadFile && !fileError && (
            <div className={[styles.fileInfo, darkMode ? styles.dark : ''].join(' ')}>
              <span>File: {uploadFile.name}</span>
              <span>{(uploadFile.size / 1024).toFixed(1)} KB</span>
            </div>
          )}
          {previewUrl && <img src={previewUrl} alt="preview" className={styles.previewImg} />}
          {submitDone && (
            <Alert severity="success" style={{ marginTop: 12 }}>
              Submitted successfully.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubmitOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={submitDone}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
