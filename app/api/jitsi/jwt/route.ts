import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { createHmac } from 'crypto'

const JITSI_APP_ID = process.env.JITSI_APP_ID || 'your-jitsi-app-id'
const JITSI_SECRET = process.env.JITSI_SECRET || 'your-jitsi-secret'

// Jitsi JWT claims
interface JitsiClaims {
  context: {
    user: {
      id: string
      name: string
      email: string
    }
    group: string
    room: {
      active: boolean
      name: string
    }
    mod: boolean
  }
  aud: string
  iss: string
  sub: string
  exp: number
  nbf: number
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const { roomId, userId, displayName, email, isModerator } = body
    
    if (!roomId || !userId || !displayName) {
      return NextResponse.json(
        { error: 'Missing required fields: roomId, userId, displayName' },
        { status: 400 }
      )
    }

    // Jitsi JWT configuration
    const payload: JitsiClaims = {
      aud: JITSI_APP_ID,
      iss: JITSI_APP_ID,
      sub: JITSI_APP_ID,
      exp: Math.floor(Date.now() / 1000) + (60 * 60), // 1 hour validity
      nbf: Math.floor(Date.now() / 1000),
      context: {
        user: {
          id: userId,
          name: displayName,
          email: email || `${userId}@conference.local`
        },
        group: 'participant', // or 'moderator' based on isModerator
        room: {
          active: true,
          name: roomId
        },
        mod: isModerator
      }
    }

    // Generate JWT
    const token = jwt.sign(payload, JITSI_SECRET, { algorithm: 'HS256' })

    return NextResponse.json({ token })

  } catch (error) {
    console.error('JWT generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate JWT token' },
      { status: 500 }
    )
  }
}
