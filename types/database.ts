export interface User {
  id: string
  telegramId: number
  username?: string
  firstName?: string
  lastName?: string
  languageCode?: string
  isPremium?: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Room {
  id: string
  title: string
  description?: string
  scheduledAt?: Date
  startedAt?: Date
  endedAt?: Date
  status: 'scheduled' | 'active' | 'completed' | 'cancelled'
  maxParticipants?: number
  isPrivate: boolean
  password?: string
  creatorId: string
  jitsiRoomName?: string
  createdAt: Date
  updatedAt: Date
  creator: User
  participants: User[]
}

export interface CreateRoomData {
  title: string
  description?: string
  scheduledAt?: string
  maxParticipants?: number
  isPrivate: boolean
  password?: string
}

export interface UpdateRoomData {
  title?: string
  description?: string
  scheduledAt?: string
  maxParticipants?: number
  isPrivate?: boolean
  password?: string
  status?: 'scheduled' | 'active' | 'completed' | 'cancelled'
}

export interface JoinRoomData {
  roomId: string
  userId: string
  password?: string
}

export interface RoomParticipant {
  id: string
  roomId: string
  userId: string
  joinedAt: Date
  leftAt?: Date
  role: 'participant' | 'moderator' | 'admin'
  user: User
}

export interface ScheduledEvent {
  id: string
  roomId: string
  eventType: 'start' | 'end'
  scheduledAt: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
