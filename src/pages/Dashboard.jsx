import React from 'react'
import { useTheme } from '../context/ThemeContext'
import { useAuth }  from '../context/AuthContext'
import { summaryStats, courses, students, progressData } from '../data/mockData'
import styles from '../styles/Dashboard.module.scss'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

// ── Single stat card ──────────────────────────────
function StatCard({ label, value, icon, dark }) {
  return (
    <div className={[styles.statCard, dark ? styles.dark : ''].join(' ')}>
      <div>
        <div className={styles.statNum}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
      <div className={styles.statIcon}>{icon}</div>
    </div>
  )
}

export default function Dashboard() {
  const { darkMode } = useTheme()
  const { isAdmin, viewMode } = useAuth()
  const d = darkMode

  return (
    <div className={styles.page}>

      

      {/* ── Stats ── */}
      <div className={styles.statsGrid}>
        <StatCard label="Total Courses"   value={summaryStats.totalCourses}       icon="📚" dark={d} />
        <StatCard label="Total Students"  value={summaryStats.totalStudents}       icon="👨‍🎓" dark={d} />
        <StatCard label="Teachers"        value={summaryStats.totalTeachers}       icon="👩‍🏫" dark={d} />
        <StatCard label="Assignments"     value={summaryStats.totalAssignments}    icon="📝" dark={d} />
        <StatCard label="Avg Completion"  value={`${summaryStats.avgCompletion}%`} icon="✅" dark={d} />
        <StatCard label="Active Students" value={summaryStats.activeStudents}      icon="🟢" dark={d} />
      </div>

      {/* ── Recharts Line Chart ── */}
      <div className={[styles.chartCard, d ? styles.dark : ''].join(' ')}>
        <div className={styles.sectionTitle}>Student Progress Overview</div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={progressData}>
            <CartesianGrid strokeDasharray="3 3" stroke={d ? '#334155' : '#e2e8f0'} />
            <XAxis dataKey="month" stroke={d ? '#94a3b8' : '#475569'} />
            <YAxis stroke={d ? '#94a3b8' : '#475569'} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="kwame"  stroke="#1d5fad" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="amina"  stroke="#10b981" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="james"  stroke="#f59e0b" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="carlos" stroke="#ef4444" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Recent courses + students ── */}
      <div className={styles.bottomGrid}>
        <div className={[styles.listCard, d ? styles.dark : ''].join(' ')}>
          <div className={styles.sectionTitle}>Recent Courses</div>
          {courses.slice(0, 5).map(c => (
            <div key={c.id} className={styles.listItem}>
              <span>{c.title}</span>
              <span className={`${styles.badge} ${styles[c.difficulty.toLowerCase()]}`}>
                {c.difficulty}
              </span>
            </div>
          ))}
        </div>

        <div className={[styles.listCard, d ? styles.dark : ''].join(' ')}>
          <div className={styles.sectionTitle}>Recent Students</div>
          {students.slice(0, 5).map(s => (
            <div key={s.id} className={styles.listItem}>
              <span>{s.name}</span>
              <span className={`${styles.badge} ${styles[s.status.toLowerCase()]}`}>
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
