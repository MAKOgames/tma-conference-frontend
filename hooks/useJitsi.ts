import { useState } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { JitsiMeet } from '@jitsi/react-sdk'
import type { JitsiMeetExternalAPI } from '@jitsi/react-sdk/dist/lib-external-api'
import { JitsiOptions, UseJitsiReturn } from '@/types/jitsi'

interface JitsiOptionsExtended extends JitsiOptions {
  jwt?: string
  userId: string
  isModerator: boolean
}

export const useJitsi = (): UseJitsiReturn => {
  const [jitsiReady, setJitsiReady] = useState(false)
  const [api, setApi] = useState<JitsiMeetExternalAPI | null>(null)
  const { toast } = useToast()

  const initializeJitsi = async (options: JitsiOptionsExtended) => {
    try {
      // Fetch JWT if not provided
      let jwt = options.jwt
      if (!jwt) {
        try {
          const response = await fetch(`/api/jitsi/jwt`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              roomId: options.roomName,
              userId: options.userId,
              displayName: options.userInfo?.displayName,
              email: options.userInfo?.email,
              isModerator: options.isModerator
            })
          })
          const data = await response.json()
          jwt = data.token
        } catch (jwtError) {
          console.warn('JWT fetch failed, proceeding without JWT', jwtError)
        }
      }

      setJitsiReady(true)
      setApi(null) // Will be set by JitsiMeet component

      toast({
        title: "Conference initializing",
        description: "Please wait while Jitsi Meet loads."
      })

    } catch (error) {
      console.error('Failed to initialize Jitsi:', error)
      toast({
        title: "Jitsi initialization failed",
        description: "Unable to load conference. Please try again.",
        variant: "destructive"
      })
      setJitsiReady(false)
    }
  }

  const handleApiReady = (externalApi: JitsiMeetExternalAPI) => {
    setApi(externalApi)
    
    // Event listeners
    externalApi.addEventListener('videoConferenceJoined', () => {
      toast({
        title: "Conference started",
        description: "You have successfully joined the room."
      })
    })

    externalApi.addEventListener('participantJoined', (event: any) => {
      toast({
        title: "Participant joined",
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

  return {
    initializeJitsi,
    jitsiReady,
    api
  }
}

// Export JitsiMeet component for direct use
export { JitsiMeet }

export default useJitsi
