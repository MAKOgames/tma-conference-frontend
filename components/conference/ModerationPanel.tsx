'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { User, Mic, MicOff, Video, VideoOff, MoreVertical, Settings, Volume2, VolumeX } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface ModerationPanelProps {
  roomId: string
}

export default function ModerationPanel({ roomId }: ModerationPanelProps) {
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set())
  const [showAdvanced, setShowAdvanced] = useState(false)
  const { toast } = useToast()

  // Mock participants for moderation
  const participants = [
    { id: '1', name: 'John Doe', role: 'participant', muted: false, video: true },
    { id: '2', name: 'Jane Smith', role: 'participant', muted: true, video: false },
    { id: '3', name: 'Bob Johnson', role: 'moderator', muted: false, video: true },
  ]

  const toggleMute = (userId: string) => {
    // Simulate mute action
    toast({
      title: `Muted ${userId}`,
      description: "User has been muted."
    })
  }

  const toggleVideo = (userId: string) => {
    // Simulate video toggle
    toast({
      title: `Video disabled for ${userId}`,
      description: "User video has been disabled."
    })
  }

  const kickUser = (userId: string) => {
    // Simulate kick action
    toast({
      title: "User kicked",
      description: "User has been removed from the room."
    })
  }

  const toggleSelected = (userId: string) => {
    setSelectedUsers(prev => {
      const newSet = new Set(prev)
      if (newSet.has(userId)) {
        newSet.delete(userId)
      } else {
        newSet.add(userId)
      }
      return newSet
    })
  }

  const bulkAction = (action: 'mute' | 'kick') => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No users selected",
        description: "Please select users to perform bulk action.",
        variant: "destructive"
      })
      return
    }

    const actionText = action === 'mute' ? 'muted' : 'kicked'
    toast({
      title: `${selectedUsers.size} users ${actionText}`,
      description: `Bulk ${action} action completed.`
    })

    setSelectedUsers(new Set())
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Moderation</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? 'Basic' : 'Advanced'} Mode
        </Button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Select Users</span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => bulkAction('mute')}
              disabled={selectedUsers.size === 0}
              className="h-7 px-2"
            >
              <MicOff className="h-3 w-3 mr-1" />
              Mute
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => bulkAction('kick')}
              disabled={selectedUsers.size === 0}
              className="h-7 px-2"
            >
              Kick
            </Button>
          </div>
        </div>

        <div className="max-h-60 overflow-y-auto border rounded-md">
          {participants.map((participant) => (
            <div
              key={participant.id}
              className={`
                flex items-center justify-between p-2 hover:bg-muted/50 
                ${selectedUsers.has(participant.id) ? 'bg-accent' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedUsers.has(participant.id)}
                  onChange={() => toggleSelected(participant.id)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                    <span className="text-xs font-semibold">
                      {participant.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{participant.name}</p>
                    <p className="text-xs text-muted-foreground">{participant.role}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleMute(participant.id)}
                  className="h-6 w-6 p-0"
                >
                  <Mic className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleVideo(participant.id)}
                  className="h-6 w-6 p-0"
                >
                  <Video className="h-3 w-3" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => kickUser(participant.id)}
                  className="h-6 w-6 p-0"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {showAdvanced && (
          <div className="space-y-2 p-2 bg-muted/30 rounded">
            <h4 className="text-sm font-semibold mb-2">Advanced Settings</h4>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>Room Volume Control</p>
              <div className="flex items-center gap-2 mt-1">
                <Volume2 className="h-3 w-3" />
                <span>Normal volume</span>
              </div>
              <div className="flex items-center gap-2">
                <VolumeX className="h-3 w-3" />
                <span className="text-destructive">Mute all</span>
              </div>
              <div className="flex items-center gap-2">
                <Settings className="h-3 w-3" />
                <span>Room settings</span>
              </div>
            </div>
          </div>
        )}
      </div>
  )
}
