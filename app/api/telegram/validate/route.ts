import { NextRequest, NextResponse } from 'next/server'
import * as crypto from 'crypto'

// Temporary validation function - will be moved to lib/telegram/auth.ts
function validateTelegramInitData(initData: string) {
  try {
    // Parse initData
    const params = new URLSearchParams(initData)
    const hash = params.get('hash')
    if (!hash) return { valid: false, error: 'No hash provided' }

    // Remove hash from params
    params.delete('hash')
    
    // Create data check string
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

    // Get bot token from env (will be configured later)
    const botToken = process.env.TELEGRAM_BOT_TOKEN
    if (!botToken) return { valid: false, error: 'Bot token not configured' }

    // Create secret key
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest()
    
    // Calculate HMAC-SHA256
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex')
    
    // Validate hash
    if (calculatedHash !== hash) {
      return { valid: false, error: 'Invalid hash' }
    }

    // Parse user data
    const userData = {
      id: parseInt(params.get('user') || ''),
      first_name: params.get('user') ? JSON.parse(params.get('user') || '{}').first_name : undefined,
      last_name: params.get('user') ? JSON.parse(params.get('user') || '{}').last_name : undefined,
      username: params.get('user') ? JSON.parse(params.get('user') || '{}').username : undefined,
      language_code: params.get('user') ? JSON.parse(params.get('user') || '{}').language_code : undefined,
      is_premium: params.get('user') ? JSON.parse(params.get('user') || '{}').is_premium : false,
    }

    return { valid: true, userData }
  } catch (error) {
    return { valid: false, error: 'Validation failed' }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { initData } = body

    if (!initData) {
      return NextResponse.json({ error: 'InitData is required' }, { status: 400 })
    }

    const validationResult = validateTelegramInitData(initData)
    
    if (!validationResult.valid) {
      return NextResponse.json({ error: validationResult.error || 'Invalid InitData' }, { status: 401 })
    }

    // Create or get user from database
    const userData = validationResult.userData
    
    // TODO: Implement user creation/update in database
    // const user = await createOrUpdateUser(userData)

    return NextResponse.json({ 
      valid: true, 
      user: userData 
      // userId: user.id 
    })
  } catch (error) {
    console.error('Telegram validation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
