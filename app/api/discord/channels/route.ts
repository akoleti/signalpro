import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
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

    // Get subscribed channels for user
    const channels = await db.channelSubscription.findMany({
      where: {
        userId: payload.userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: channels,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get channels error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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

    // Check if already subscribed
    const existing = await db.channelSubscription.findUnique({
      where: {
        discordChannelId: body.discordChannelId,
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Already subscribed to this channel' },
        { status: 400 }
      )
    }

    // Subscribe to channel
    const subscription = await db.channelSubscription.create({
      data: {
        userId: payload.userId,
        discordServerId: body.discordServerId,
        discordChannelId: body.discordChannelId,
        channelName: body.channelName,
        enabled: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: subscription,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Subscribe channel error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
