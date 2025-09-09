'use client'

import { useState } from 'react'
import { useTelegram } from '@/hooks/useTelegram'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Menu,
  User,
  Settings,
  LogOut,
  Bell,
  Users,
  Calendar
} from 'lucide-react'

export function Header() {
  const { user } = useTelegram()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Users className="h-6 w-6" />
            <span className="font-bold">TMA Conference</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
          {/* Notification bell */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-destructive"></span>
          </Button>

          {/* Navigation menu for mobile */}
          <Button
            variant="ghost"
            size="sm"
            className="mr-2 md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* User menu */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {user?.photo_url ? (
                <img
                  src={user.photo_url}
                  alt={user.first_name || 'User'}
                  className="h-6 w-6 rounded-full"
                />
              ) : (
                <User className="h-5 w-5" />
              )}
              <span className="hidden sm:inline">
                {user?.first_name || user?.username || 'User'}
              </span>
            </Button>

            {/* Dropdown menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 divide-y divide-gray-100 rounded-md border bg-popover text-popover-foreground shadow-lg">
                <div className="px-1 py-1 text-sm text-muted-foreground">
                  <span className="block px-4 py-2">
                    {user?.first_name} {user?.last_name}
                  </span>
                  {user?.username && (
                    <span className="block px-4 py-1 opacity-75">
                      @{user.username}
                    </span>
                  )}
                </div>

                <div className="py-1">
                  <Link
                    href="/rooms"
                    className="flex items-center px-4 py-2 text-sm hover:bg-accent"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Мои комнаты
                  </Link>
                  <Link
                    href="/schedule"
                    className="flex items-center px-4 py-2 text-sm hover:bg-accent"
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    Календарь
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center px-4 py-2 text-sm hover:bg-accent"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Настройки
                  </Link>
                </div>

                <div className="py-1">
                  <button className="flex w-full items-center px-4 py-2 text-sm text-destructive hover:bg-accent">
                    <LogOut className="mr-2 h-4 w-4" />
                    Выйти
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
