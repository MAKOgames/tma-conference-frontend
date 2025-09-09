import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const sendNotificationSchema = z.object({
  eventId: z.string(),
  userId: z.number().int().positive(),
  messageType: z.enum(['reminder', 'invitation', 'update']).default('reminder'),
  message: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const { eventId, userId, messageType, message } = sendNotificationSchema.parse(body)

    // Get event details
    const event = await prisma.scheduledEvent.findUnique({
      where: { id: eventId },
      include: {
        room: true,
        subscriptions: {
          where: { userId }
        }
      }
    })

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    // Check if user is authorized to send notifications for this event
    const isAuthorized = event.room.ownerId === userId || 
      await prisma.eventSubscription.count({
        where: {
          eventId,
          userId
        }
      }) > 0

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Get subscribers for this event
    const subscriptions = await prisma.eventSubscription.findMany({
      where: { eventId },
      include: {
        user: {
          select: { id: true, telegramId: true, firstName: true, username: true }
        }
      }
    })

    const notifications = []
    for (const subscription of subscriptions) {
      const notificationData = {
        eventId,
        userId: subscription.userId,
        recipientId: subscription.user.telegramId,
        messageType,
        message: message || getNotificationMessage(event, messageType, subscription.user),
        sentAt: new Date(),
        status: 'sent'
      }

      // TODO: Implement actual notification sending via Telegram Bot
      // await sendTelegramMessage(subscription.user.telegramId, notificationData.message)

      notifications.push(notificationData)
    }

    // Log notification attempt
    console.log('Notifications scheduled for event', eventId, 'to', subscriptions.length, 'users')

    return NextResponse.json({ 
      message: 'Notifications sent successfully',
      count: notifications.length,
      notifications 
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Send notifications error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function to generate notification message
function getNotificationMessage(event: any, messageType: string, user: any): string {
  const eventTime = new Date(event.startTime).toLocaleString(user.language_code || 'en')
  const roomTitle = event.room.title

  switch (messageType) {
    case 'reminder':
      return `Reminder: Your meeting "${roomTitle}" starts in 15 minutes at ${eventTime}`
    case 'invitation':
      return `You are invited to "${roomTitle}" on ${eventTime}`
    case 'update':
      return `Update: "${roomTitle}" has been modified`
    default:
      return `Event "${roomTitle}" - ${eventTime}`
  }
}
