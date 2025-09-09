declare global {
  interface Window {
    Telegram: {
      WebApp: {
        initDataUnsafe: {
          query_id?: string
          user?: {
            id: number
            first_name: string
            last_name?: string
            username?: string
            language_code?: string
            is_premium?: boolean
            photo_url?: string
          }
          auth_date: number
          hash: string
        }
        ready: () => void
        expand: () => void
        close: () => void
        isVersionAtLeast: (version: string) => boolean
        version: string
        platform: string
        colorScheme: string
        themeParams: any
        isExpanded: boolean
        viewportStableHeight: number
        viewportHeight: number
        isVertical: boolean
        isClosingConfirmationEnabled: boolean
        BackButton: {
          show: () => void
          hide: () => void
          onClick: (callback: () => void) => void
          offClick: (callback: () => void) => void
          isVisible: boolean
        }
        MainButton: {
          setText: (text: string) => void
          show: () => void
          hide: () => void
          enable: () => void
          disable: () => void
          onClick: (callback: () => void) => void
          offClick: (callback: () => void) => void
          isVisible: boolean
          isActive: boolean
          text: string
        }
        HeaderColor: {
          setColor: (color: string) => void
          setParams: (params: any) => void
        }
        HapticFeedback: {
          impactOccurred: (type: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void
          selectionChanged: () => void
        }
        requestWriteAccess: () => Promise<boolean>
        CloudStorage: {
          setItem: (key: string, value: string) => Promise<void>
          getItems: (keys: string[]) => Promise<{ [key: string]: string }>
          getKeys: () => Promise<string[]>
          removeItem: (key: string) => Promise<void>
          removeItems: (keys: string[]) => Promise<void>
          getItemsForKey: (key: string) => Promise<string[]>
        }
        onEvent: (eventType: string, callback: (data: any) => void) => void
        offEvent: (eventType: string, callback: (data: any) => void) => void
        sendData: (data: string) => void
      }
    }
  }
}

export interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  photo_url?: string
}

export interface TelegramInitData {
  query_id?: string
  user?: TelegramUser
  auth_date: number
  hash: string
}

export interface TelegramWebApp {
  initDataUnsafe: TelegramInitData
  ready: () => void
  expand: () => void
  close: () => void
  isVersionAtLeast: (version: string) => boolean
  version: string
  platform: string
  colorScheme: string
  themeParams: any
  isExpanded: boolean
  viewportStableHeight: number
  viewportHeight: number
  isVertical: boolean
  isClosingConfirmationEnabled: boolean
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
    isVisible: boolean
  }
  MainButton: {
    setText: (text: string) => void
    show: () => void
    hide: () => void
    enable: () => void
    disable: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
    isVisible: boolean
    isActive: boolean
    text: string
  }
  HeaderColor: {
    setColor: (color: string) => void
    setParams: (params: any) => void
  }
  HapticFeedback: {
    impactOccurred: (type: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
    selectionChanged: () => void
  }
  requestWriteAccess: () => Promise<boolean>
  CloudStorage: {
    setItem: (key: string, value: string) => Promise<void>
    getItems: (keys: string[]) => Promise<{ [key: string]: string }>
    getKeys: () => Promise<string[]>
    removeItem: (key: string) => Promise<void>
    removeItems: (keys: string[]) => Promise<void>
    getItemsForKey: (key: string) => Promise<string[]>
  }
  onEvent: (eventType: string, callback: (data: any) => void) => void
  offEvent: (eventType: string, callback: (data: any) => void) => void
  sendData: (data: string) => void
}

export interface UseTelegramReturn {
  isReady: boolean
  user: TelegramUser | null
  initDataUnsafe: TelegramInitData | undefined
  webApp: TelegramWebApp | undefined
}
