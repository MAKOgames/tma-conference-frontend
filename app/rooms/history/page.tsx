import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useTelegram } from '@/hooks/useTelegram'
import { useRoom } from '@/hooks/useRoom'
import { Room } from '@/types/database'

export default function HistoryRoomsPage() {
  const [historyRooms, setHistoryRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'completed' | 'cancelled'>('completed')
  const router = useRouter()
  const { user } = useTelegram()
  const { fetchRooms } = useRoom()

  useEffect(() => {
    if (user) {
      loadHistoryRooms()
    }
  }, [user, filter])

  const loadHistoryRooms = async () => {
    try {
      setLoading(true)
      const rooms = await fetchRooms({ 
        userId: user?.id?.toString(), 
        status: filter 
      })
      setHistoryRooms(rooms)
    } catch (err) {
      setError('Failed to load room history')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const joinRoom = (roomId: string) => {
    router.push(`/conference/${roomId}`)
  }

  const viewRoomDetails = (roomId: string) => {
    router.push(`/rooms/${roomId}`)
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
        <Button onClick={loadHistoryRooms}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Room History</h1>
        <div className="flex space-x-2">
          <Button 
            variant={filter === 'completed' ? 'default' : 'outline'}
            onClick={() => setFilter('completed')}
          >
            Completed
          </Button>
          <Button 
            variant={filter === 'cancelled' ? 'default' : 'outline'}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </Button>
          {historyRooms.length > 0 && (
            <Button onClick={loadHistoryRooms}>Refresh</Button>
          )}
        </div>
      </div>
      
      {historyRooms.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">No {filter} rooms found</h2>
          <p className="text-muted-foreground mb-4">
            {filter === 'completed' 
              ? 'You haven\'t completed any rooms yet.' 
              : 'No cancelled rooms in your history.'
            }
          </p>
          <Button onClick={() => router.push('/rooms')}>
            Back to Rooms
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {historyRooms.map((room) => (
            <Card key={room.id} className="w-full">
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>{room.title}</span>
                  <Badge variant="outline" className="capitalize">
                    {room.status}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {room.endedAt ? new Date(room.endedAt).toLocaleString() : 
                   room.scheduledAt ? new Date(room.scheduledAt).toLocaleString() : 'No date'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {room.description || 'No description'}
                </p>
                <div className="flex justify-between space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => viewRoomDetails(room.id)}
                  >
                    View Details
                  </Button>
                  {room.status === 'completed' && (
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      disabled={true}
                      className="opacity-50 cursor-not-allowed"
                    >
                      Room Ended
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
