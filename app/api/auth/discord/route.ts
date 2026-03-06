import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken, extractTokenFromHeader } from '@/lib/auth'

export async function GET(request: NextRequest) {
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

    // Generate Discord OAuth URL
    const clientId = process.env.DISCORD_CLIENT_ID
    const redirectUri = encodeURIComponent(process.env.DISCORD_REDIRECT_URI || '')
    const scope = encodeURIComponent('identify guilds channels.read')
    const state = Buffer.from(JSON.stringify({ userId: payload.userId })).toString('base64')

    const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}`

    return NextResponse.json(
      {
        success: true,
        data: {
          authUrl: discordAuthUrl,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Discord auth init error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
