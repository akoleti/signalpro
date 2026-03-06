import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAccessToken, extractTokenFromHeader } from '@/lib/auth'
import { encrypt } from '@/lib/encryption'

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyAccessToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      )
    }

    const body = await request.json()

    if (!body.apiKey || !body.apiSecret) {
      return NextResponse.json(
        { success: false, error: 'API key and secret required' },
        { status: 400 }
      )
    }

    // Encrypt credentials
    const encryptedApiKey = encrypt(body.apiKey)
    const encryptedApiSecret = encrypt(body.apiSecret)

    // Upsert Alpaca credentials
    const credential = await db.alpacaCredential.upsert({
      where: { userId: payload.userId },
      create: {
        userId: payload.userId,
        apiKey: encryptedApiKey,
        apiSecret: encryptedApiSecret,
        mode: body.mode || 'paper',
      },
      update: {
        apiKey: encryptedApiKey,
        apiSecret: encryptedApiSecret,
        mode: body.mode || 'paper',
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          id: credential.id,
          mode: credential.mode,
          isVerified: credential.isVerified,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Save Alpaca credentials error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
