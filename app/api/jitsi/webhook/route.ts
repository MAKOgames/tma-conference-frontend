import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const webhookSchema = z.object({
  roomId: z.string(),
  event: z.string(),
  participant: z.object({
    id: z.string(),
    displayName: z.string(),
    role: z.string().optional(),
    email: z.string().optional(),
  }).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate webhook payload
    const validatedData = webhookSchema.parse(body)

    const { roomId, event, participant } = validatedData

    // Verify webhook is from Jitsi (basic validation, in production use HMAC)
    const jitsiSecret = process.env.JITSI_WEBHOOK_SECRET
    if (jitsiSecret) {
      // TODO: Implement HMAC validation for webhook security
      // const signature = request.headers.get('x-signature') || ''
      // if (!validateWebhookSignature(body, signature)) {
      //   return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
      // }
    }

    // Log webhook event
    console.log('Jitsi webhook received:', {
      roomId,
      event,
      participantId: participant?.id,
      timestamp: new Date().toISOString()
    })

    switch (event) {
      case 'room-created':
      case 'room-joined':
        // Log room activity
        await prisma.room.updateMany({
          where: { jitsiRoomName: roomId },
          data: { updatedAt: new Date() }
        })
        break

      case 'participant-joined':
        if (participant) {
          // Update or create participant record
          await prisma.roomParticipant.upsert({
            where: {
              roomId_userId: {
                roomId,
                userId: parseInt(participant.id || '0')
              }
            },
            update: {
              joinedAt: new Date(),
              leftAt: null
            },
            create: {
              roomId,
              userId: parseInt(participant.id || '0'),
              role: participant.role || 'participant',
              joinedAt: new Date()
            }
          })
        }
        break

      case 'participant-left':
        if (participant) {
          // Update participant left time
          await prisma.roomParticipant.updateMany({
            where: {
              roomId,
              userId: parseInt(participant.id || '0'),
              leftAt: null
            },
            data: { leftAt: new Date() }
          })
        }
        break

      case 'room-ended':
        // Deactivate room if meeting ended
        await prisma.room.updateMany({
          where: { jitsiRoomName: roomId },
          data: { isActive: false }
        })
        break

      case 'endpoint-text-message':
        // Handle chat messages (if needed)
        if (participant) {
          // TODO: Save chat messages to database
          console.log('Chat message in room', roomId, 'from', participant.displayName)
        }
        break

      default:
        console.log('Unhandled Jitsi event:', event)
    }

    // Respond to Jitsi webhook
    return NextResponse.json({ status: 'received' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 })
    }
    console.error('Jitsi webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
