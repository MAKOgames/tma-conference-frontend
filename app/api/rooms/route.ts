import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        creator: true,
        participants: true
      }
    })

    return NextResponse.json(rooms)
  } catch (error) {
    console.error('Failed to fetch rooms:', error)
    return NextResponse.json(
      { error: 'Failed to fetch rooms' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const room = await prisma.room.create({
      data: {
        name: body.name,
        description: body.description,
        isPublic: body.isPublic,
        password: body.password,
        maxParticipants: body.maxParticipants,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        allowRecording: body.allowRecording,
        enableChat: body.enableChat,
        enableModeration: body.enableModeration,
        creatorId: body.creatorId || 'system',
        createdAt: new Date()
      },
      include: {
        creator: true
      }
    })

    return NextResponse.json(room, { status: 201 })
  } catch (error) {
    console.error('Failed to create room:', error)
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 }
    )
  }
}
