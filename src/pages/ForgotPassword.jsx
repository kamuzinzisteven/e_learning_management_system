import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import styles from '../styles/Auth.module.scss'

const PASSWORD_HELPER =
  'Use 8+ characters with uppercase, lowercase, number, and special character'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const email = form.email.trim().toLowerCase()
    if (!email) {
      setError('Please enter your email address')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address')
      return
    }

    if (!form.password) {
      setError('Please enter a new password')
      return
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(form.password)) {
      setError(PASSWORD_HELPER)
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const result = resetPassword(email, form.password)
    if (result) {
      setError(result)
      return
    }

    setSuccess(true)
    setTimeout(() => navigate('/login'), 1200)
  }

  const d = darkMode

  return (
    <div className={[styles.page, d ? styles.dark : ''].join(' ')}>
      <div className={[styles.card, d ? styles.dark : ''].join(' ')}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>LH</div>
          <div className={styles.brandName}>LearnHub</div>
        </div>

        <div className={[styles.title, d ? styles.dark : ''].join(' ')}>
          Reset Password
        </div>
        <div className={styles.subtitle}>
          Set a new password for your admin or user account
        </div>

        {success && (
          <div className={styles.successBox}>
            Password updated. Redirecting to login...
          </div>
        )}

        {error && (
          <div className={styles.errorBox}>
            {error}
          </div>
        )}

        {!success && (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.group}>
              <label className={styles.label}>Email Address</label>
              <input
                className={[styles.input, d ? styles.dark : ''].join(' ')}
                type="email"
                placeholder="Enter your account email"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className={styles.group}>
              <label className={styles.label}>New Password</label>
              <div className={styles.passwordWrap}>
                <input
                  className={[styles.input, d ? styles.dark : ''].join(' ')}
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
              <span className={styles.helperText}>{PASSWORD_HELPER}</span>
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Confirm New Password</label>
              <div className={styles.passwordWrap}>
                <input
                  className={[styles.input, d ? styles.dark : ''].join(' ')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter your new password"
                  value={form.confirmPassword}
                  onChange={e => handleChange('confirmPassword', e.target.value)}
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
            </div>

            <button type="submit" className={styles.submitBtn}>
              Reset Password
            </button>
          </form>
        )}

        <hr className={styles.divider} />
        <div className={styles.switchText}>
          Remembered your password? <Link to="/login">Log in here</Link>
        </div>
      </div>
    </div>
  )
}
