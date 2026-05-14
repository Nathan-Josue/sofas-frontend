"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  authApi,
  getAccessToken,
  getRefreshToken,
  clearTokens,
  type UserMeResponse,
  type LoginRequest,
  type ApiError,
} from "@/lib/api"

interface UseAuthReturn {
  user: UserMeResponse | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  login: (data: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<UserMeResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const refreshUser = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }

    try {
      const userData = await authApi.me()
      setUser(userData)
      setError(null)
    } catch (err) {
      const apiError = err as ApiError
      if (apiError.status === 401) {
        const refreshToken = getRefreshToken()
        if (refreshToken) {
          try {
            await authApi.refresh({ refresh_token: refreshToken })
            const userData = await authApi.me()
            setUser(userData)
            setError(null)
            return
          } catch {
            clearTokens()
          }
        }
      }
      setUser(null)
      setError(apiError.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(
      async (data: LoginRequest): Promise<void> => {
        setIsLoading(true)
        setError(null)

        try {
          await authApi.login(data)
          await refreshUser()
          router.push("/dashboard")
        } catch (err) {
          const apiError = err as ApiError
          const message = apiError.message || "Erreur de connexion"
          setError(message)
          setIsLoading(false)
          throw new Error(message)
        }
      },
      [router, refreshUser]
  )

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      const refreshToken = getRefreshToken()
      await authApi.logout({ refresh_token: refreshToken })
    } catch {
      // Ignore logout errors, still clear local state
    } finally {
      clearTokens()
      setUser(null)
      setIsLoading(false)
      router.push("/login")
    }
  }, [router])

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    login,
    logout,
    refreshUser,
  }
}