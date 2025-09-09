'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { JitsiMeeting } from '@jitsi/react-sdk'
import { Loader2 } from 'lucide-react'
import { JitsiOptions } from '@/types/jitsi'

interface JitsiMeetProps {
  roomId: string
  userId?: string
  displayName?: string
  email?: string
  isModerator?: boolean
}

export default function JitsiMeet({ 
  roomId, 
  userId = 'user-id',
  displayName = 'Participant',
  email = 'participant@example.com',
  isModerator = false 
}: JitsiMeetProps) {
  const [jwt, setJwt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchJwt = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch('/api/jitsi/jwt', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userId}` // Add proper auth header
          },
          body: JSON.stringify({
            roomId,
            userId,
            displayName,
            email,
            isModerator
          })
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        setJwt(data.token)
        
        toast({
          title: "JWT acquired",
          description: "Authentication token generated successfully."
        })
      } catch (err) {
        console.error('Failed to fetch JWT:', err)
        setError(err instanceof Error ? err.message : 'Failed to initialize conference')
        toast({
          title: "Authentication failed",
          description: "Unable to generate conference token. Proceeding without JWT.",
          variant: "destructive"
        })
        setJwt(null) // Proceed without JWT
      } finally {
        setLoading(false)
      }
    }

    fetchJwt()
  }, [roomId, userId, displayName, email, isModerator, toast])

  const jitsiOptions = {
    roomName: roomId,
    width: '100%',
    height: '100%',
    configOverwrite: {
      prejoinPageEnabled: false,
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      disableModeratorIndicator: !isModerator,
      enableWelcomePage: false,
      enableClosePage: true,
      requireDisplayName: false,
      enableUserRolesBasedOnToken: !!jwt,
      defaultLanguage: 'en',
      enableJoinLeave: true,
      enableNoAudioDetection: true,
      enableNoisyMicDetection: true,
    },
    interfaceConfigOverwrite: {
      DISABLE_JOIN_LEAVE: false,
      SHOW_JITSI_WATERMARK: false,
      SHOW_BRAND_WATERMARK: false,
      SHOW_WELCOME_PAGE: false,
      ENABLE_WELCOME_PAGE: false,
      ENABLE_CLOSE_PAGE: false,
      SHOW_PROMOTIONAL_LINK: false,
      DISABLE_PROFILE: true,
      DISABLE_FOCUS_INDICATOR: false,
      TOOLBAR_BUTTONS: [
        'microphone', 'camera', 'desktop', 'closedcaptions', 
        'fodeviceselection', 'tilesview', 'film', 'chat', 
        'participants', 'invite', 'feedback', 'settings', 
        'videoquality', 'shortcuts', 'tileview'
      ],
      SETTINGS_SECTIONS: ['devices', 'language', 'moderator', 'profile', 'sounds'],
      DEFAULT_REMOTE_DISPLAY_NAME: 'Fellow Participant',
      SHOW_CHROME: true,
      ENABLE_CHAT: true,
      ENABLE_PARTICIPANT_PANEL: true,
      DEFAULT_BACKGROUND: '#000000',
      filmStripOnly: false,
      disableDeepLinking: true
    },
    jwt: jwt || undefined,
    userInfo: {
      displayName: displayName || 'Participant',
      email: email || 'participant@example.com'
    },
    onApiReady: (externalApi: any) => {
      console.log('Jitsi API ready:', externalApi)
      
      // Add event listeners
      externalApi.addEventListener('videoConferenceJoined', () => {
        toast({
          title: "Conference started",
          description: "You have successfully joined the room."
        })
      })

      externalApi.addEventListener('participantJoined', (event: any) => {
        toast({
          title: "New participant",
          description: `${event.participant.displayName} joined the room.`
        })
      })

      externalApi.addEventListener('participantLeft', (event: any) => {
        toast({
          title: "Participant left",
          description: `${event.participant.displayName} left the room.`
        })
      })
    }
  }

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Initializing conference...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-destructive">
            <p className="font-semibold">Conference Error</p>
            <p className="text-sm">{error}</p>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full relative">
      <JitsiMeeting {...jitsiOptions} />
    </div>
  )
}
