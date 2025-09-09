'use client'

import { useEffect, useState, useMemo } from 'react'
import { TelegramUser } from '@/types/telegram'

export function useTelegram() {
  const [isReady, setIsReady] = useState(false)
  const [initDataUnsafe, setInitDataUnsafe] = useState<any>(null)

  useEffect(() => {
    // Check if we're in browser environment
    if (typeof window === 'undefined') return

    // Initialize Telegram WebApp
    if (window.Telegram?.WebApp) {
      const webApp = window.Telegram.WebApp
      webApp.ready()
      setIsReady(true)
      setInitDataUnsafe(webApp.initDataUnsafe)
      
      // Expand app
      webApp.expand()
      
      // Set header color if available
      if (webApp.HeaderColor) {
        webApp.HeaderColor.setColor('#ffffff')
      }
      
      // Enable back button if available
      if (webApp.BackButton) {
        webApp.BackButton.show()
      }
      
      // Enable main button if available
      if (webApp.MainButton) {
        webApp.MainButton.setText('Close')
        webApp.MainButton.show()
      }
    } else {
      // For development/testing outside Telegram
      setIsReady(true)
      setInitDataUnsafe({ user: null })
    }
  }, [])

  const user: TelegramUser | null = useMemo(() => {
    if (initDataUnsafe?.user) {
      return {
        id: initDataUnsafe.user.id,
        first_name: initDataUnsafe.user.first_name,
        last_name: initDataUnsafe.user.last_name,
        username: initDataUnsafe.user.username,
        language_code: initDataUnsafe.user.language_code,
        is_premium: initDataUnsafe.user.is_premium || false,
        photo_url: initDataUnsafe.user.photo_url,
      }
    }
    return null
  }, [initDataUnsafe])

  return {
    isReady,
    user,
    initDataUnsafe,
    webApp: typeof window !== 'undefined' ? window.Telegram?.WebApp : null,
  }
}
