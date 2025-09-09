import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const subscribeSchema = z.object({
  eventId: z.string(),
  userId: z.number().int().positive(),
  notificationTime: z.number().min(5).max(60).default(15),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const { eventId, userId, notificationTime } = subscribeSchema.parse(body)

    // Get event details
    const event = await prisma.scheduledEvent.findUnique({
      where: { id: eventId },
      include: {
        room: {
          select: { ownerId: true, isActive: true }
        }
      }
    })

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    if (!event.room.isActive) {
      return NextResponse.json({ error: 'Event room is inactive' }, { status: 410 })
    }

    // Check if event has started (no subscriptions after start)
    if (new Date(event.startTime) < new Date()) {
      return NextResponse.json({ error: 'Cannot subscribe to past events' }, { status: 400 })
    }

    // Check if user is already subscribed
    const existingSubscription = await prisma.eventSubscription.findFirst({
      where: {
        eventId,
        userId
      }
    })

    if (existingSubscription) {
      // Update existing subscription
      const updatedSubscription = await prisma.eventSubscription.update({
        where: { id: existingSubscription.id },
        data: { notificationTime },
      })

      return NextResponse.json({ 
        message: 'Subscription updated',
        subscription: updatedSubscription 
      })
    }

    // Create new subscription
    const subscription = await prisma.eventSubscription.create({
      data: {
        eventId,
        userId,
        notificationTime
      },
      include: {
        event: {
          select: { id: true, title: true, startTime: true }
        },
        user: {
          select: { id: true, telegramId: true, firstName: true }
        }
      }
    })

    return NextResponse.json({ 
      message: 'Subscribed successfully',
      subscription 
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Subscribe to event error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
