import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken, extractTokenFromHeader } from '@/lib/auth'

// Paths that don't require authentication
const publicPaths = ['/login', '/register', '/']

// Paths that require authentication
const protectedPaths = ['/dashboard']

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  // Protect dashboard paths
  if (protectedPaths.some((path) => pathname.startsWith(path))) {
    const token = request.cookies.get('accessToken')?.value
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Verify token
    const payload = verifyAccessToken(token)
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
