import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const { roomId, userId, password } = body

    if (!roomId || !userId) {
      return NextResponse.json(
        { error: 'Room ID and user ID are required' },
        { status: 400 }
      )
    }

    // Check if room exists
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { participants: true }
    })

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      )
    }

    // Validate password for private rooms
    if (!room.isPublic && room.password && room.password !== password) {
      return NextResponse.json(
        { error: 'Invalid room password' },
        { status: 401 }
      )
    }

    // Check if user is already a participant
    const existingParticipant = await prisma.participant.findUnique({
      where: {
        roomId_userId: {
          roomId,
          userId
        }
      }
    })

    if (existingParticipant) {
      return NextResponse.json(
        { error: 'User already joined this room' },
        { status: 400 }
      )
    }

    // Add user to participants
    const participant = await prisma.participant.create({
      data: {
        roomId,
        userId,
        joinedAt: new Date(),
        role: 'participant'
      },
      include: {
        user: true
      }
    })

    return NextResponse.json({
      success: true,
      participant,
      room: {
        id: room.id,
        name: room.name,
        isPublic: room.isPublic,
        maxParticipants: room.maxParticipants
      }
    })
  } catch (error) {
    console.error('Failed to join room:', error)
    return NextResponse.json(
      { error: 'Failed to join room' },
      { status: 500 }
    )
  }
}
