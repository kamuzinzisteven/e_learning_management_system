import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import styles from '../styles/Header.module.scss'

const pageTitles = {
  '/': 'Dashboard',
  '/courses': 'Courses',
  '/assignments': 'Assignments',
  '/students': 'Students',
  '/teachers': 'Teachers',
  '/analytics': 'Analytics',
  '/exams': 'Exams',
  '/profile': 'My Profile',
}

export default function Header({ sidebarCollapsed, onMenuClick }) {
  const { darkMode, toggleTheme } = useTheme()
  const { currentUser, viewMode, switchView, logout } = useAuth()
  const { notifications, unreadCount, markAllAsRead } = useNotifications()
  const navigate = useNavigate()

  const [dropOpen, setDropOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const dropRef = useRef(null)
  const notificationsRef = useRef(null)

  const title = pageTitles[window.location.pathname] || 'LearnHub'

  useEffect(() => {
    function handleClick(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }

      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  function handleProfileClick() {
    setDropOpen(false)
    navigate('/profile')
  }

  function getInitials() {
    if (!currentUser) return '?'
    return currentUser.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase()
  }

  function toggleNotifications() {
    setNotificationsOpen(prev => {
      const next = !prev

      if (next) {
        markAllAsRead()
      }

      return next
    })
  }

  function handleNotificationClick(notification) {
    setNotificationsOpen(false)
    const fallbackLinks = {
      course: '/courses',
      assignment: '/assignments',
      submission: '/assignments',
      exam: '/exams',
    }
    const link = notification.link || fallbackLinks[notification.type] || '/'
    navigate(link)
  }

  const cls = [
    styles.header,
    sidebarCollapsed ? styles.collapsed : '',
    darkMode ? styles.dark : '',
  ].join(' ')

  return (
    <header className={cls}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onMenuClick} title="Toggle Sidebar">
          ☰
        </button>

        <span className={styles.pageTitle}>{title}</span>

        {currentUser?.role === 'Admin' && (
          <span className={`${styles.roleTag} ${styles[viewMode]}`}>
            {viewMode === 'admin' ? 'Admin View' : 'User View'}
          </span>
        )}
      </div>

      <div className={styles.right}>
        <div className={styles.notificationsWrap} ref={notificationsRef}>
          <button
            className={styles.notificationBtn}
            onClick={toggleNotifications}
            title="Notifications"
          >
            <span className={styles.notificationIcon}>🔔</span>
            {unreadCount > 0 && <span className={styles.notificationCount}>{unreadCount}</span>}
          </button>

          {notificationsOpen && (
            <div className={[styles.notificationsPanel, darkMode ? styles.dark : ''].join(' ')}>
              <div className={styles.notificationsHeader}>
                <span>Notifications</span>
                <span className={styles.notificationsMeta}>{notifications.length}</span>
              </div>

              {notifications.length === 0 ? (
                <div className={styles.emptyNotifications}>No notifications yet.</div>
              ) : (
                <div className={styles.notificationsList}>
                  {notifications.slice(0, 8).map(notification => (
                    <button
                      key={notification.id}
                      className={styles.notificationItem}
                      onClick={() => handleNotificationClick(notification)}
                      type="button"
                    >
                      <div className={styles.notificationTitle}>{notification.title}</div>
                      <div className={styles.notificationMessage}>{notification.message}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button className={styles.themeBtn} onClick={toggleTheme}>
          {darkMode ? 'Light' : 'Dark'}
        </button>

        <div className={styles.dropdownWrap} ref={dropRef}>
          <button
            className={styles.avatarBtn}
            onClick={() => setDropOpen(prev => !prev)}
            title="Account menu"
          >
            {currentUser?.photo ? (
              <img className={styles.avatarImage} src={currentUser.photo} alt={currentUser.name} />
            ) : (
              <span>{getInitials()}</span>
            )}
          </button>

          {currentUser?.role === 'Admin' && viewMode === 'admin' && (
            <div className={styles.adminBadge}>*</div>
          )}

          {dropOpen && (
            <div className={[styles.dropdown, darkMode ? styles.dark : ''].join(' ')}>
              <div className={styles.dropdownHeader}>
                <div className={styles.dropdownName}>
                  {currentUser?.name}
                  <span className={`${styles.roleTag} ${styles[currentUser?.role]}`}>
                    {currentUser?.role}
                  </span>
                </div>
                <div className={styles.dropdownEmail}>{currentUser?.email}</div>
              </div>

              <div className={styles.dropdownSection}>
                <button className={styles.viewBtn} onClick={handleProfileClick}>
                  My Profile
                </button>
              </div>

              {currentUser?.role === 'Admin' && (
                <div className={styles.dropdownSection}>
                  <div className={styles.dropdownLabel}>Switch View</div>

                  <button
                    className={[styles.viewBtn, viewMode === 'admin' ? styles.active : ''].join(' ')}
                    onClick={() => {
                      switchView('admin')
                      setDropOpen(false)
                    }}
                  >
                    Admin View
                  </button>

                  <button
                    className={[styles.viewBtn, viewMode === 'user' ? styles.active : ''].join(' ')}
                    onClick={() => {
                      switchView('user')
                      setDropOpen(false)
                    }}
                  >
                    User View
                  </button>
                </div>
              )}

              <div>
                <button className={styles.logoutBtn} onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
