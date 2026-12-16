import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationsProvider } from './context/NotificationsContext'
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import Assignments from './pages/Assignments'
import Students from './pages/Students'
import Teachers from './pages/Teachers'
import Analytics from './pages/Analytics'
import ExamPage from './pages/Exam'
import './styles/global.scss'

const AUTH_ROUTES = ['/login', '/signup', '/forgot-password']

function Protected({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  return children
}

function StaffProtected({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  if (!['Admin', 'Teacher'].includes(currentUser.role)) return <Navigate to="/" replace />
  return children
}

function AdminProtected({ children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== 'Admin') return <Navigate to="/" replace />
  return children
}

function AppInner() {
  const { darkMode } = useTheme()
  const { currentUser, loading } = useAuth()
  const location = useLocation()

  const isAuthPage = AUTH_ROUTES.includes(location.pathname)

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)

  useEffect(() => {
    function onResize() {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (!mobile) setMobileOpen(false)
    }

    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (loading) return <div style={{ padding: 32 }}>Connecting to LearnHub...</div>

  function handleMenuClick() {
    if (isMobile) setMobileOpen(p => !p)
    else setCollapsed(p => !p)
  }

  const muiTheme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#1d5fad' },
    },
    typography: { fontFamily: 'system-ui, -apple-system, sans-serif' },
  })

  document.body.classList.toggle('dark', darkMode)

  const mainStyle = isAuthPage
    ? { minHeight: '100vh', background: darkMode ? '#0f172a' : '#f8fafc' }
    : {
        marginLeft: isMobile ? 0 : collapsed ? 64 : 240,
        marginTop: 64,
        padding: 24,
        minHeight: 'calc(100vh - 64px)',
        background: darkMode ? '#0f172a' : '#f8fafc',
        transition: 'margin-left 0.3s ease',
      }

  return (
    <MuiThemeProvider theme={muiTheme}>
      <CssBaseline />
      {!isAuthPage && currentUser && (
        <>
          <Sidebar
            collapsed={!isMobile && collapsed}
            mobileOpen={mobileOpen}
            onClose={() => setMobileOpen(false)}
          />
          <Header
            sidebarCollapsed={!isMobile && collapsed}
            onMenuClick={handleMenuClick}
          />
        </>
      )}
      <main style={mainStyle}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/courses" element={<Protected><Courses /></Protected>} />
          <Route path="/assignments" element={<Protected><Assignments /></Protected>} />
          <Route path="/exams" element={<Protected><ExamPage /></Protected>} />
          <Route path="/students" element={<StaffProtected><Students /></StaffProtected>} />
          <Route path="/teachers" element={<AdminProtected><Teachers /></AdminProtected>} />
          <Route path="/analytics" element={<Protected><Analytics /></Protected>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </MuiThemeProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationsProvider>
          <BrowserRouter>
            <AppInner />
          </BrowserRouter>
        </NotificationsProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
