import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isValidPersonName, sanitizePersonNameInput } from '../utils/validation'
import styles from '../styles/Auth.module.scss'

const PASSWORD_HELPER =
  'Use 8+ characters with uppercase, lowercase, number, and special character'

function validate(form) {
  const e = {}

  if (!form.name.trim()) e.name = 'Full name is required'
  else if (!isValidPersonName(form.name)) {
    e.name = 'Full name must contain letters only'
  }

  if (!form.email.trim()) e.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    e.email = 'Enter a valid email address'
  }

  if (!form.password) e.password = 'Password is required'
  else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(form.password)) {
    e.password = PASSWORD_HELPER
  }

  if (!form.confirm) e.confirm = 'Please confirm your password'
  else if (form.confirm !== form.password) {
    e.confirm = 'Passwords do not match'
  }

  return e
}

export default function Signup() {
  const { signup } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'Student',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: '' }))
    setSubmitError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    const errs = validate(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      const result = await signup(form)
      if (result) {
        setSubmitError(result)
        return
      }

      setSuccess(true)
      setTimeout(() => navigate('/login'), 1500)
    } finally {
      setSubmitting(false)
    }
  }

  const d = darkMode

  return (
    <div className={[styles.page, d ? styles.dark : ''].join(' ')}>
      <div className={[styles.card, d ? styles.dark : ''].join(' ')}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>🎓</div>
          <div className={styles.brandName}>LearnHub</div>
        </div>

        <div className={[styles.title, d ? styles.dark : ''].join(' ')}>
          Create Your Account
        </div>
        <div className={styles.subtitle}>Create a student account to access your courses</div>

        {success && (
          <div className={styles.successBox}>
            Account created! Redirecting to login...
          </div>
        )}

        {submitError && (
          <div className={styles.errorBox}>
            {submitError}
          </div>
        )}

        {!success && (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.group}>
              <label className={styles.label}>Full Name</label>
              <input
                className={[
                  styles.input,
                  errors.name ? styles.error : '',
                  d ? styles.dark : '',
                ].join(' ')}
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => handleChange('name', sanitizePersonNameInput(e.target.value))}
              />
              {errors.name && <span className={styles.errorMsg}>{errors.name}</span>}
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Email Address</label>
              <input
                className={[
                  styles.input,
                  errors.email ? styles.error : '',
                  d ? styles.dark : '',
                ].join(' ')}
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
              />
              {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Password</label>
              <div className={styles.passwordWrap}>
                <input
                  className={[
                    styles.input,
                    errors.password ? styles.error : '',
                    d ? styles.dark : '',
                  ].join(' ')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={e => handleChange('password', e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(visible => !visible)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && (
                <span className={styles.errorMsg}>{errors.password}</span>
              )}
              {!errors.password && (
                <span className={styles.helperText}>{PASSWORD_HELPER}</span>
              )}
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Confirm Password</label>
              <div className={styles.passwordWrap}>
                <input
                  className={[
                    styles.input,
                    errors.confirm ? styles.error : '',
                    d ? styles.dark : '',
                  ].join(' ')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={form.confirm}
                  onChange={e => handleChange('confirm', e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword(visible => !visible)}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirm && (
                <span className={styles.errorMsg}>{errors.confirm}</span>
              )}
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <hr className={styles.divider} />
        <div className={styles.switchText}>
          Already have an account? <Link to="/login">Log in here</Link>
        </div>
      </div>
    </div>
  )
}
