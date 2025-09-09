import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import * as crypto from 'crypto'
import { z } from 'zod'

const createJitsiRoomSchema = z.object({
  roomId: z.string(),
  userId: z.number().int().positive(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const { roomId, userId } = createJitsiRoomSchema.parse(body)

    // Verify user is owner of the room
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      select: { ownerId: true, jitsiRoomName: true, isActive: true }
    })

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    if (room.ownerId !== userId) {
      return NextResponse.json({ error: 'Only room owner can create Jitsi room' }, { status: 403 })
    }

    if (!room.isActive) {
      return NextResponse.json({ error: 'Room is inactive' }, { status: 410 })
    }

    // Check if Jitsi room already exists
    if (room.jitsiRoomName) {
      return NextResponse.json({ 
        message: 'Jitsi room already configured',
        jitsiRoomName: room.jitsiRoomName 
      })
    }

    // Generate unique Jitsi room name if not set
    const jitsiRoomName = crypto.randomUUID().replace(/-/g, '')

    // Update room with Jitsi room name
    const updatedRoom = await prisma.room.update({
      where: { id: roomId },
      data: { jitsiRoomName },
      select: {
        id: true,
        title: true,
        jitsiRoomName: true,
        isPrivate: true,
        maxParticipants: true,
        recordingEnabled: true,
        moderationEnabled: true
      }
    })

    return NextResponse.json({ 
      message: 'Jitsi room created successfully',
      room: updatedRoom,
      jitsiRoomName 
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Create Jitsi room error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
