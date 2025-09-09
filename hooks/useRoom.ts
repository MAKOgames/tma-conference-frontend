import { useState, useCallback } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { CreateRoomData } from '@/components/rooms/CreateRoomForm'

export interface Room {
  id: string
  name: string
  description?: string
  isPublic: boolean
  password?: string
  maxParticipants?: number
  startDate?: Date
  endDate?: Date
  allowRecording?: boolean
  enableChat?: boolean
  enableModeration?: boolean
  createdAt: Date
  creatorId: string
}

interface UseRoomReturn {
  rooms: Room[]
  loading: boolean
  error: string | null
  createRoom: (roomData: CreateRoomData) => Promise<void>
  updateRoom: (roomId: string, roomData: Partial<Room>) => Promise<void>
  getRooms: () => Promise<void>
  joinRoom: (roomId: string, password?: string) => Promise<void>
  getRoom: (roomId: string) => Promise<Room | null>
}

export const useRoom = (): UseRoomReturn => {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  // Mock API base URL - replace with actual API endpoint
  const API_BASE = '/api/rooms'

  const createRoom = useCallback(async (roomData: CreateRoomData): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      // Mock delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // In real implementation, make API call
      // const response = await fetch(API_BASE, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(roomData)
      // })

      // Mock response
      const mockRoom: Room = {
        id: Date.now().toString(),
        name: roomData.name,
        description: roomData.description,
        isPublic: roomData.isPublic,
        password: roomData.password,
        maxParticipants: roomData.maxParticipants,
        startDate: roomData.startDate,
        endDate: roomData.endDate,
        allowRecording: roomData.allowRecording,
        enableChat: roomData.enableChat,
        enableModeration: roomData.enableModeration,
        createdAt: new Date(),
        creatorId: 'current-user'
      }

      setRooms(prev => [...prev, mockRoom])
      
      toast({
        title: "Room created",
        description: `Room "${roomData.name}" created successfully.`
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create room'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }, [toast])

  const getRooms = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      // Mock delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Mock rooms data
      const mockRooms: Room[] = [
        {
          id: '1',
          name: 'General Conference',
          description: 'Main conference room',
          isPublic: true,
          maxParticipants: 100,
          enableChat: true,
          enableModeration: true,
          createdAt: new Date(Date.now() - 86400000),
          creatorId: 'admin'
        },
        {
          id: '2',
          name: 'Team Meeting',
          description: 'Private team discussion',
          isPublic: false,
          maxParticipants: 20,
          enableChat: true,
          enableModeration: true,
          createdAt: new Date(Date.now() - 3600000),
          creatorId: 'team-lead'
        }
      ]

      setRooms(mockRooms)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch rooms'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  const joinRoom = useCallback(async (roomId: string, password?: string): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      // Mock delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // In real implementation, validate password and join
      console.log('Joining room:', roomId, 'with password:', password ? 'provided' : 'no password')

      toast({
        title: "Room joined",
        description: `Successfully joined room "${roomId}".`
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to join room'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }, [toast])

  const getRoom = useCallback(async (roomId: string): Promise<Room | null> => {
    setLoading(true)
    setError(null)

    try {
      // Mock delay
      await new Promise(resolve => setTimeout(resolve, 300))

      // Find room in local state or make API call
      const room = rooms.find(r => r.id === roomId)
      if (room) {
        return room
      }

      // Mock API call
      const response = await fetch(`${API_BASE}/${roomId}`)
      if (!response.ok) throw new Error('Room not found')
      
      const roomData = await response.json()
      return roomData as Room
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch room'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      return null
    } finally {
      setLoading(false)
    }
  }, [rooms, toast])

  const updateRoom = useCallback(async (roomId: string, roomData: Partial<Room>): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      // Mock delay
      await new Promise(resolve => setTimeout(resolve, 800))

      // In real implementation, make API call
      // const response = await fetch(`${API_BASE}/${roomId}`, {
      //   method: 'PATCH',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(roomData)
      // })

      // Update local state
      setRooms(prev => prev.map(room => 
        room.id === roomId ? { ...room, ...roomData } : room
      ))

      toast({
        title: "Room updated",
        description: "Room settings updated successfully."
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update room'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      throw err
    } finally {
      setLoading(false)
    }
  }, [toast])

  return {
    rooms,
    loading,
    error,
    createRoom,
    updateRoom,
    getRooms,
    joinRoom,
    getRoom
  }
}

export default useRoom
