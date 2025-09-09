'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'
import { Settings, Users, Shield, Volume2, Video, Mic, Lock, Unlock, Calendar, Edit } from 'lucide-react'
import { useRoom } from '@/hooks/useRoom'
import { useRouter } from 'next/navigation'
import { Room } from '@/hooks/useRoom'

interface RoomSettingsProps {
  roomId: string
  onClose?: () => void
}

export default function RoomSettings({ roomId, onClose }: RoomSettingsProps) {
  const [activeTab, setActiveTab] = useState('general')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [room, setRoom] = useState<Room | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: true,
    password: '',
    maxParticipants: 50,
    enableChat: true,
    enableModeration: true,
    allowRecording: false,
    startDate: '',
    endDate: ''
  })
  const { getRoom, updateRoom } = useRoom()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    loadRoomSettings()
  }, [roomId])

  const loadRoomSettings = async () => {
    setLoading(true)
    try {
      const roomData = await getRoom(roomId)
      if (roomData) {
        setRoom(roomData)
        setFormData({
          name: roomData.name,
          description: roomData.description || '',
          isPublic: roomData.isPublic,
          password: roomData.password || '',
          maxParticipants: roomData.maxParticipants || 50,
          enableChat: roomData.enableChat || true,
          enableModeration: roomData.enableModeration || true,
          allowRecording: roomData.allowRecording || false,
          startDate: roomData.startDate ? roomData.startDate.toISOString() : '',
          endDate: roomData.endDate ? roomData.endDate.toISOString() : ''
        })
      }
    } catch (error) {
      toast({
        title: "Failed to load room settings",
        description: "Unable to fetch room information.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    if (!room) return
    
    setSaving(true)
    try {
      const updatedData = {
        ...formData,
        id: roomId,
        startDate: formData.startDate ? new Date(formData.startDate) : undefined,
        endDate: formData.endDate ? new Date(formData.endDate) : undefined
      }

      // Mock update - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const updatedRoom = { ...room, ...updatedData }
      setRoom(updatedRoom)
      
      toast({
        title: "Settings saved",
        description: "Room settings updated successfully."
      })
    } catch (error) {
      toast({
        title: "Failed to save settings",
        description: "Unable to update room settings.",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePublicToggle = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      isPublic: checked,
      password: checked ? '' : prev.password
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading room settings...</p>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Room not found</p>
        <Button onClick={loadRoomSettings} variant="link" className="mt-2">
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Room Info Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Room Settings
              </CardTitle>
              <CardDescription>
                Configure your room settings and manage participants
              </CardDescription>
            </div>
            <Badge variant="secondary" className="px-3 py-1">
              Room ID: {roomId}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Created: {new Date(room.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Owner: {room.creatorId}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">
            <Settings className="mr-2 h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="mr-2 h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="features">
            <Video className="mr-2 h-4 w-4" />
            Features
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="roomName">Room Name</Label>
                <Input
                  id="roomName"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  disabled={saving}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Room description"
                  disabled={saving}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Schedule
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate" className="text-sm">Start Date</Label>
                    <Input
                      id="startDate"
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate" className="text-sm">End Date</Label>
                    <Input
                      id="endDate"
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => handleInputChange('maxParticipants', parseInt(e.target.value) || 50)}
                  min={1}
                  max={1000}
                  disabled={saving}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Security & Access
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPublic"
                    checked={formData.isPublic}
                    onChange={(e) => handlePublicToggle(e.target.checked)}
                    disabled={saving}
                  />
                  <Label htmlFor="isPublic" className="text-sm font-medium">
                    Public Room
                  </Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Public rooms can be joined by anyone with the room ID. Private rooms require a password.
                </p>
              </div>

              {!formData.isPublic && (
                <div className="space-y-2">
                  <Label htmlFor="password">Room Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Enter room password"
                    disabled={saving || formData.isPublic}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Settings */}
        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Conference Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="enableChat"
                      checked={formData.enableChat}
                      onChange={(e) => handleInputChange('enableChat', e.target.checked)}
                      disabled={saving}
                    />
                    <Label htmlFor="enableChat" className="text-sm font-medium">
                      Enable Chat
                    </Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Allow participants to chat during the conference
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="enableModeration"
                      checked={formData.enableModeration}
                      onChange={(e) => handleInputChange('enableModeration', e.target.checked)}
                      disabled={saving}
                    />
                    <Label htmlFor="enableModeration" className="text-sm font-medium">
                      Enable Moderation
                    </Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Allow room owner to moderate participants and content
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="allowRecording"
                      checked={formData.allowRecording}
                      onChange={(e) => handleInputChange('allowRecording', e.target.checked)}
                      disabled={saving}
                    />
                    <Label htmlFor="allowRecording" className="text-sm font-medium">
                      Allow Recording
                    </Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Permit participants to record the conference session
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Settings'
          )}
        </Button>
        
        <Button 
          variant="outline" 
          onClick={onClose}
          disabled={saving}
          className="flex-1"
        >
          Close
        </Button>
      </div>
    </div>
  )
}
