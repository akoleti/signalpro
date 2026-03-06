import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  extractTokenFromHeader,
  registerSchema,
  loginSchema,
} from '@/lib/auth'

describe('Auth Utilities', () => {
  describe('Password hashing and verification', () => {
    it('should hash a password', async () => {
      const password = 'TestPassword123'
      const hash = await hashPassword(password)
      expect(hash).not.toBe(password)
      expect(hash.length).toBeGreaterThan(10)
    })

    it('should verify correct password', async () => {
      const password = 'TestPassword123'
      const hash = await hashPassword(password)
      const isValid = await verifyPassword(password, hash)
      expect(isValid).toBe(true)
    })

    it('should reject incorrect password', async () => {
      const password = 'TestPassword123'
      const hash = await hashPassword(password)
      const isValid = await verifyPassword('WrongPassword456', hash)
      expect(isValid).toBe(false)
    })
  })

  describe('JWT Token generation and verification', () => {
    it('should generate access token', () => {
      const token = generateAccessToken('user-123', 'user@example.com', 'SUBSCRIBER')
      expect(token).toBeTruthy()
      expect(token.split('.').length).toBe(3) // JWT format: header.payload.signature
    })

    it('should generate refresh token', () => {
      const token = generateRefreshToken('user-123')
      expect(token).toBeTruthy()
      expect(token.split('.').length).toBe(3)
    })

    it('should verify valid access token', () => {
      const token = generateAccessToken('user-123', 'user@example.com', 'SUBSCRIBER')
      const payload = verifyAccessToken(token)
      expect(payload).toBeTruthy()
      expect(payload?.userId).toBe('user-123')
      expect(payload?.email).toBe('user@example.com')
    })

    it('should reject invalid access token', () => {
      const payload = verifyAccessToken('invalid.token.here')
      expect(payload).toBeNull()
    })

    it('should verify valid refresh token', () => {
      const token = generateRefreshToken('user-123')
      const payload = verifyRefreshToken(token)
      expect(payload).toBeTruthy()
      expect(payload?.userId).toBe('user-123')
    })

    it('should reject invalid refresh token', () => {
      const payload = verifyRefreshToken('invalid.token.here')
      expect(payload).toBeNull()
    })
  })

  describe('Token extraction from header', () => {
    it('should extract token from Bearer header', () => {
      const header = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'
      const token = extractTokenFromHeader(header)
      expect(token).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')
    })

    it('should return null for invalid header', () => {
      const token = extractTokenFromHeader('InvalidHeader')
      expect(token).toBeNull()
    })

    it('should return null for null header', () => {
      const token = extractTokenFromHeader(null)
      expect(token).toBeNull()
    })
  })

  describe('Zod Schemas', () => {
    it('should validate correct registration input', () => {
      const input = {
        email: 'user@example.com',
        password: 'ValidPassword123',
        name: 'John Doe',
      }
      const result = registerSchema.safeParse(input)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const input = {
        email: 'invalid-email',
        password: 'ValidPassword123',
        name: 'John Doe',
      }
      const result = registerSchema.safeParse(input)
      expect(result.success).toBe(false)
    })

    it('should reject short password', () => {
      const input = {
        email: 'user@example.com',
        password: 'short123',
        name: 'John Doe',
      }
      const result = registerSchema.safeParse(input)
      expect(result.success).toBe(false)
    })

    it('should validate correct login input', () => {
      const input = {
        email: 'user@example.com',
        password: 'ValidPassword123',
      }
      const result = loginSchema.safeParse(input)
      expect(result.success).toBe(true)
    })
  })
})
