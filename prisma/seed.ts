import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'
import Decimal from 'decimal.js'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting database seed...')

  // Create test users
  const hashedPassword = await bcryptjs.hash('TestPassword123', 10)

  const user1 = await prisma.user.create({
    data: {
      email: 'owner@example.com',
      password: hashedPassword,
      name: 'John Owner',
      role: 'OWNER',
      subscriptionTier: 'enterprise',
    },
  })

  const user2 = await prisma.user.create({
    data: {
      email: 'subscriber@example.com',
      password: hashedPassword,
      name: 'Jane Subscriber',
      role: 'SUBSCRIBER',
      subscriptionTier: 'pro',
    },
  })

  const user3 = await prisma.user.create({
    data: {
      email: 'free@example.com',
      password: hashedPassword,
      name: 'Bob Free',
      role: 'SUBSCRIBER',
      subscriptionTier: 'free',
    },
  })

  console.log('Created users:', [user1.email, user2.email, user3.email])

  // Create Discord channels
  const channel1 = await prisma.channelSubscription.create({
    data: {
      userId: user1.id,
      discordServerId: '123456789',
      discordChannelId: 'ch_001',
      channelName: 'trading-signals',
      enabled: true,
    },
  })

  const channel2 = await prisma.channelSubscription.create({
    data: {
      userId: user1.id,
      discordServerId: '123456789',
      discordChannelId: 'ch_002',
      channelName: 'options-alerts',
      enabled: true,
    },
  })

  const channel3 = await prisma.channelSubscription.create({
    data: {
      userId: user2.id,
      discordServerId: '987654321',
      discordChannelId: 'ch_003',
      channelName: 'swing-trades',
      enabled: true,
    },
  })

  console.log('Created channels:', [channel1.channelName, channel2.channelName, channel3.channelName])

  // Create sample trades for user1
  const trade1 = await prisma.trade.create({
    data: {
      userId: user1.id,
      channelId: channel1.id,
      discordMessageId: 'msg_001',
      ticker: 'ABR',
      expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      strikePrice: new Decimal('9.00'),
      optionType: 'CALL',
      entryPrice: new Decimal('0.08'),
      entryStrategy: 'INSIDE BAR + GAP FILL',
      quantity: 25,
      mode: 'PAPER',
      rawMessage: '$ABR 06 MAR 26 $9 CALL $0.08 INSIDE BAR + GAP FILL 25 CONTRACTS',
    },
  })

  const trade1Exit = await prisma.tradeExit.create({
    data: {
      tradeId: trade1.id,
      userId: user1.id,
      channelId: channel1.id,
      discordMessageId: 'msg_001_exit',
      exitPrice: new Decimal('0.16'),
      exitStrategy: 'PRICE TARGET',
      exitResult: 'GAINER',
      pnl: new Decimal('200.00'),
      pnlPercent: new Decimal('100.00'),
    },
  })

  // Update trade status
  await prisma.trade.update({
    where: { id: trade1.id },
    data: { status: 'EXITED', exitId: trade1Exit.id },
  })

  // Create second trade (open)
  const trade2 = await prisma.trade.create({
    data: {
      userId: user1.id,
      channelId: channel1.id,
      discordMessageId: 'msg_002',
      ticker: 'XYZ',
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      strikePrice: new Decimal('50.00'),
      optionType: 'PUT',
      entryPrice: new Decimal('2.50'),
      entryStrategy: 'SUPPORT BOUNCE',
      quantity: 10,
      mode: 'PAPER',
      rawMessage: '$XYZ 13 MAR 26 $50 PUT $2.50 SUPPORT BOUNCE 10 CONTRACTS',
    },
  })

  // Create trades for user2
  const trade3 = await prisma.trade.create({
    data: {
      userId: user2.id,
      channelId: channel3.id,
      discordMessageId: 'msg_003',
      ticker: 'AAPL',
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      strikePrice: new Decimal('150.00'),
      optionType: 'CALL',
      entryPrice: new Decimal('5.00'),
      entryStrategy: 'BREAKOUT',
      quantity: 5,
      mode: 'LIVE',
      rawMessage: '$AAPL 03 APR 26 $150 CALL $5.00 BREAKOUT 5 CONTRACTS',
    },
  })

  console.log('Created trades:', [trade1.ticker, trade2.ticker, trade3.ticker])

  // Create exit strategies
  const strategy1 = await prisma.exitStrategy.create({
    data: {
      userId: user1.id,
      strategyName: 'Quick Scalp',
      description: 'Exit at 100% profit or -20% stop loss',
      targetProfitPercent: new Decimal('100.00'),
      stopLossPercent: new Decimal('-20.00'),
      riskPerTradePercent: new Decimal('2.00'),
    },
  })

  const strategy2 = await prisma.exitStrategy.create({
    data: {
      userId: user2.id,
      strategyName: 'Swing Trade',
      description: 'Hold for 2-5 days or 50% profit',
      targetProfitPercent: new Decimal('50.00'),
      stopLossPercent: new Decimal('-15.00'),
      riskPerTradePercent: new Decimal('3.00'),
    },
  })

  console.log('Created strategies:', [strategy1.strategyName, strategy2.strategyName])

  // Create trade analytics
  await prisma.tradeAnalytics.create({
    data: {
      userId: user1.id,
      mode: 'PAPER',
      month: new Date(Date.now()),
      totalTrades: 2,
      winningTrades: 1,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: new Decimal('50.00'),
      totalPnl: new Decimal('200.00'),
      avgWin: new Decimal('200.00'),
      avgLoss: new Decimal('0.00'),
      bestTrade: new Decimal('200.00'),
      worstTrade: new Decimal('0.00'),
    },
  })

  console.log('Database seed completed!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
