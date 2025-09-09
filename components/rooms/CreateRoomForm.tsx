'use client'

import { useState } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar } from '@/components/ui/calendar'
import { Loader2 } from 'lucide-react'
import { DateRange } from 'react-day-picker'
import { useRoom } from '@/hooks/useRoom'

export interface CreateRoomData {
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
}

interface CreateRoomFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export default function CreateRoomForm({ onSuccess, onCancel }: CreateRoomFormProps) {
  const [formData, setFormData] = useState<CreateRoomData>({
    name: '',
    description: '',
    isPublic: true,
    password: '',
    maxParticipants: 50,
    startDate: undefined,
    endDate: undefined,
    allowRecording: false,
    enableChat: true,
    enableModeration: true
  })
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  })
  const { createRoom } = useRoom()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const roomData = {
        ...formData,
        startDate: dateRange.from,
        endDate: dateRange.to
      }

      await createRoom(roomData)
      toast({
        title: "Room created successfully",
        description: `Room "${roomData.name}" has been created.`
      })
      
      if (onSuccess) onSuccess()
      // Reset form
      setFormData({
        name: '',
        description: '',
        isPublic: true,
        password: '',
        maxParticipants: 50,
        startDate: undefined,
        endDate: undefined,
        allowRecording: false,
        enableChat: true,
        enableModeration: true
      })
      setDateRange({ from: undefined, to: undefined })
    } catch (error) {
      console.error('Failed to create room:', error)
      toast({
        title: "Failed to create room",
        description: "Please check your input and try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCheckboxChange = (field: keyof CreateRoomData) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const handlePublicChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      isPublic: checked,
      password: checked ? '' : prev.password
    }))
  }

  const handleCalendarSelect = (range: DateRange | undefined) => {
    if (range) {
      setDateRange({
        from: range.from,
        to: range.to
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
      {/* Room Name */}
      <div className="space-y-2">
        <Label htmlFor="roomName">Room Name *</Label>
        <Input
          id="roomName"
          type="text"
          placeholder="Enter room name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          required
          disabled={loading}
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Room description (optional)"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          disabled={loading}
          rows={3}
        />
      </div>

      {/* Visibility */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="isPublic"
            checked={formData.isPublic}
            onChange={(e) => handlePublicChange(e.target.checked)}
            disabled={loading}
          />
          <Label htmlFor="isPublic" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Public Room
          </Label>
        </div>
        {!formData.isPublic && (
          <Input
            type="password"
            placeholder="Room password"
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
            disabled={loading || formData.isPublic}
          />
        )}
      </div>

      {/* Date Range */}
      <div className="space-y-2">
        <Label>Schedule (optional)</Label>
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={handleCalendarSelect}
          numberOfMonths={2}
          disabled={loading}
          className="rounded-md border"
        />
        {dateRange.from && !dateRange.to && (
          <p className="text-sm text-muted-foreground">
            Select end date or click on a date after the start date.
          </p>
        )}
      </div>

      {/* Advanced Settings */}
      <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
        <h4 className="font-semibold">Advanced Settings</h4>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="allowRecording"
              checked={formData.allowRecording}
              onChange={(e) => handleCheckboxChange('allowRecording' as keyof CreateRoomData)}
              disabled={loading}
            />
            <Label htmlFor="allowRecording" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Allow Recording
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="enableChat"
              checked={formData.enableChat}
              onChange={(e) => handleCheckboxChange('enableChat' as keyof CreateRoomData)}
              disabled={loading}
            />
            <Label htmlFor="enableChat" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Enable Chat
            </Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="enableModeration"
              checked={formData.enableModeration}
              onChange={(e) => handleCheckboxChange('enableModeration' as keyof CreateRoomData)}
              disabled={loading}
            />
            <Label htmlFor="enableModeration" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Enable Moderation
            </Label>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxParticipants" className="text-sm">Max Participants</Label>
          <Input
            id="maxParticipants"
            type="number"
            min={1}
            max={1000}
            value={formData.maxParticipants}
            onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) || 50 }))}
            disabled={loading}
            className="w-24"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" disabled={loading || !formData.name.trim()}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Room...
            </>
          ) : (
            'Create Room'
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
