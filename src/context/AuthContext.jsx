import React, { createContext, useContext, useEffect, useState } from 'react'
import { isValidPersonName } from '../utils/validation'
import { apiRequest } from '../api'

const CURRENT_USER_STORAGE_KEY = 'learnhub_current_user'
const TOKEN_KEY = 'learnhub_token'
const VIEW_MODE_STORAGE_KEY = 'learnhub_view_mode'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(readJson(CURRENT_USER_STORAGE_KEY, null))
  const [viewMode, setViewMode] = useState(localStorage.getItem(VIEW_MODE_STORAGE_KEY) || 'admin')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false)
      setCurrentUser(null)
      return
    }
    apiRequest('/auth/me')
      .then(result => { if (alive) setCurrentUser(result.user) })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
        if (alive) setCurrentUser(null)
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (currentUser) localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser))
    else localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
  }, [currentUser])

  useEffect(() => { localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode) }, [viewMode])

  async function login(email, password) {
    if (!email?.trim() || !password) return 'Email and password are required'
    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      localStorage.setItem(TOKEN_KEY, result.token)
      setCurrentUser(result.user)
      setViewMode('admin')
      return null
    } catch (error) { return error.message }
  }

  async function signup({ name, email, password }) {
    if (!name?.trim() || !email?.trim() || !password) return 'All fields are required'
    if (!isValidPersonName(name.trim())) return 'Full name must contain letters only'
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password, role: 'Student' }),
      })
      return null
    } catch (error) { return error.message }
  }

  async function resetPassword() {
    return 'Password reset by email is not configured yet. Ask the administrator to reset your password.'
  }

  async function updateProfile({ name, photo }) {
    if (!currentUser) return 'You must be logged in to update your profile'
    if (!name?.trim() || !isValidPersonName(name.trim())) return 'Enter a valid full name'
    try {
      const result = await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: name.trim(), photo: photo || '' }),
      })
      setCurrentUser(result.user)
      return null
    } catch (error) { return error.message }
  }

  function logout() {
    apiRequest('/auth/logout', { method: 'POST', body: '{}' }).catch(error => {
      console.error('Could not revoke the LearnHub session:', error)
    })
    localStorage.removeItem(TOKEN_KEY)
    setCurrentUser(null)
    setViewMode('admin')
  }

  function switchView(mode) { setViewMode(mode) }

  const isAdmin = currentUser?.role === 'Admin' && viewMode === 'admin'
  const isTeacher = currentUser?.role === 'Teacher'

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        viewMode,
        isAdmin,
        isTeacher,
        loading,
        login,
        signup,
        resetPassword,
        updateProfile,
        logout,
        switchView,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
