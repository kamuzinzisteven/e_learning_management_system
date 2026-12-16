import React, { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { sanitizePersonNameInput } from '../utils/validation'
import styles from '../styles/Profile.module.scss'

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read image file'))
    reader.readAsDataURL(file)
  })
}

export default function Profile() {
  const { currentUser, updateProfile } = useAuth()
  const { darkMode } = useTheme()
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    photo: currentUser?.photo || '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const roleLabel = useMemo(() => {
    if (currentUser?.role === 'Admin') return 'Admin'
    return currentUser?.role || 'User'
  }, [currentUser])

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
    setSuccess('')
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be 2MB or less')
      return
    }

    try {
      setUploading(true)
      const photo = await fileToDataUrl(file)
      handleChange('photo', photo)
    } catch {
      setError('Could not upload that image')
    } finally {
      setUploading(false)
    }
  }

  function handleRemovePhoto() {
    handleChange('photo', '')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    setSaving(true)
    try {
      const result = await updateProfile(form)
      if (result) {
        setError(result)
        return
      }

      setSuccess('Profile updated successfully')
    } finally {
      setSaving(false)
    }
  }

  const d = darkMode

  return (
    <div className={[styles.page, d ? styles.dark : ''].join(' ')}>
      <div className={[styles.card, d ? styles.dark : ''].join(' ')}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>My Profile</h1>
            <p className={styles.subtitle}>Update your account details and upload a profile picture</p>
          </div>
          <span className={styles.rolePill}>{roleLabel}</span>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}
        {success && <div className={styles.successBox}>{success}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.photoSection}>
            <div className={styles.photoFrame}>
              {form.photo ? (
                <img src={form.photo} alt={form.name} className={styles.photo} />
              ) : (
                <span className={styles.photoFallback}>
                  {(form.name || '?')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map(part => part[0])
                    .join('')
                    .toUpperCase()}
                </span>
              )}
            </div>

            <div className={styles.photoActions}>
              <label className={styles.uploadBtn}>
                {uploading ? 'Uploading...' : 'Upload Picture'}
                <input type="file" accept="image/*" onChange={handleFileChange} hidden />
              </label>
              {form.photo && (
                <button type="button" className={styles.secondaryBtn} onClick={handleRemovePhoto}>
                  Remove Picture
                </button>
              )}
              <span className={styles.helperText}>PNG, JPG, or GIF up to 2MB</span>
            </div>
          </div>

          <div className={styles.group}>
            <label className={styles.label}>Full Name</label>
            <input
              className={[styles.input, d ? styles.dark : ''].join(' ')}
              type="text"
              value={form.name}
              onChange={e => handleChange('name', sanitizePersonNameInput(e.target.value))}
              placeholder="Enter your full name"
            />
          </div>

          <div className={styles.group}>
            <label className={styles.label}>Email Address</label>
            <input
              className={[styles.input, d ? styles.dark : ''].join(' ')}
              type="email"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              placeholder="Enter your email"
              readOnly
            />
            <span className={styles.helperText}>Email addresses cannot be changed here</span>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={saving || uploading}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
