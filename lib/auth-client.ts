'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect, useCallback, useRef } from 'react'

export interface User {
  id: string
  email: string
  name: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  loading: boolean
  error: string | null
}

const STORAGE_KEYS = {
  USER: 'signalpro_user',
  ACCESS_TOKEN: 'signalpro_access_token',
  REFRESH_TOKEN: 'signalpro_refresh_token',
}

export function useAuth() {
  const router = useRouter()
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    loading: true,
    error: null,
  })

  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize auth from localStorage
  useEffect(() => {
    const user = localStorage.getItem(STORAGE_KEYS.USER)
    const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)

    if (user && accessToken && refreshToken) {
      setAuthState({
        user: JSON.parse(user),
        accessToken,
        refreshToken,
        loading: false,
        error: null,
      })
    } else {
      setAuthState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  // Set up refresh token timer
  useEffect(() => {
    if (authState.accessToken && authState.refreshToken) {
      // Refresh token every 10 minutes (before 15min expiry)
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
      }

      refreshTimerRef.current = setInterval(async () => {
        await refreshAccessToken()
      }, 10 * 60 * 1000)
    }

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
      }
    }
  }, [authState.refreshToken])

  const saveAuthState = useCallback((state: Partial<AuthState>) => {
    setAuthState((prev) => {
      const newState = { ...prev, ...state }

      if (newState.user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newState.user))
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER)
      }

      if (newState.accessToken) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newState.accessToken)
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
      }

      if (newState.refreshToken) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newState.refreshToken)
      } else {
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
      }

      return newState
    })
  }, [])

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }))

      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Registration failed')
        }

        const data = await response.json()
        saveAuthState({
          user: data.data.user,
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
          loading: false,
          error: null,
        })

        return data.data
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Registration failed'
        saveAuthState({
          loading: false,
          error: message,
        })
        throw error
      }
    },
    [saveAuthState]
  )

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }))

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || 'Login failed')
        }

        const data = await response.json()
        saveAuthState({
          user: data.data.user,
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
          loading: false,
          error: null,
        })

        return data.data
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Login failed'
        saveAuthState({
          loading: false,
          error: message,
        })
        throw error
      }
    },
    [saveAuthState]
  )

  const refreshAccessToken = useCallback(async () => {
    if (!authState.refreshToken) {
      return false
    }

    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: authState.refreshToken }),
      })

      if (!response.ok) {
        throw new Error('Token refresh failed')
      }

      const data = await response.json()
      saveAuthState({
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
      })

      return true
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
      return false
    }
  }, [authState.refreshToken, saveAuthState])

  const logout = useCallback(() => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current)
    }

    saveAuthState({
      user: null,
      accessToken: null,
      refreshToken: null,
      error: null,
    })

    router.push('/login')
  }, [saveAuthState, router])

  const isAuthenticated = !!authState.user && !!authState.accessToken

  return {
    ...authState,
    register,
    login,
    refreshAccessToken,
    logout,
    isAuthenticated,
  }
}
