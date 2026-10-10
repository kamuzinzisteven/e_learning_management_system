import React from 'react'
import { useTheme } from '../context/ThemeContext'
import {
  progressData, popularityData, completionData, instructorActivity,
} from '../data/mockData'
import styles from '../styles/Analytics.module.scss'

import {
  LineChart,  Line,
  BarChart,   Bar,
  AreaChart,  Area,
  PieChart,   Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

const PIE_COLORS = ['#1d5fad','#10b981','#f59e0b','#ef4444','#8b5cf6','#0e7490']

export default function Analytics() {
  const { darkMode } = useTheme()
  const d     = darkMode
  const axis  = d ? '#94a3b8' : '#475569'
  const grid  = d ? '#334155' : '#e2e8f0'

  return (
    <div className={styles.page}>
      <div className={styles.pageTitle}>📊 Learning Analytics</div>

      <div className={styles.grid}>

        {/* 1. Student Progress Curves — Line */}
        <div className={[styles.card, styles.full, d ? styles.dark : ''].join(' ')}>
          <div className={styles.cardTitle}>Student Progress Curves</div>
          <div className={styles.cardSub}>Monthly progress % per student</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" stroke={axis} />
              <YAxis stroke={axis} unit="%" />
              <Tooltip /><Legend />
              <Line type="monotone" dataKey="kwame"  name="Kwame"  stroke="#1d5fad" strokeWidth={2} dot={{ r:3 }} />
              <Line type="monotone" dataKey="amina"  name="Amina"  stroke="#10b981" strokeWidth={2} dot={{ r:3 }} />
              <Line type="monotone" dataKey="james"  name="James"  stroke="#f59e0b" strokeWidth={2} dot={{ r:3 }} />
              <Line type="monotone" dataKey="carlos" name="Carlos" stroke="#ef4444" strokeWidth={2} dot={{ r:3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 2. Course Popularity — Bar */}
        <div className={[styles.card, d ? styles.dark : ''].join(' ')}>
          <div className={styles.cardTitle}>Course Popularity</div>
          <div className={styles.cardSub}>Enrolled students per course</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={popularityData} margin={{ bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="name" stroke={axis} tick={{ fontSize:11 }} angle={-15} textAnchor="end" interval={0} />
              <YAxis stroke={axis} />
              <Tooltip />
              <Bar dataKey="students" name="Students" fill="#1d5fad" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 3. Completion Rates — Pie */}
        <div className={[styles.card, d ? styles.dark : ''].join(' ')}>
          <div className={styles.cardTitle}>Completion Rates</div>
          <div className={styles.cardSub}>Completion % per course</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={completionData} dataKey="rate" nameKey="name"
                cx="50%" cy="50%" outerRadius={80}
                label={({ rate }) => `${rate}%`}>
                {completionData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => `${v}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 4. Instructor Activity — Area */}
        <div className={[styles.card, styles.full, d ? styles.dark : ''].join(' ')}>
          <div className={styles.cardTitle}>Instructor Activity</div>
          <div className={styles.cardSub}>Hours taught per month</div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={instructorActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" stroke={axis} />
              <YAxis stroke={axis} unit="h" />
              <Tooltip /><Legend />
              <Area type="monotone" dataKey="sarah" name="Sarah" stroke="#1d5fad" fill="#dbeafe" strokeWidth={2} />
              <Area type="monotone" dataKey="maria" name="Maria" stroke="#8b5cf6" fill="#ede9fe" strokeWidth={2} />
              <Area type="monotone" dataKey="alan"  name="Alan"  stroke="#10b981" fill="#d1fae5" strokeWidth={2} />
              <Area type="monotone" dataKey="lisa"  name="Lisa"  stroke="#f59e0b" fill="#fef3c7" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  )
}
