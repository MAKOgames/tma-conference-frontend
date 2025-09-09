'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CalendarIcon, Users, Lock, Unlock, Clock } from 'lucide-react'
import { Room } from '@/hooks/useRoom'
import { format } from 'date-fns'
import { useRouter } from 'next/navigation'

interface RoomCardProps {
  room: Room
  onJoin?: (roomId: string) => void
  variant?: 'default' | 'compact' | 'featured'
}

export default function RoomCard({ room, onJoin, variant = 'default' }: RoomCardProps) {
  const router = useRouter()
  const isFeatured = variant === 'featured'
  const isCompact = variant === 'compact'

  const handleJoin = () => {
    if (onJoin) {
      onJoin(room.id)
    } else {
      // Navigate to room if no onJoin handler
      router.push(`/conference/${room.id}`)
    }
  }

  const isPast = room.endDate && room.endDate < new Date()
  const isUpcoming = room.startDate && room.startDate > new Date()
  const isActive = !isPast && !isUpcoming

  const getStatusBadge = () => {
    if (isPast) {
      return <Badge variant="secondary" className="text-xs">Completed</Badge>
    }
    if (isUpcoming) {
      return <Badge variant="outline" className="text-xs">Upcoming</Badge>
    }
    return <Badge className="text-xs bg-green-100 text-green-800">Active</Badge>
  }

  const formatDateTime = (date: Date | undefined) => {
    if (!date) return null
    return format(date, 'MMM dd, yyyy • h:mm a')
  }

  if (isCompact) {
    return (
      <Card className="w-full hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg leading-tight">{room.name}</CardTitle>
            {getStatusBadge()}
          </div>
          {!isPast && (
            <CardDescription className="text-xs flex items-center gap-1">
              <Users className="h-3 w-3" />
              Up to {room.maxParticipants} participants
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="pt-0 pb-3">
          {room.description && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
              {room.description}
            </p>
          )}
          {!isPast && (
            <div className="flex items-center justify-between">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleJoin}
                className="w-full"
                disabled={isPast}
              >
                {room.isPublic ? 'Join' : 'Join Room'}
              </Button>
              {!room.isPublic && (
                <Badge variant="secondary" className="ml-2 flex-shrink-0">
                  <Lock className="h-3 w-3 mr-1" />
                  Private
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`w-full ${isFeatured ? 'border-primary shadow-lg' : 'hover:shadow-md transition-shadow'}`}>
      <CardHeader className={isFeatured ? 'pb-3' : 'pb-4'}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <CardTitle className={isFeatured ? 'text-primary' : 'text-foreground'}>
              {room.name}
            </CardTitle>
            {room.description && (
              <CardDescription className="text-sm">
                {room.description}
              </CardDescription>
            )}
          </div>
          {getStatusBadge()}
        </div>
        
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {room.startDate && (
            <div className="flex items-center gap-1">
              <CalendarIcon className="h-4 w-4" />
              {formatDateTime(room.startDate)}
            </div>
          )}
          
          {room.maxParticipants && (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {room.maxParticipants} max participants
            </div>
          )}
          
          <div className="flex items-center gap-1">
            {room.isPublic ? (
              <Unlock className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {room.isPublic ? 'Public' : 'Private'}
          </div>
          
          {room.enableChat && (
            <div className="flex items-center gap-1">
              💬 Chat enabled
            </div>
          )}
          
          {room.enableModeration && (
            <div className="flex items-center gap-1">
              👮 Moderation enabled
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 pb-4">
        {!isPast && (
          <div className="flex gap-2">
            <Button 
              onClick={handleJoin}
              className="flex-1"
              disabled={isPast}
            >
              {room.isPublic ? 'Join Room' : 'Request Access'}
            </Button>
            {room.isPublic ? (
              <Button variant="outline" size="sm">
                Share
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <Lock className="h-4 w-4 mr-2" />
                Private
              </Button>
            )}
          </div>
        )}
        
        {isPast && (
          <Button variant="outline" className="w-full" disabled>
            Conference Completed
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
