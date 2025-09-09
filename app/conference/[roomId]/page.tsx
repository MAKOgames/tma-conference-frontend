'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { useTelegram } from '@/hooks/useTelegram'
import { useRoom } from '@/hooks/useRoom'
import { useJitsi } from '@/hooks/useJitsi'
import { Room } from '@/types/database'
import { Loader2 } from 'lucide-react'

export default function ConferenceRoomPage({ params }: { params: { roomId: string } }) {
  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useTelegram()
  const { getRoomById } = useRoom()
  const { jitsiReady } = useJitsi()

  const roomId = params.roomId

  useEffect(() => {
    if (!roomId) {
      toast({
        title: "Invalid room ID",
        description: "Please provide a valid room ID.",
        variant: "destructive"
      })
      router.push('/rooms')
      return
    }

    const loadRoom = async () => {
      try {
        setLoading(true)
        const roomData = getRoomById(roomId)
        if (!roomData) {
          toast({
            title: "Room not found",
            description: "The room you're trying to join doesn't exist.",
            variant: "destructive"
          })
          router.push('/rooms')
          return
        }
        setRoom(roomData)
      } catch (err) {
        setError('Failed to load room data')
        toast({
          title: "Failed to load room",
          description: "Unable to load room information.",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }

    loadRoom()
  }, [roomId, router, toast])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Room Error</h1>
          <p className="text-destructive">{error || 'Room not found.'}</p>
          <Button onClick={() => router.push('/rooms')} className="mt-4">
            Back to Rooms
          </Button>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Authentication Required</h1>
          <p className="text-muted-foreground">Please log in via Telegram to join conference rooms.</p>
          <Button onClick={() => router.push('/')} className="mt-4">
            Go to Home
          </Button>
        </div>
      </div>
    )
  }

  if (!jitsiReady) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Jitsi Loading</h1>
          <p className="text-muted-foreground">Jitsi Meet is loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{room.title}</h1>
            <p className="text-sm text-muted-foreground">
              {room.description || 'No description available'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              ← Back
            </Button>
            <Button variant="outline" onClick={() => router.push('/rooms')}>
              Leave Room
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Conference Area */}
          <div className="lg:col-span-3">
            <div className="h-[70vh] rounded-lg border-2 border-border bg-muted/20 flex items-center justify-center">
              <JitsiMeet roomId={roomId} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Participant List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Participants ({room.participants.length + 1})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 max-h-96 overflow-y-auto">
                <ParticipantList roomId={roomId} />
              </CardContent>
            </Card>

            {/* Chat Panel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 max-h-96 overflow-y-auto">
                <ChatPanel roomId={roomId} />
              </CardContent>
            </Card>

            {/* Moderation Panel (if creator) */}
            {user.id === room.creatorId && (
              <Card>
                <CardHeader>
                  <CardTitle>Moderation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ModerationPanel roomId={roomId} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Room Info Footer */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              {room.status === 'active' ? 'Live' : room.status}
            </span>
            {room.maxParticipants && (
              <span className="flex items-center gap-1">
                {room.participants.length + 1}/{room.maxParticipants} participants
              </span>
            )}
            {room.scheduledAt && (
              <span className="flex items-center gap-1">
                Scheduled: {new Date(room.scheduledAt).toLocaleString()}
              </span>
            )}
            {room.isPrivate && <span className="flex items-center gap-1">
              🔒 Private room
            </span>}
          </div>
        </div>
      </div>
    </div>
  )
}
