import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { encrypt } from '@/lib/encryption'

interface DiscordTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token: string
  scope: string
}

interface DiscordUser {
  id: string
  username: string
  discriminator: string
  email?: string
}

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get('code')
    const state = request.nextUrl.searchParams.get('state')

    if (!code || !state) {
      return NextResponse.redirect(new URL('/dashboard/settings?error=invalid_state', request.url))
    }

    // Decode state to get userId
    let userId: string
    try {
      const decodedState = JSON.parse(Buffer.from(state, 'base64').toString('utf-8'))
      userId = decodedState.userId
    } catch {
      return NextResponse.redirect(new URL('/dashboard/settings?error=invalid_state', request.url))
    }

    // Exchange code for token
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID || '',
        client_secret: process.env.DISCORD_CLIENT_SECRET || '',
        code,
        grant_type: 'authorization_code',
        redirect_uri: process.env.DISCORD_REDIRECT_URI || '',
      }).toString(),
    })

    if (!tokenResponse.ok) {
      console.error('Discord token exchange failed:', await tokenResponse.text())
      return NextResponse.redirect(
        new URL('/dashboard/settings?error=token_exchange_failed', request.url)
      )
    }

    const tokens = (await tokenResponse.json()) as DiscordTokenResponse

    // Get Discord user info
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: {
        authorization: `Bearer ${tokens.access_token}`,
      },
    })

    if (!userResponse.ok) {
      console.error('Discord user fetch failed:', await userResponse.text())
      return NextResponse.redirect(new URL('/dashboard/settings?error=user_fetch_failed', request.url))
    }

    const discordUser = (await userResponse.json()) as DiscordUser

    // Upsert Discord account
    const expiresAt = new Date()
    expiresAt.setSeconds(expiresAt.getSeconds() + tokens.expires_in)

    await db.discordAccount.upsert({
      where: { userId },
      create: {
        userId,
        discordId: discordUser.id,
        discordUsername: discordUser.username,
        accessToken: encrypt(tokens.access_token),
        refreshToken: encrypt(tokens.refresh_token),
        expiresAt,
      },
      update: {
        discordId: discordUser.id,
        discordUsername: discordUser.username,
        accessToken: encrypt(tokens.access_token),
        refreshToken: encrypt(tokens.refresh_token),
        expiresAt,
      },
    })

    return NextResponse.redirect(
      new URL('/dashboard/settings?success=discord_connected', request.url)
    )
  } catch (error) {
    console.error('Discord callback error:', error)
    return NextResponse.redirect(new URL('/dashboard/settings?error=callback_error', request.url))
  }
}
