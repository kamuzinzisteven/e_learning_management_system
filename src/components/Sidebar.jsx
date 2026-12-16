import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from '../styles/Sidebar.module.scss'

const navItems = [
  { path: '/',            label: 'Dashboard',  icon: '🏠' },
  { path: '/courses',     label: 'Courses',    icon: '📚' },
  { path: '/assignments', label: 'Assignments',icon: '📝' },
  { path: '/exams',       label: 'Exams',      icon: '🎯' },
  { path: '/students',    label: 'Students',   icon: '👨‍🎓' },
  { path: '/teachers',    label: 'Teachers',   icon: '👩‍🏫' },
  { path: '/analytics',   label: 'Analytics',  icon: '📊' },
]

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  const { currentUser } = useAuth()
  const visibleNavItems = navItems.filter(item =>
    (item.path !== '/students' || ['Admin', 'Teacher'].includes(currentUser?.role)) &&
    (item.path !== '/teachers' || currentUser?.role === 'Admin')
  )
  const cls = [
    styles.sidebar,
    collapsed  ? styles.collapsed  : '',
    mobileOpen ? styles.mobileOpen : '',
  ].join(' ')

  return (
    <>
      {mobileOpen && <div className={styles.overlay} onClick={onClose} />}
      <aside className={cls}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>🎓</div>
          {!collapsed && <span className={styles.brandName}>LearnHub</span>}
        </div>
        <nav className={styles.nav}>
          {visibleNavItems.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                [styles.navItem, isActive ? styles.active : ''].join(' ')
              }>
              <span className={styles.navIcon}>{item.icon}</span>
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
        {!collapsed && <div className={styles.footer}>v1.0 · LearnHub LMS</div>}
      </aside>
    </>
  )
}
