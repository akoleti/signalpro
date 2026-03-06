import {
  parseEntry,
  parseExit,
  parseExpirationDate,
  parsePrice,
  parseExitResult,
  validateTradeMatch,
} from '@/lib/parser'
import Decimal from 'decimal.js'

describe('Trade Signal Parser', () => {
  describe('parseExpirationDate', () => {
    it('should parse date in "06 MAR 26" format', () => {
      const date = parseExpirationDate('06 MAR 26')
      expect(date).toBeTruthy()
      expect(date?.getFullYear()).toBe(2026)
      expect(date?.getMonth()).toBe(2) // March (0-indexed)
      expect(date?.getDate()).toBe(6)
    })

    it('should parse date without spaces', () => {
      const date = parseExpirationDate('06MAR26')
      expect(date).toBeTruthy()
      expect(date?.getFullYear()).toBe(2026)
    })

    it('should parse date in MM/DD/YY format', () => {
      const date = parseExpirationDate('03/06/26')
      expect(date).toBeTruthy()
      expect(date?.getFullYear()).toBe(2026)
      expect(date?.getMonth()).toBe(2) // March
      expect(date?.getDate()).toBe(6)
    })

    it('should return null for invalid date', () => {
      const date = parseExpirationDate('invalid date')
      expect(date).toBeNull()
    })
  })

  describe('parsePrice', () => {
    it('should parse price with dollar sign', () => {
      const price = parsePrice('$9.50')
      expect(price).toBeTruthy()
      expect(price?.toString()).toBe('9.50')
    })

    it('should parse price without dollar sign', () => {
      const price = parsePrice('0.08')
      expect(price).toBeTruthy()
      expect(price?.toString()).toBe('0.08')
    })

    it('should return null for invalid price', () => {
      const price = parsePrice('invalid')
      expect(price).toBeNull()
    })

    it('should reject negative prices', () => {
      const price = parsePrice('-5.00')
      expect(price).toBeNull()
    })
  })

  describe('parseExitResult', () => {
    it('should parse GAINER result', () => {
      const result = parseExitResult('100% GAINER')
      expect(result).toBe('GAINER')
    })

    it('should parse LOSS result', () => {
      const result = parseExitResult('LOSS')
      expect(result).toBe('LOSS')
    })

    it('should parse RUNNER result', () => {
      const result = parseExitResult('RUNNER')
      expect(result).toBe('RUNNER')
    })

    it('should parse BREAKEVEN result', () => {
      const result = parseExitResult('BREAKEVEN')
      expect(result).toBe('BREAKEVEN')
    })

    it('should return null for unknown result', () => {
      const result = parseExitResult('UNKNOWN')
      expect(result).toBeNull()
    })
  })

  describe('parseEntry', () => {
    it('should parse valid entry message', () => {
      const message = '$ABR 06 MAR 26 $9 CALL $0.08 INSIDE BAR + GAP FILL 25 CONTRACTS'
      const entry = parseEntry(message)
      expect(entry).toBeTruthy()
      expect(entry?.ticker).toBe('ABR')
      expect(entry?.strikePrice.toString()).toBe('9')
      expect(entry?.optionType).toBe('CALL')
      expect(entry?.entryPrice.toString()).toBe('0.08')
      expect(entry?.quantity).toBe(25)
      expect(entry?.strategy).toBe('INSIDE BAR + GAP FILL')
    })

    it('should parse PUT option', () => {
      const message = '$XYZ 13 MAR 26 $50 PUT $2.50 SUPPORT BOUNCE 10'
      const entry = parseEntry(message)
      expect(entry).toBeTruthy()
      expect(entry?.ticker).toBe('XYZ')
      expect(entry?.optionType).toBe('PUT')
      expect(entry?.quantity).toBe(10)
    })

    it('should handle case insensitivity', () => {
      const message = '$abr 06 mar 26 $9 call $0.08 strategy 25'
      const entry = parseEntry(message)
      expect(entry).toBeTruthy()
      expect(entry?.ticker).toBe('ABR')
      expect(entry?.optionType).toBe('CALL')
    })

    it('should return null for invalid message', () => {
      const message = 'This is not a valid entry message'
      const entry = parseEntry(message)
      expect(entry).toBeNull()
    })

    it('should return null for zero quantity', () => {
      const message = '$ABR 06 MAR 26 $9 CALL $0.08 STRATEGY 0'
      const entry = parseEntry(message)
      expect(entry).toBeNull()
    })
  })

  describe('parseExit', () => {
    it('should parse valid exit message', () => {
      const message = '$ABR 🏠 $9 06 MAR 26 CALL 25 $0.08 ➡️ $0.16 💸 100% GAINER'
      const exit = parseExit(message)
      expect(exit).toBeTruthy()
      expect(exit?.ticker).toBe('ABR')
      expect(exit?.strikePrice.toString()).toBe('9')
      expect(exit?.optionType).toBe('CALL')
      expect(exit?.quantity).toBe(25)
      expect(exit?.exitPrice.toString()).toBe('0.16')
      expect(exit?.exitResult).toBe('GAINER')
    })

    it('should parse exit without emoji', () => {
      const message = '$ABR $9 06 MAR 26 CALL 25 $0.08 to $0.16 LOSS'
      const exit = parseExit(message)
      expect(exit).toBeTruthy()
      expect(exit?.ticker).toBe('ABR')
    })

    it('should parse PUT exit', () => {
      const message = '$XYZ 🏠 $50 13 MAR 26 PUT 10 $2.50 ➡️ $1.00 💸 RUNNER'
      const exit = parseExit(message)
      expect(exit).toBeTruthy()
      expect(exit?.optionType).toBe('PUT')
      expect(exit?.exitResult).toBe('RUNNER')
    })

    it('should return null for invalid exit message', () => {
      const message = 'This is not a valid exit message'
      const exit = parseExit(message)
      expect(exit).toBeNull()
    })
  })

  describe('validateTradeMatch', () => {
    it('should validate matching entry and exit', () => {
      const entryMsg = '$ABR 06 MAR 26 $9 CALL $0.08 STRATEGY 25'
      const exitMsg = '$ABR 🏠 $9 06 MAR 26 CALL 25 $0.08 ➡️ $0.16 💸 GAINER'

      const entry = parseEntry(entryMsg)
      const exit = parseExit(exitMsg)

      if (entry && exit) {
        const isValid = validateTradeMatch(entry, exit)
        expect(isValid).toBe(true)
      }
    })

    it('should reject mismatched ticker', () => {
      const entryMsg = '$ABR 06 MAR 26 $9 CALL $0.08 STRATEGY 25'
      const exitMsg = '$XYZ 🏠 $9 06 MAR 26 CALL 25 $0.08 ➡️ $0.16 💸 GAINER'

      const entry = parseEntry(entryMsg)
      const exit = parseExit(exitMsg)

      if (entry && exit) {
        const isValid = validateTradeMatch(entry, exit)
        expect(isValid).toBe(false)
      }
    })

    it('should reject mismatched quantity', () => {
      const entryMsg = '$ABR 06 MAR 26 $9 CALL $0.08 STRATEGY 25'
      const exitMsg = '$ABR 🏠 $9 06 MAR 26 CALL 50 $0.08 ➡️ $0.16 💸 GAINER'

      const entry = parseEntry(entryMsg)
      const exit = parseExit(exitMsg)

      if (entry && exit) {
        const isValid = validateTradeMatch(entry, exit)
        expect(isValid).toBe(false)
      }
    })
  })
})
