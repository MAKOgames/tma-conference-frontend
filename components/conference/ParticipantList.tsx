'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { User, Mic, Video, MicOff, VideoOff, MoreVertical } from 'lucide-react'
import { useRoom } from '@/hooks/useRoom'

interface Participant {
  id: string
  displayName: string
  role: 'moderator' | 'participant'
  isMuted: boolean
  isVideoOn: boolean
}

export default function ParticipantList({ roomId }: { roomId: string }) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const { getRoomById } = useRoom()

  useEffect(() => {
    const loadParticipants = () => {
      try {
        setLoading(true)
        // Simulate loading participants
        const room = getRoomById(roomId)
        if (room && room.participants) {
          setParticipants(room.participants.map((p: any) => ({
            id: p.id,
            displayName: p.firstName || p.username || 'Unknown User',
            role: p.role || 'participant',
            isMuted: false,
            isVideoOn: true
          })))
        }
      } catch (error) {
        console.error('Failed to load participants:', error)
      } finally {
        setLoading(false)
      }
    }

    loadParticipants()
    // Refresh every 10 seconds
    const interval = setInterval(loadParticipants, 10000)
    return () => clearInterval(interval)
  }, [roomId, getRoomById])

  const toggleMute = (participantId: string) => {
    // Simulate mute action
    setParticipants(prev => prev.map(p => 
      p.id === participantId ? { ...p, isMuted: !p.isMuted } : p
    ))
  }

  const toggleVideo = (participantId: string) => {
    // Simulate video toggle
    setParticipants(prev => prev.map(p => 
      p.id === participantId ? { ...p, isVideoOn: !p.isVideoOn } : p
    ))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
        <span className="ml-2 text-sm text-muted-foreground">Loading participants...</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Participants</h3>
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
          <MoreVertical className="h-3 w-3" />
        </Button>
      </div>
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {participants.map((participant) => (
          <div key={participant.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded">
            <div className="flex items-center gap-3">
              <div className="relative">
                {participant.isVideoOn ? (
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                ) : (
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center relative">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div className="absolute inset-0 bg-destructive/20 rounded-full flex items-center justify-center">
                      <VideoOff className="h-3 w-3 text-destructive" />
                    </div>
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {participant.displayName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {participant.role}
                </p>
              </div>
              {participant.role === 'moderator' && (
                <Badge variant="secondary" className="ml-2">
                  Moderator
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleMute(participant.id)}
                className={`h-6 w-6 p-0 ${participant.isMuted ? 'text-muted-foreground' : ''}`}
              >
                {participant.isMuted ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleVideo(participant.id)}
                className={`h-6 w-6 p-0 ${participant.isVideoOn ? '' : 'text-muted-foreground'}`}
              >
                {participant.isVideoOn ? <Video className="h-3 w-3" /> : <VideoOff className="h-3 w-3" />}
              </Button>
            </div>
          </div>
        ))}
        {participants.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No participants yet</p>
            <p className="text-xs">Be the first to join!</p>
          </div>
        )}
      </div>
    </div>
  )
}
