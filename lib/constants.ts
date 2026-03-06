export enum UserRole {
  OWNER = 'OWNER',
  SUBSCRIBER = 'SUBSCRIBER',
}

export enum TradeMode {
  PAPER = 'PAPER',
  LIVE = 'LIVE',
}

export enum TradeStatus {
  ENTRY = 'ENTRY',
  EXITED = 'EXITED',
  CANCELED = 'CANCELED',
}

export enum OptionType {
  CALL = 'CALL',
  PUT = 'PUT',
}

export enum ExitResult {
  GAINER = 'GAINER',
  BREAKEVEN = 'BREAKEVEN',
  LOSS = 'LOSS',
  RUNNER = 'RUNNER',
  MAJORITY_EXIT = 'MAJORITY_EXIT',
}

export enum SubscriptionTier {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export const SUBSCRIPTION_LIMITS = {
  [SubscriptionTier.FREE]: {
    channels: 1,
    tradesPerMonth: 50,
    exitStrategies: 3,
    analyticsHistoryDays: 30,
  },
  [SubscriptionTier.PRO]: {
    channels: 5,
    tradesPerMonth: 2000,
    exitStrategies: 10,
    analyticsHistoryDays: 365,
  },
  [SubscriptionTier.ENTERPRISE]: {
    channels: Infinity,
    tradesPerMonth: Infinity,
    exitStrategies: Infinity,
    analyticsHistoryDays: Infinity,
  },
}
