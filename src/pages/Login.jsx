import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import styles from '../styles/Auth.module.scss'

export default function Login() {
  const { login } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }

    if (!password) {
      setError('Please enter your password')
      return
    }

    setSubmitting(true)
    try {
      const result = await login(email, password)
      if (result) {
        setError(result)
        return
      }

      setSuccess(true)
      setTimeout(() => navigate('/'), 800)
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
          Welcome Back
        </div>
        <div className={styles.subtitle}>Log in to access your dashboard</div>

        

        {success && (
          <div className={styles.successBox}>
            Login successful! Redirecting...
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
                type="text"
                placeholder="email@gmail.com"
                value={email}
                onChange={e => {
                  setEmail(e.target.value)
                  setError('')
                }}
                autoComplete="email"
              />
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Password</label>
              <div className={styles.passwordWrap}>
                <input
                  className={[styles.input, d ? styles.dark : ''].join(' ')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  autoComplete="current-password"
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
            </div>

            <div className={styles.inlineAction}>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        )}

        <hr className={styles.divider} />
        <div className={styles.switchText}>
          Don&apos;t have an account? <Link to="/signup">Sign up here</Link>
        </div>
      </div>
    </div>
  )
}
