import React from 'react'
import { useTheme } from '../context/ThemeContext'
import useApiData from '../hooks/useApiData'
import styles from '../styles/Dashboard.module.scss'
import Alert from '@mui/material/Alert'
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
  const { data, loading, error } = useApiData('/dashboard', {
    totalCourses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalAssignments: 0,
    avgCompletion: 0,
    activeStudents: 0,
    progressData: [],
    courses: [],
    students: [],
  })
  const d = darkMode

  if (loading) return <div className={styles.page}>Loading dashboard...</div>
  if (error) return <div className={styles.page}><Alert severity="error">{error}</Alert></div>

  return (
    <div className={styles.page}>

      

      {/* ── Stats ── */}
      <div className={styles.statsGrid}>
        <StatCard label="Total Courses"   value={data.totalCourses}       icon="📚" dark={d} />
        <StatCard label="Total Students"  value={data.totalStudents}      icon="👨‍🎓" dark={d} />
        <StatCard label="Teachers"        value={data.totalTeachers}      icon="👩‍🏫" dark={d} />
        <StatCard label="Assignments"     value={data.totalAssignments}   icon="📝" dark={d} />
        <StatCard label="Avg Completion"  value={`${data.avgCompletion}%`} icon="✅" dark={d} />
        <StatCard label="Active Students" value={data.activeStudents}     icon="🟢" dark={d} />
      </div>

      {/* ── Recharts Line Chart ── */}
      <div className={[styles.chartCard, d ? styles.dark : ''].join(' ')}>
      <div className={styles.sectionTitle}>Student Progress Overview</div>
      {data.progressData.length ? <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data.progressData}>
            <CartesianGrid strokeDasharray="3 3" stroke={d ? '#334155' : '#e2e8f0'} />
            <XAxis dataKey="month" stroke={d ? '#94a3b8' : '#475569'} />
            <YAxis stroke={d ? '#94a3b8' : '#475569'} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="progress" name="Average grade" stroke="#1d5fad" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer> : <p>No graded submissions yet.</p>}
      </div>

      {/* ── Recent courses + students ── */}
      <div className={styles.bottomGrid}>
        <div className={[styles.listCard, d ? styles.dark : ''].join(' ')}>
          <div className={styles.sectionTitle}>Recent Courses</div>
          {data.courses.map(c => (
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
          {data.students.map(s => (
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
