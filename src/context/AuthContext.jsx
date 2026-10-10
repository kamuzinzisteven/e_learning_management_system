import React, { createContext, useContext, useEffect, useState } from 'react'
import { isValidPersonName } from '../utils/validation'

const ADMIN_EMAIL = 'adminlearnhub@gmail.com'
const DEFAULT_ADMIN_PASSWORD = 'Admin@123'
const USERS_STORAGE_KEY = 'learnhub_users'
const ADMIN_PASSWORD_STORAGE_KEY = 'learnhub_admin_password'
const CURRENT_USER_STORAGE_KEY = 'learnhub_current_user'
const VIEW_MODE_STORAGE_KEY = 'learnhub_view_mode'
const ADMIN_PROFILE_STORAGE_KEY = 'learnhub_admin_profile'
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/

function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readUsers() {
  return readJson(USERS_STORAGE_KEY, [])
}

function readCurrentUser() {
  return readJson(CURRENT_USER_STORAGE_KEY, null)
}

function readAdminProfile() {
  return readJson(ADMIN_PROFILE_STORAGE_KEY, {
    name: 'Admin',
    email: ADMIN_EMAIL,
    photo: '',
  })
}

function readAdminPassword() {
  return localStorage.getItem(ADMIN_PASSWORD_STORAGE_KEY) || DEFAULT_ADMIN_PASSWORD
}

function readViewMode() {
  return localStorage.getItem(VIEW_MODE_STORAGE_KEY) || 'admin'
}

function getPasswordError(password) {
  if (!password) {
    return 'Password is required'
  }

  if (!PASSWORD_RULE.test(password)) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
  }

  return ''
}

function getRoleFromAccountType(accountType) {
  return accountType === 'Teacher' ? 'admin' : 'user'
}

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(readCurrentUser)
  const [viewMode, setViewMode] = useState(readViewMode)
  const [users, setUsers] = useState(readUsers)
  const [adminPassword, setAdminPassword] = useState(readAdminPassword)
  const [adminProfile, setAdminProfile] = useState(readAdminProfile)

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem(ADMIN_PASSWORD_STORAGE_KEY, adminPassword)
  }, [adminPassword])

  useEffect(() => {
    localStorage.setItem(ADMIN_PROFILE_STORAGE_KEY, JSON.stringify(adminProfile))
  }, [adminProfile])

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser))
    } else {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    }
  }, [currentUser])

  useEffect(() => {
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode)
  }, [viewMode])

  function login(email, password) {
    const cleanEmail = normalizeEmail(email)
    const cleanPassword = password.trim()

    if (!cleanEmail || !cleanPassword) {
      return 'Email and password are required'
    }

    if (cleanEmail === ADMIN_EMAIL && cleanPassword === adminPassword) {
      setCurrentUser({
        ...adminProfile,
        email: ADMIN_EMAIL,
        role: 'admin',
        accountType: 'Admin',
      })
      setViewMode('admin')
      return null
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Enter a valid email address'
    }

    const matchedUser = users.find(
      user => user.email === cleanEmail && user.password === cleanPassword
    )

    if (!matchedUser) {
      return 'Invalid email or password'
    }

    const role = getRoleFromAccountType(matchedUser.role)

    setCurrentUser({
      email: matchedUser.email,
      name: matchedUser.name,
      photo: matchedUser.photo || '',
      role,
      accountType: matchedUser.role,
    })
    setViewMode(role === 'admin' ? 'admin' : 'user')
    return null
  }

  function signup({ name, email, password, role }) {
    const cleanName = name.trim()
    const cleanEmail = normalizeEmail(email)
    const cleanPassword = password.trim()
    const passwordError = getPasswordError(cleanPassword)

    if (!cleanName || !cleanEmail || !cleanPassword) {
      return 'All fields are required'
    }

    if (!isValidPersonName(cleanName)) {
      return 'Full name must contain letters only'
    }

    if (passwordError) {
      return passwordError
    }

    if (cleanEmail === ADMIN_EMAIL) {
      return 'This email is reserved for the admin account'
    }

    if (users.some(user => user.email === cleanEmail)) {
      return 'An account with this email already exists'
    }

    setUsers(prev => [
      ...prev,
      {
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        role,
        photo: '',
      },
    ])

    return null
  }

  function resetPassword(email, newPassword) {
    const cleanEmail = normalizeEmail(email)
    const cleanPassword = newPassword.trim()
    const passwordError = getPasswordError(cleanPassword)

    if (!cleanEmail || !cleanPassword) {
      return 'Email and new password are required'
    }

    if (passwordError) {
      return passwordError
    }

    if (cleanEmail === ADMIN_EMAIL) {
      setAdminPassword(cleanPassword)
      return null
    }

    const userExists = users.some(user => user.email === cleanEmail)
    if (!userExists) {
      return 'No account was found with that email address'
    }

    setUsers(prev =>
      prev.map(user =>
        user.email === cleanEmail ? { ...user, password: cleanPassword } : user
      )
    )

    return null
  }

  function updateProfile({ name, email, photo }) {
    if (!currentUser) {
      return 'You must be logged in to update your profile'
    }

    const cleanName = name.trim()
    const cleanEmail = normalizeEmail(email)

    if (!cleanName) {
      return 'Full name is required'
    }

    if (!isValidPersonName(cleanName)) {
      return 'Full name must contain letters only'
    }

    if (!cleanEmail) {
      return 'Email is required'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Enter a valid email address'
    }

    if (currentUser.accountType === 'Admin') {
      if (cleanEmail !== ADMIN_EMAIL) {
        return 'The admin email cannot be changed'
      }

      const nextAdmin = {
        name: cleanName,
        email: ADMIN_EMAIL,
        photo: photo || '',
      }

      setAdminProfile(nextAdmin)
      setCurrentUser(prev => ({
        ...prev,
        ...nextAdmin,
      }))
      return null
    }

    if (cleanEmail === ADMIN_EMAIL) {
      return 'This email is reserved for the admin account'
    }

    const emailTaken = users.some(
      user => user.email === cleanEmail && user.email !== currentUser.email
    )

    if (emailTaken) {
      return 'An account with this email already exists'
    }

    setUsers(prev =>
      prev.map(user =>
        user.email === currentUser.email
          ? { ...user, name: cleanName, email: cleanEmail, photo: photo || '' }
          : user
      )
    )

    setCurrentUser(prev => ({
      ...prev,
      name: cleanName,
      email: cleanEmail,
      photo: photo || '',
    }))

    return null
  }

  function logout() {
    setCurrentUser(null)
    setViewMode('admin')
  }

  function switchView(mode) {
    setViewMode(mode)
  }

  const isAdmin = currentUser?.role === 'admin' && viewMode === 'admin'

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        viewMode,
        isAdmin,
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
