import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const NOTIFICATIONS_STORAGE_KEY = 'learnhub_notifications'
const NotificationsContext = createContext()

function readNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function NotificationsProvider({ children }) {
  const { currentUser } = useAuth()
  const [notifications, setNotifications] = useState(readNotifications)

  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications))
  }, [notifications])

  const currentEmail = currentUser?.email?.toLowerCase() || ''

  const userNotifications = useMemo(() => {
    if (!currentEmail) return []

    return notifications.filter(notification => {
      const recipients = notification.recipients || ['all']
      return recipients.includes('all') || recipients.includes(currentEmail)
    })
  }, [currentEmail, notifications])

  const unreadCount = useMemo(() => {
    if (!currentEmail) return 0

    return userNotifications.filter(
      notification => !(notification.readBy || []).includes(currentEmail)
    ).length
  }, [currentEmail, userNotifications])

  function addNotification({ title, message, type = 'general', recipients = ['all'], link = '' }) {
    setNotifications(prev => [
      {
        id: Date.now(),
        title,
        message,
        type,
        link,
        recipients,
        createdAt: new Date().toISOString(),
        readBy: [],
      },
      ...prev,
    ])
  }

  function markAllAsRead() {
    if (!currentEmail) return

    setNotifications(prev =>
      prev.map(notification => {
        const recipients = notification.recipients || ['all']
        const matchesUser = recipients.includes('all') || recipients.includes(currentEmail)

        if (!matchesUser || (notification.readBy || []).includes(currentEmail)) {
          return notification
        }

        return {
          ...notification,
          readBy: [...(notification.readBy || []), currentEmail],
        }
      })
    )
  }

  return (
    <NotificationsContext.Provider
      value={{
        notifications: userNotifications,
        unreadCount,
        addNotification,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationsContext)
}
