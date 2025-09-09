'use client'

import { useState, useEffect } from 'react'
import { useTelegramContext } from '@/components/layout/TelegramProvider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Plus, Search, Filter } from 'lucide-react'

export default function RoomsPage() {
  const { user } = useTelegramContext()
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterActive, setFilterActive] = useState(false)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    // Fetch user's rooms
    fetch(`/api/rooms?userId=${user.id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then(res => res.json())
      .then(data => {
        setRooms(data.rooms || [])
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching rooms:', error)
        setLoading(false)
      })
  }, [user])

  // Filter rooms by search term
  const filteredRooms = rooms.filter(room =>
    room.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="space-y-4">
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Мои комнаты</h1>
          <Badge variant="secondary" className="text-sm">
            {rooms.length}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Поиск комнат..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Button className="gap-2">
            <Filter className="h-4 w-4" />
            Фильтры
          </Button>

          <Button asChild className="gap-2">
            <Link href="/conference/create">
              <Plus className="h-4 w-4" />
              Создать комнату
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {filteredRooms.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>У вас пока нет комнат</CardTitle>
              <CardDescription>
                Создайте первую комнату для начала конференций
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center py-8">
                <Button asChild>
                  <Link href="/conference/create">
                    Создать первую комнату
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredRooms.map((room) => (
            <Card key={room.id} className="bg-card">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg leading-tight">
                      {room.title}
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                      <Badge variant={room.isPrivate ? "default" : "secondary"}>
                        {room.isPrivate ? "Приватная" : "Публичная"}
                      </Badge>
                      <span>•</span>
                      <span>{room.participants.length}/{room.maxParticipants} участников</span>
                      {room.isActive ? (
                        <Badge variant="default" className="ml-2 bg-green-100 text-green-800">
                          Активна
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="ml-2">
                          Неактивна
                        </Badge>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Владелец:</span>
                    <span className="font-medium">{room.owner?.username || room.owner?.firstName}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {room.description && (
                  <p className="text-sm text-muted-foreground mb-4">
                    {room.description}
                  </p>
                )}
                <div className="flex items-center justify-between pt-4">
                  <div className="text-xs text-muted-foreground">
                    Создано: {new Date(room.createdAt).toLocaleDateString()}
                  </div>
                  <div className="space-x-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/conference/${room.id}`}>
                        Присоединиться
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm">
                      Настроить
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
