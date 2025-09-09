'use client'

import { createContext, useContext, ReactNode, useEffect, useState } from 'react'
import { useTelegram } from '@/hooks/useTelegram'

interface TelegramProviderProps {
  children: ReactNode
}

interface TelegramContextType {
  isReady: boolean
  user: any
  initData: string
}

const TelegramContext = createContext<TelegramContextType | null>(null)

export function TelegramProvider({ children }: TelegramProviderProps) {
  const telegram = useTelegram()
  const [user, setUser] = useState<any>(null)
  const [initData, setInitData] = useState('')

  useEffect(() => {
    if (telegram.isReady && telegram.initDataUnsafe) {
      const { user: userData } = telegram.initDataUnsafe
      setUser(userData)
      setInitData(JSON.stringify(telegram.initDataUnsafe))
      
      // Store in localStorage for persistence
      localStorage.setItem('telegramUser', JSON.stringify(userData))
      localStorage.setItem('telegramInitData', JSON.stringify(telegram.initDataUnsafe))
    }
  }, [telegram.isReady, telegram.initDataUnsafe])

  return (
    <TelegramContext.Provider value={{
      isReady: telegram.isReady,
      user,
      initData
    }}>
      {children}
    </TelegramContext.Provider>
  )
}

export function useTelegramContext() {
  const context = useContext(TelegramContext)
  if (!context) {
    throw new Error('useTelegramContext must be used within TelegramProvider')
  }
  return context
}
