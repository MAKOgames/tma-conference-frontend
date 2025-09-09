'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRoom } from '@/hooks/useRoom'
import { useToast } from '@/components/ui/use-toast'

interface JoinRoomInputProps {
  onSuccess?: (roomId: string) => void
  className?: string
}

export default function JoinRoomInput({ onSuccess, className = '' }: JoinRoomInputProps) {
  const [roomId, setRoomId] = useState('')
  const [password, setPassword] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [loading, setLoading] = useState(false)
  const { joinRoom } = useRoom()
  const router = useRouter()
  const { toast } = useToast()

  const handleJoin = async () => {
    if (!roomId.trim()) {
      toast({
        title: "Room ID required",
        description: "Please enter a room ID to join.",
        variant: "destructive"
      })
      return
    }

    setLoading(true)

    try {
      await joinRoom(roomId, isPublic ? undefined : password)
      
      toast({
        title: "Room joined successfully",
        description: `Welcome to room "${roomId}"!`
      })

      if (onSuccess) {
        onSuccess(roomId)
      } else {
        // Default navigation to room
        router.push(`/conference/${roomId}`)
      }

      // Clear form
      setRoomId('')
      setPassword('')
      setIsPublic(true)
    } catch (error) {
      console.error('Failed to join room:', error)
      toast({
        title: "Failed to join room",
        description: "Please check the room ID and try again.",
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

  const handlePublicToggle = () => {
    setIsPublic(prev => !prev)
    if (!isPublic) {
      setPassword('')
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="space-y-2">
        <Label htmlFor="roomId">Room ID</Label>
        <Input
          id="roomId"
          type="text"
          placeholder="Enter room ID (e.g., abc123)"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          className="text-lg py-6"
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isPublic"
          checked={isPublic}
          onChange={handlePublicToggle}
          disabled={loading}
          className="h-4 w-4 rounded border-gray-300"
        />
        <Label htmlFor="isPublic" className="text-sm font-medium">
          Public room (no password required)
        </Label>
      </div>

      {!isPublic && (
        <div className="space-y-2">
          <Label htmlFor="password">Room Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter room password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading || isPublic}
          />
        </div>
      )}

      <Button 
        onClick={handleJoin}
        disabled={loading || !roomId.trim()}
        className="w-full h-12 text-lg"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Joining Room...
          </>
        ) : (
          'Join Room'
        )}
      </Button>

      <div className="text-center text-sm text-muted-foreground pt-2">
        Need to create a room?{' '}
        <button 
          onClick={() => router.push('/conference/create')}
          className="text-primary hover:underline font-medium"
          disabled={loading}
        >
          Create Room
        </button>
      </div>
    </div>
  )
}
