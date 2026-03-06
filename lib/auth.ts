import jwt from 'jsonwebtoken'
import bcryptjs from 'bcryptjs'
import { z } from 'zod'

// Constants
export const JWT_EXPIRY = 15 * 60 // 15 minutes in seconds
export const JWT_REFRESH_EXPIRY = 7 * 24 * 60 * 60 // 7 days in seconds

// Zod Schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>

// JWT Payload Types
export interface AccessTokenPayload {
  userId: string
  email: string
  role: string
  iat: number
  exp: number
}

export interface RefreshTokenPayload {
  userId: string
  iat: number
  exp: number
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcryptjs.genSalt(10)
  return bcryptjs.hash(password, salt)
}

// Compare password
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(password, hash)
}

// Generate access token
export function generateAccessToken(userId: string, email: string, role: string): string {
  const payload: Omit<AccessTokenPayload, 'iat' | 'exp'> = {
    userId,
    email,
    role,
  }

  return jwt.sign(payload, process.env.JWT_SECRET || '', {
    expiresIn: JWT_EXPIRY,
  })
}

// Generate refresh token
export function generateRefreshToken(userId: string): string {
  const payload: Omit<RefreshTokenPayload, 'iat' | 'exp'> = {
    userId,
  }

  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || '', {
    expiresIn: JWT_REFRESH_EXPIRY,
  })
}

// Verify access token
export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || '')
    return decoded as AccessTokenPayload
  } catch (error) {
    return null
  }
}

// Verify refresh token
export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || '')
    return decoded as RefreshTokenPayload
  } catch (error) {
    return null
  }
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null

  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null
  }

  return parts[1]
}
