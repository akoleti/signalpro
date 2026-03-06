import { z } from 'zod'
import Decimal from 'decimal.js'

// Zod schemas for parsed data
export const parsedEntrySchema = z.object({
  ticker: z.string().min(1).max(10),
  expirationDate: z.date(),
  strikePrice: z.instanceof(Decimal),
  optionType: z.enum(['CALL', 'PUT']),
  entryPrice: z.instanceof(Decimal),
  strategy: z.string(),
  quantity: z.number().int().positive(),
})

export const parsedExitSchema = z.object({
  ticker: z.string().min(1).max(10),
  strikePrice: z.instanceof(Decimal),
  expirationDate: z.date(),
  optionType: z.enum(['CALL', 'PUT']),
  exitPrice: z.instanceof(Decimal),
  exitResult: z.enum(['GAINER', 'BREAKEVEN', 'LOSS', 'RUNNER', 'MAJORITY_EXIT']),
  quantity: z.number().int().positive(),
})

export type ParsedEntry = z.infer<typeof parsedEntrySchema>
export type ParsedExit = z.infer<typeof parsedExitSchema>

// Helper to parse date strings like "06 MAR 26" or "06MAR26"
export function parseExpirationDate(dateStr: string): Date | null {
  const months: Record<string, number> = {
    JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
    JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
  }

  // Try different date formats
  const patterns = [
    /(\d{1,2})\s*([A-Z]{3})\s*(\d{2})/i, // 06 MAR 26 or 06MAR26
    /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/, // 03/06/26
    /(\d{2,4})-(\d{1,2})-(\d{1,2})/, // 2026-03-06
  ]

  for (const pattern of patterns) {
    const match = dateStr.match(pattern)
    if (match) {
      if (pattern === patterns[0]) {
        // Date Month Year format
        const day = parseInt(match[1])
        const month = months[match[2].toUpperCase()]
        let year = parseInt(match[3])

        // Handle 2-digit years
        if (year < 50) year += 2000
        else if (year < 100) year += 1900

        return new Date(year, month, day)
      }

      if (pattern === patterns[1]) {
        // MM/DD/YY format
        const month = parseInt(match[1])
        const day = parseInt(match[2])
        let year = parseInt(match[3])

        if (year < 50) year += 2000
        else if (year < 100) year += 1900

        return new Date(year, month - 1, day)
      }

      if (pattern === patterns[2]) {
        // YYYY-MM-DD format
        const year = parseInt(match[1])
        const month = parseInt(match[2])
        const day = parseInt(match[3])

        return new Date(year, month - 1, day)
      }
    }
  }

  return null
}

// Helper to parse price with dollar sign
export function parsePrice(priceStr: string): Decimal | null {
  try {
    // Remove $ and any whitespace
    const cleaned = priceStr.replace(/[$\s]/g, '')
    const price = new Decimal(cleaned)

    if (price.isNaN() || price.isNegative()) {
      return null
    }

    return price
  } catch {
    return null
  }
}

// Helper to extract exit result
export function parseExitResult(
  resultStr: string
): 'GAINER' | 'BREAKEVEN' | 'LOSS' | 'RUNNER' | 'MAJORITY_EXIT' | null {
  const lowerStr = resultStr.toLowerCase()

  if (lowerStr.includes('gainer') || lowerStr.includes('%')) {
    return 'GAINER'
  }
  if (lowerStr.includes('breakeven') || lowerStr.includes('even')) {
    return 'BREAKEVEN'
  }
  if (lowerStr.includes('loss')) {
    return 'LOSS'
  }
  if (lowerStr.includes('runner')) {
    return 'RUNNER'
  }
  if (lowerStr.includes('majority')) {
    return 'MAJORITY_EXIT'
  }

  return null
}

/**
 * Parse entry signal message
 * Format: $TICKER DATE STRIKE CALL/PUT PRICE STRATEGY QUANTITY [CONTRACTS]
 * Example: $ABR 06 MAR 26 $9 CALL $0.08 INSIDE BAR + GAP FILL PLAY 25 CONTRACTS
 */
export function parseEntry(message: string): ParsedEntry | null {
  try {
    // Match: $TICKER DATE MONTH YEAR STRIKE CALL/PUT PRICE STRATEGY... QTY [CONTRACTS]
    const pattern =
      /\$([A-Z0-9]+)\s+(\d{1,2}\s+[A-Z]{3}\s+\d{2,4})\s+\$?([\d.]+)\s+(CALL|PUT)\s+\$?([\d.]+)\s+(.*?)\s+(\d+)(?:\s+CONTRACTS)?/i

    const match = message.match(pattern)
    if (!match) {
      return null
    }

    const ticker = match[1]
    const dateStr = match[2]
    const strikeStr = match[3]
    const optionType = match[4].toUpperCase() as 'CALL' | 'PUT'
    const priceStr = match[5]
    const strategy = match[6].trim()
    const quantity = parseInt(match[7])

    // Parse components
    const expirationDate = parseExpirationDate(dateStr)
    if (!expirationDate) return null

    const strikePrice = parsePrice(`$${strikeStr}`)
    if (!strikePrice) return null

    const entryPrice = parsePrice(`$${priceStr}`)
    if (!entryPrice) return null

    if (quantity <= 0) return null

    return {
      ticker,
      expirationDate,
      strikePrice,
      optionType,
      entryPrice,
      strategy,
      quantity,
    }
  } catch (error) {
    console.error('Entry parse error:', error)
    return null
  }
}

/**
 * Parse exit signal message
 * Format: $TICKER 🏠 STRIKE DATE CALL/PUT QTY ENTRY ➡️ EXIT 💸 RESULT
 * Example: $ABR 🏠 $9 06 MAR 26 CALL 25 $0.08 ➡️ $0.16 💸 100% GAINER
 */
export function parseExit(message: string): ParsedExit | null {
  try {
    // Match: $TICKER 🏠 STRIKE DATE CALL/PUT QTY ENTRY ➡️ EXIT 💸 RESULT
    // The arrows and emoji might be optional
    const pattern =
      /\$([A-Z0-9]+)\s*[🏠]?\s*\$?([\d.]+)\s+(\d{1,2}\s+[A-Z]{3}\s+\d{2,4})\s+(CALL|PUT)\s+(\d+)\s+\$?([\d.]+)\s*(?:➡️|-|to)\s*\$?([\d.]+)\s*(?:💸)?\s*(.*)/i

    const match = message.match(pattern)
    if (!match) {
      return null
    }

    const ticker = match[1]
    const strikeStr = match[2]
    const dateStr = match[3]
    const optionType = match[4].toUpperCase() as 'CALL' | 'PUT'
    const quantity = parseInt(match[5])
    const entryStr = match[6]
    const exitStr = match[7]
    const resultStr = match[8].trim()

    // Parse components
    const expirationDate = parseExpirationDate(dateStr)
    if (!expirationDate) return null

    const strikePrice = parsePrice(`$${strikeStr}`)
    if (!strikePrice) return null

    const exitPrice = parsePrice(`$${exitStr}`)
    if (!exitPrice) return null

    const exitResult = parseExitResult(resultStr)
    if (!exitResult) return null

    if (quantity <= 0) return null

    return {
      ticker,
      strikePrice,
      expirationDate,
      optionType,
      exitPrice,
      exitResult,
      quantity,
    }
  } catch (error) {
    console.error('Exit parse error:', error)
    return null
  }
}

/**
 * Validate if entry and exit match
 */
export function validateTradeMatch(entry: ParsedEntry, exit: ParsedExit): boolean {
  return (
    entry.ticker === exit.ticker &&
    entry.strikePrice.equals(exit.strikePrice) &&
    entry.optionType === exit.optionType &&
    entry.expirationDate.getTime() === exit.expirationDate.getTime() &&
    entry.quantity === exit.quantity
  )
}
