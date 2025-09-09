'use client'

import { useTelegram } from '@/hooks/useTelegram'

export default function Home() {
  const { isReady, user } = useTelegram()

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Загрузка...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {user ? `Привет, ${user.first_name}!` : 'Добро пожаловать!'}
        </h1>
        <p className="text-muted-foreground mt-2">
          {user ? 'TMA Conference App запущен в Telegram' : 'Создавайте и присоединяйтесь к голосовым конференциям'}
        </p>
        {user && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-sm">
              ID: {user.id} | Username: @{user.username || 'не указан'}
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card bg-card rounded-lg border shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-2">Создать комнату</h2>
          <p className="text-muted-foreground mb-4">
            Создайте приватную комнату для встреч
          </p>
          <a href="/conference/create" className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
            Создать комнату
          </a>
        </div>

        <div className="card bg-card rounded-lg border shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-2">Присоединиться</h2>
          <p className="text-muted-foreground mb-4">
            Введите код комнаты для присоединения
          </p>
          <a href="/conference/join" className="inline-flex items-center px-4 py-2 border rounded-md hover:bg-accent">
            Присоединиться по коду
          </a>
        </div>
      </div>

      <div className="card bg-muted/50 rounded-lg border shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-2">Мои комнаты</h2>
        <p className="text-muted-foreground mb-4">
          Управляйте своими активными комнатами
        </p>
        <a href="/rooms" className="inline-flex items-center px-4 py-2 border rounded-md hover:bg-accent">
          Перейти к комнатам
        </a>
      </div>
    </div>
  )
}
