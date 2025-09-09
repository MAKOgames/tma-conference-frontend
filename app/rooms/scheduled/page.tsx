import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useTelegram } from '@/hooks/useTelegram'
import { useRoom } from '@/hooks/useRoom'
import { Room } from '@/types/database'

export default function ScheduledRoomsPage() {
  const [scheduledRooms, setScheduledRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { user } = useTelegram()
  const { fetchRooms } = useRoom()

  useEffect(() => {
    if (user) {
      loadScheduledRooms()
    }
  }, [user])

  const loadScheduledRooms = async () => {
    try {
      setLoading(true)
      const rooms = await fetchRooms({ userId: user?.id?.toString(), status: 'scheduled' })
      setScheduledRooms(rooms)
    } catch (err) {
      setError('Failed to load scheduled rooms')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const joinRoom = (roomId: string) => {
    router.push(`/conference/${roomId}`)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={loadScheduledRooms}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Scheduled Rooms</h1>
        {scheduledRooms.length > 0 && (
          <Button onClick={loadScheduledRooms}>Refresh</Button>
        )}
      </div>
      
      {scheduledRooms.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">No scheduled rooms</h2>
          <p className="text-muted-foreground mb-4">Create a new room to get started.</p>
          <Button onClick={() => router.push('/conference/create')}>
            Create Room
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {scheduledRooms.map((room) => (
            <Card key={room.id} className="w-full">
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>{room.title}</span>
                  <Badge variant={room.status === 'scheduled' ? 'secondary' : 'outline'}>
                    {room.status}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {room.scheduledAt ? new Date(room.scheduledAt).toLocaleString() : 'No schedule'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {room.description || 'No description'}
                </p>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" size="sm" onClick={() => router.push(`/rooms/${room.id}`)}>
                    Settings
                  </Button>
                  <Button onClick={() => joinRoom(room.id)} disabled={room.status !== 'active'}>
                    Join Room
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
