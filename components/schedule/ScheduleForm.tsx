'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar } from '@/components/ui/calendar'
import { Loader2 } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { useRoom } from '@/hooks/useRoom'
import { DateRange } from 'react-day-picker'
import { format } from 'date-fns'

export interface ScheduleEventData {
  title: string
  description?: string
  roomId?: string
  startDate: Date
  endDate: Date
  isRecurring?: boolean
  recurrencePattern?: 'daily' | 'weekly' | 'monthly'
  notifyParticipants?: boolean
  sendReminders?: boolean
  reminderTime?: number // minutes before event
  maxParticipants?: number
  requireRegistration?: boolean
}

interface ScheduleFormProps {
  onSuccess?: (event: ScheduleEventData) => void
  onCancel?: () => void
  existingEvent?: ScheduleEventData
  roomId?: string
}

export default function ScheduleForm({ 
  onSuccess, 
  onCancel, 
  existingEvent, 
  roomId 
}: ScheduleFormProps) {
  const [formData, setFormData] = useState<ScheduleEventData>({
    title: existingEvent?.title || '',
    description: existingEvent?.description || '',
    roomId: roomId || existingEvent?.roomId,
    startDate: existingEvent?.startDate || new Date(),
    endDate: existingEvent?.endDate || new Date(Date.now() + 3600000), // 1 hour from now
    isRecurring: existingEvent?.isRecurring || false,
    recurrencePattern: existingEvent?.recurrencePattern || 'weekly',
    notifyParticipants: existingEvent?.notifyParticipants || true,
    sendReminders: existingEvent?.sendReminders || true,
    reminderTime: existingEvent?.reminderTime || 30,
    maxParticipants: existingEvent?.maxParticipants || 50,
    requireRegistration: existingEvent?.requireRegistration || false
  })
  const [dateRange, setDateRange] = useState<DateRange>({
    from: existingEvent?.startDate || new Date(),
    to: existingEvent?.endDate || new Date(Date.now() + 3600000)
  })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { createRoom } = useRoom()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const eventData = {
        ...formData,
        startDate: dateRange.from!,
        endDate: dateRange.to!
      }

      // Mock API call - replace with actual scheduling API
      await new Promise(resolve => setTimeout(resolve, 1200))

      // If no roomId provided, create a room for the event
      if (!eventData.roomId) {
        const roomData = {
          name: eventData.title,
          description: eventData.description,
          isPublic: true,
          maxParticipants: eventData.maxParticipants,
          startDate: eventData.startDate,
          endDate: eventData.endDate,
          enableChat: true,
          enableModeration: true
        }

        const roomResult = await createRoom(roomData as any)
        // In real implementation, extract roomId from roomResult
        eventData.roomId = 'generated-room-id' // Mock
      }

      toast({
        title: existingEvent ? "Event updated" : "Event scheduled",
        description: `Your event "${eventData.title}" has been ${existingEvent ? 'updated' : 'scheduled'} successfully.`
      })

      if (onSuccess) {
        onSuccess(eventData)
      }

      // Reset form if creating new event
      if (!existingEvent) {
        setFormData({
          title: '',
          description: '',
          roomId: roomId,
          startDate: new Date(),
          endDate: new Date(Date.now() + 3600000),
          isRecurring: false,
          recurrencePattern: 'weekly',
          notifyParticipants: true,
          sendReminders: true,
          reminderTime: 30,
          maxParticipants: 50,
          requireRegistration: false
        })
        setDateRange({
          from: new Date(),
          to: new Date(Date.now() + 3600000)
        })
      }
    } catch (error) {
      console.error('Failed to schedule event:', error)
      toast({
        title: "Failed to schedule event",
        description: "Please check your input and try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (range && range.from && range.to) {
      setDateRange(range)
      setFormData(prev => ({
        ...prev,
        startDate: range.from!,
        endDate: range.to!
      }))
    }
  }

  const handleCheckboxChange = (field: keyof ScheduleEventData, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked
    }))
  }

  const isFormValid = formData.title.trim() && dateRange.from && dateRange.to

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      {/* Event Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Event Title *</Label>
        <Input
          id="title"
          type="text"
          placeholder="Enter event title"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          required
          disabled={loading}
          className="text-lg"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Event description (optional)"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          disabled={loading}
          rows={4}
        />
      </div>

      {/* Date & Time */}
      <div className="space-y-2">
        <Label>Date & Time *</Label>
        <div className="space-y-3">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={handleDateRangeChange}
            numberOfMonths={1}
            disabled={loading}
            className="rounded-md border"
            fromYear={new Date().getFullYear()}
            toYear={new Date().getFullYear() + 1}
          />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <Label htmlFor="startDate" className="text-xs">Start Time</Label>
              <Input
                id="startDate"
                type="datetime-local"
                value={dateRange.from ? dateRange.from.toISOString().slice(0,16) : ''}
                onChange={(e) => {
                  const date = new Date(e.target.value)
                  if (!isNaN(date.getTime())) {
                    setDateRange(prev => ({ ...prev, from: date }))
                  }
                }}
                disabled={loading}
                className="text-sm h-9"
              />
            </div>
            <div>
              <Label htmlFor="endDate" className="text-xs">End Time</Label>
              <Input
                id="endDate"
                type="datetime-local"
                value={dateRange.to ? dateRange.to.toISOString().slice(0,16) : ''}
                onChange={(e) => {
                  const date = new Date(e.target.value)
                  if (!isNaN(date.getTime())) {
                    setDateRange(prev => ({ ...prev, to: date }))
                  }
                }}
                disabled={loading}
                className="text-sm h-9"
              />
            </div>
          </div>
        </div>
        {dateRange.from && dateRange.to && (
          <p className="text-sm text-muted-foreground">
            Event duration: {format(dateRange.from, 'h:mm a')} - {format(dateRange.to, 'h:mm a')}
            {' • '} {format(new Date(dateRange.from), 'MMM dd, yyyy')}
          </p>
        )}
      </div>

      {/* Recurrence */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="isRecurring"
            checked={formData.isRecurring}
            onChange={(e) => handleCheckboxChange('isRecurring', e.target.checked)}
            disabled={loading}
          />
          <Label htmlFor="isRecurring" className="text-sm font-medium">
            Recurring Event
          </Label>
        </div>
        {formData.isRecurring && (
          <div className="space-y-2 pl-6">
            <Label htmlFor="recurrencePattern" className="text-sm">Repeat</Label>
            <div className="flex gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map(pattern => (
                <Button
                  key={pattern}
                  variant={formData.recurrencePattern === pattern ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, recurrencePattern: pattern }))}
                  disabled={loading}
                  className="flex-1 text-xs"
                >
                  {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
        <h4 className="font-semibold flex items-center gap-2">
          🔔 Notifications
        </h4>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="notifyParticipants"
              checked={formData.notifyParticipants}
              onChange={(e) => handleCheckboxChange('notifyParticipants', e.target.checked)}
              disabled={loading}
            />
            <Label htmlFor="notifyParticipants" className="text-sm">
              Notify participants
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="sendReminders"
              checked={formData.sendReminders}
              onChange={(e) => handleCheckboxChange('sendReminders', e.target.checked)}
              disabled={loading}
            />
            <Label htmlFor="sendReminders" className="text-sm">
              Send email reminders
            </Label>
          </div>
          
          {formData.sendReminders && (
            <div className="space-y-2 pl-6">
              <Label htmlFor="reminderTime" className="text-sm">Reminder Time</Label>
              <Input
                id="reminderTime"
                type="number"
                value={formData.reminderTime}
                onChange={(e) => setFormData(prev => ({ ...prev, reminderTime: parseInt(e.target.value) || 30 }))}
                min={5}
                max={1440}
                disabled={loading || !formData.sendReminders}
                className="w-24"
              />
              <p className="text-xs text-muted-foreground">
                Send reminder {formData.reminderTime} minutes before event
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Registration & Capacity */}
      <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
        <h4 className="font-semibold flex items-center gap-2">
          📝 Registration & Capacity
        </h4>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="requireRegistration"
              checked={formData.requireRegistration}
              onChange={(e) => handleCheckboxChange('requireRegistration', e.target.checked)}
              disabled={loading}
            />
            <Label htmlFor="requireRegistration" className="text-sm">
              Require registration
            </Label>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="maxParticipants" className="text-sm">Max Participants</Label>
            <Input
              id="maxParticipants"
              type="number"
              value={formData.maxParticipants}
              onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) || 50 }))}
              min={1}
              max={1000}
              disabled={loading}
              className="w-24"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" disabled={loading || !isFormValid}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {existingEvent ? 'Updating Event...' : 'Scheduling Event...'}
            </>
          ) : (
            existingEvent ? 'Update Event' : 'Schedule Event'
          )}
        </Button>
        {onCancel && (
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
            className="flex-1"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
