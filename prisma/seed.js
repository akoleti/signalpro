const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: 'test@signalpro.local' },
    update: {},
    create: {
      email: 'test@signalpro.local',
      password: await bcrypt.hash('TestPass123', 12),
      name: 'Test User',
      role: 'SUBSCRIBER',
      subscriptionTier: 'free',
    },
  });

  console.log('✅ Test user created:', user.email);

  // Create exit strategies
  const strategies = await Promise.all([
    prisma.exitStrategy.upsert({
      where: { userId_strategyName: { userId: user.id, strategyName: 'INSIDE BAR' } },
      update: {},
      create: {
        userId: user.id,
        strategyName: 'INSIDE BAR',
        description: 'Trading inside bar pattern with gap fill',
        targetProfitPercent: 50,
        stopLossPercent: -10,
        riskPerTradePercent: 2,
      },
    }),
    prisma.exitStrategy.upsert({
      where: { userId_strategyName: { userId: user.id, strategyName: 'GAP FILL PLAY' } },
      update: {},
      create: {
        userId: user.id,
        strategyName: 'GAP FILL PLAY',
        description: 'Trading gap fill patterns',
        targetProfitPercent: 75,
        stopLossPercent: -15,
        riskPerTradePercent: 2,
      },
    }),
    prisma.exitStrategy.upsert({
      where: { userId_strategyName: { userId: user.id, strategyName: 'SECTOR STRENGTH' } },
      update: {},
      create: {
        userId: user.id,
        strategyName: 'SECTOR STRENGTH',
        description: 'Trading based on sector strength signals',
        targetProfitPercent: 100,
        stopLossPercent: -20,
        riskPerTradePercent: 3,
      },
    }),
  ]);

  console.log('✅ Exit strategies created:', strategies.length);

  // Create sample trades
  const trades = await Promise.all([
    prisma.trade.upsert({
      where: { discordMessageId: 'sample-1' },
      update: {},
      create: {
        userId: user.id,
        channelId: 'channel-1',
        discordMessageId: 'sample-1',
        ticker: 'ABR',
        expirationDate: new Date('2026-03-06'),
        strikePrice: 9,
        optionType: 'CALL',
        entryPrice: 0.08,
        entryStrategy: 'INSIDE BAR + GAP FILL PLAY',
        quantity: 25,
        mode: 'PAPER',
        status: 'ENTRY',
        rawMessage: '$ABR 06 MAR 26 $9 CALL $0.08 INSIDE BAR + GAP FILL PLAY 25 CONTRACTS',
      },
    }),
    prisma.trade.upsert({
      where: { discordMessageId: 'sample-2' },
      update: {},
      create: {
        userId: user.id,
        channelId: 'channel-1',
        discordMessageId: 'sample-2',
        ticker: 'ABNB',
        expirationDate: new Date('2026-03-06'),
        strikePrice: 138,
        optionType: 'CALL',
        entryPrice: 0.77,
        entryStrategy: 'INSIDE BAR',
        quantity: 5,
        mode: 'LIVE',
        status: 'EXITED',
        rawMessage: '$ABNB 06 Mar 26 $138 CALL $0.77 INSIDE BAR 5 Contracts',
      },
    }),
  ]);

  console.log('✅ Sample trades created:', trades.length);

  // Create sample exit for second trade
  const exit = await prisma.tradeExit.upsert({
    where: { discordMessageId: 'sample-exit-1' },
    update: {},
    create: {
      tradeId: trades[1].id,
      userId: user.id,
      channelId: 'channel-1',
      discordMessageId: 'sample-exit-1',
      exitPrice: 1.54,
      exitStrategy: 'INSIDE BAR EXIT',
      exitResult: 'GAINER',
      pnl: 38.5, // (1.54 - 0.77) * 5 * 100 (for display)
      pnlPercent: 100, // (1.54 - 0.77) / 0.77 * 100
    },
  });

  console.log('✅ Sample exit created');

  // Update trade to link exit
  await prisma.trade.update({
    where: { id: trades[1].id },
    data: { exitId: exit.id },
  });

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
