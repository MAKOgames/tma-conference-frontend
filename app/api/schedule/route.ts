import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createEventSchema = z.object({
  roomId: z.string(),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  startTime: z.string().datetime(), // ISO string
  durationMinutes: z.number().min(15).max(480).default(60),
  timezone: z.string().default('UTC'),
})

const listEventsSchema = z.object({
  userId: z.number().int().positive(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const events = await prisma.scheduledEvent.findMany({
      where: {
        room: {
          ownerId: parseInt(userId)
        }
      },
      include: {
        room: {
          select: { id: true, title: true, jitsiRoomName: true }
        }
      },
      orderBy: { startTime: 'asc' }
    })

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Get schedule error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const userId = body.userId
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Validate request body
    const validatedData = createEventSchema.parse(body)

    // Verify user owns the room
    const room = await prisma.room.findUnique({
      where: { id: validatedData.roomId },
      select: { ownerId: true, isActive: true }
    })

    if (!room || room.ownerId !== parseInt(userId)) {
      return NextResponse.json({ error: 'Unauthorized to create event for this room' }, { status: 403 })
    }

    if (!room.isActive) {
      return NextResponse.json({ error: 'Room is inactive' }, { status: 410 })
    }

    const event = await prisma.scheduledEvent.create({
      data: {
        roomId: validatedData.roomId,
        title: validatedData.title,
        description: validatedData.description,
        startTime: new Date(validatedData.startTime),
        durationMinutes: validatedData.durationMinutes,
        timezone: validatedData.timezone,
      },
      include: {
        room: {
          select: { id: true, title: true }
        }
      }
    })

    // Create subscription for owner
    await prisma.eventSubscription.create({
      data: {
        eventId: event.id,
        userId: parseInt(userId),
        notificationTime: 15
      }
    })

    return NextResponse.json({ event }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Create schedule event error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
