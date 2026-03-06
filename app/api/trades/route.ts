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

    // Get mode filter from query
    const mode = request.nextUrl.searchParams.get('mode') || 'PAPER'
    const status = request.nextUrl.searchParams.get('status') || undefined

    // Get trades for user
    const trades = await db.trade.findMany({
      where: {
        userId: payload.userId,
        mode: mode as 'PAPER' | 'LIVE',
        ...(status && { status: status as 'ENTRY' | 'EXITED' | 'CANCELED' }),
      },
      include: {
        exit: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: trades,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get trades error:', error)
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

    // Create trade
    const trade = await db.trade.create({
      data: {
        userId: payload.userId,
        channelId: body.channelId,
        discordMessageId: body.discordMessageId,
        ticker: body.ticker,
        expirationDate: new Date(body.expirationDate),
        strikePrice: body.strikePrice,
        optionType: body.optionType,
        entryPrice: body.entryPrice,
        entryStrategy: body.entryStrategy,
        quantity: body.quantity,
        mode: body.mode || 'PAPER',
        rawMessage: body.rawMessage,
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: trade,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create trade error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
