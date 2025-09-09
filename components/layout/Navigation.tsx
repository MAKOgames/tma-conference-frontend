'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Home,
  Users,
  Calendar,
  Settings,
  MessageCircle,
  Video,
  Clock
} from 'lucide-react'

export function Navigation() {
  return (
    <div className="flex items-center space-x-4">
      <Button variant="ghost" asChild>
        <Link href="/" className="flex items-center gap-2">
          <Home className="h-4 w-4" />
          Главная
        </Link>
      </Button>

      <Button variant="ghost" asChild>
        <Link href="/rooms" className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          Комнаты
        </Link>
      </Button>

      <Button variant="ghost" asChild>
        <Link href="/schedule" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Календарь
        </Link>
      </Button>

      <Button variant="ghost" asChild>
        <Link href="/messages" className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4" />
          Сообщения
        </Link>
      </Button>

      <Button variant="ghost" asChild>
        <Link href="/settings" className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Настройки
        </Link>
      </Button>
    </div>
  )
}
