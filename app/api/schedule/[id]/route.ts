import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateEventSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  startTime: z.string().datetime().optional(),
  durationMinutes: z.number().min(15).max(480).optional(),
  timezone: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const event = await prisma.scheduledEvent.findUnique({
      where: { id },
      include: {
        room: {
          select: { id: true, title: true, jitsiRoomName: true, ownerId: true }
        },
        subscriptions: {
          where: { userId: parseInt(userId) }
        }
      }
    })

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    // Check if user owns the room or has subscription
    const roomOwnerId = event.room.ownerId
    const hasSubscription = event.subscriptions.length > 0

    if (roomOwnerId !== parseInt(userId) && !hasSubscription) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json({ event })
  } catch (error) {
    console.error('Get event error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const userId = body.userId
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Check if user owns the room
    const event = await prisma.scheduledEvent.findUnique({
      where: { id },
      include: {
        room: {
          select: { ownerId: true }
        }
      }
    })

    if (!event || event.room.ownerId !== parseInt(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Validate request body
    const validatedData = updateEventSchema.parse(body)

    const updatedEvent = await prisma.scheduledEvent.update({
      where: { id },
      data: {
        title: validatedData.title,
        description: validatedData.description,
        startTime: validatedData.startTime ? new Date(validatedData.startTime) : undefined,
        durationMinutes: validatedData.durationMinutes,
        timezone: validatedData.timezone,
      },
      include: {
        room: {
          select: { id: true, title: true }
        }
      }
    })

    return NextResponse.json({ event: updatedEvent })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Update event error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Check if user owns the room
    const event = await prisma.scheduledEvent.findUnique({
      where: { id },
      include: {
        room: {
          select: { ownerId: true }
        }
      }
    })

    if (!event || event.room.ownerId !== parseInt(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Delete event and subscriptions
    await prisma.eventSubscription.deleteMany({
      where: { eventId: id }
    })

    await prisma.scheduledEvent.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Event deleted successfully' })
  } catch (error) {
    console.error('Delete event error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
