'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { CalendarIcon, Lock, Unlock, Clock } from 'lucide-react'
import { useTelegram } from '@/hooks/useTelegram'
import { useRoom } from '@/hooks/useRoom'
import { CreateRoomData } from '@/types/database'

export default function CreateConferencePage() {
  const [formData, setFormData] = useState<CreateRoomData>({
    title: '',
    description: '',
    scheduledAt: '',
    maxParticipants: 50,
    isPrivate: false,
    password: ''
  })
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>()
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useTelegram()
  const { createRoom } = useRoom()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in via Telegram to create a room.",
        variant: "destructive"
      })
      return
    }

    try {
      setLoading(true)
      
      const submitData: CreateRoomData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        scheduledAt: scheduledDate ? format(scheduledDate, 'yyyy-MM-dd HH:mm:ss') : undefined,
        maxParticipants: formData.maxParticipants,
        isPrivate: formData.isPrivate,
        password: formData.isPrivate ? formData.password.trim() : undefined
      }

      // Validation
      if (!submitData.title) {
        toast({
          title: "Title required",
          description: "Please enter a room title.",
          variant: "destructive"
        })
        return
      }

      if (formData.isPrivate && !formData.password) {
        toast({
          title: "Password required",
          description: "Please enter a password for private room.",
          variant: "destructive"
        })
        return
      }

      const newRoom = await createRoom(submitData)
      
      toast({
        title: "Room created successfully!",
        description: `Your room "${newRoom.title}" has been created.`,
      })
      
      router.push(`/rooms`)
    } catch (error: any) {
      toast({
        title: "Failed to create room",
        description: error.message || "Please try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (date: Date | undefined) => {
    setScheduledDate(date)
    setFormData(prev => ({
      ...prev,
      scheduledAt: date ? format(date, 'yyyy-MM-dd HH:mm:ss') : ''
    }))
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Create Conference Room</h1>
          <p className="text-muted-foreground">
            Set up your video conference room for the TMA Conference
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Room Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Room Title *</Label>
            <Input
              id="title"
              placeholder="Enter room title (e.g., Team Meeting, Product Demo)"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your room (optional)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              maxLength={500}
            />
          </div>

          {/* Schedule Date */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Schedule Date (optional)
            </Label>
            <div className="relative">
              <Calendar
                mode="single"
                selected={scheduledDate}
                onSelect={handleDateChange}
                disabled={(date) =>
                  date < new Date() || date > new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
                }
                className="rounded-md border"
                initialFocus
              />
            </div>
            {scheduledDate && (
              <p className="text-sm text-muted-foreground">
                Selected: {format(scheduledDate, 'PPP p')}
              </p>
            )}
          </div>

          {/* Max Participants */}
          <div className="space-y-2">
            <Label htmlFor="maxParticipants">Max Participants</Label>
            <Input
              id="maxParticipants"
              type="number"
              placeholder="50"
              value={formData.maxParticipants}
              onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) || 50 }))}
              min={1}
              max={1000}
              className="w-32"
            />
            <p className="text-sm text-muted-foreground">
              Maximum number of participants (1-1000)
            </p>
          </div>

          {/* Private Room */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isPrivate"
                checked={formData.isPrivate}
                onCheckedChange={(checked) => {
                  setFormData(prev => ({ ...prev, isPrivate: !!checked }))
                  if (!checked) {
                    setFormData(prev => ({ ...prev, password: '' }))
                  }
                }}
              />
              <Label htmlFor="isPrivate" className="flex items-center gap-2 cursor-pointer">
                <Lock className={`h-4 w-4 ${formData.isPrivate ? 'text-destructive' : ''}`} />
                Make room private
              </Label>
            </div>
            {formData.isPrivate && (
              <div className="space-y-2 pl-6">
                <Label htmlFor="password">Room Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password for private room"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required={formData.isPrivate}
                  minLength={4}
                  maxLength={50}
                />
                <p className="text-sm text-muted-foreground">
                  Only users with the password can join this room
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.push('/rooms')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.title}>
              {loading ? 'Creating...' : 'Create Room'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
