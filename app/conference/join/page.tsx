'use client'

import React from 'react'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useTelegram } from '@/hooks/useTelegram'
import { useRoom } from '@/hooks/useRoom'
import { JoinRoomData } from '@/types/database'
import { Loader2 } from 'lucide-react'

export default function JoinConferencePage() {
  const [roomId, setRoomId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const { user } = useTelegram()
  const { joinRoom } = useRoom()

  // Check for roomId from URL params or deeplink
  React.useEffect(() => {
    const idFromParams = searchParams.get('roomId') || searchParams.get('id')
    if (idFromParams) {
      setRoomId(idFromParams)
    }
  }, [searchParams])

  const handleJoin = async (e?: React.FormEvent) => {
    e?.preventDefault()
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in via Telegram to join rooms.",
        variant: "destructive"
      })
      return
    }

    if (!roomId.trim()) {
      toast({
        title: "Room ID required",
        description: "Please enter a room ID to join.",
        variant: "destructive"
      })
      return
    }

    try {
      setLoading(true)

      const joinData: JoinRoomData = {
        roomId: roomId.trim(),
        userId: user.id.toString(),
        password: password.trim() || undefined
      }

      const result = await joinRoom(roomId)
      
      if (result.success) {
        toast({
          title: "Joined room successfully!",
          description: "Redirecting to conference room..."
        })
        router.push(`/conference/${roomId}`)
      } else {
        toast({
          title: "Failed to join room",
          description: result.message || "Room not found or access denied.",
          variant: "destructive"
        })
      }
    } catch (error: any) {
      toast({
        title: "Failed to join room",
        description: error.message || "Please check the room ID and try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoin()
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-md">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Join Conference Room</CardTitle>
          <CardDescription>
            Enter the room ID or use a deeplink to join an existing room
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="roomId">Room ID *</Label>
            <Input
              id="roomId"
              placeholder="Enter room ID (e.g., room-123, ABC-XYZ)"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              autoComplete="off"
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password (if required)</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter room password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              maxLength={50}
            />
          </div>

          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              onClick={() => router.push('/rooms')}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleJoin} 
              disabled={loading || !roomId.trim()}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Joining...
                </>
              ) : (
                'Join Room'
              )}
            </Button>
          </div>

          {roomId && (
            <div className="text-center text-sm text-muted-foreground mt-4 p-3 bg-muted/50 rounded-md">
              <p>Room ID: <strong>{roomId}</strong></p>
              <p className="mt-1">
                Share this link with participants: 
                <br />
                <code className="text-xs bg-background px-2 py-1 rounded mt-1 block">
                  t.me/yourbot?start=join_{roomId}
                </code>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center mt-8 text-sm text-muted-foreground">
        <p>Need help finding the room ID?</p>
        <p className="mt-1">
          Room IDs can be found in the room list or shared via Telegram deeplinks.
        </p>
      </div>
    </div>
  )
}
