import type {
  LoginRequest,
  TokenResponse,
  RefreshRequest,
  AccessTokenResponse,
  LogoutRequest,
  UserMeResponse,
  UserCreate,
  UserResponse,
  UserUpdate,
  UserListResponse,
  UserUpdatePassword,
  SessionResponse,
  AuditLogResponse,
  ClaimIngestRequest,
  IngestResponse,
  PredictRequest,
  PredictResponse,
  AlertResponse,
  ClaimResponse,
  ClaimListResponse,
  ApiError,
  UserRole,
} from "./types"

// ==========================================
// Configuration
// ==========================================

const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8001"
const FRAUD_API_URL = process.env.NEXT_PUBLIC_FRAUD_API_URL || "http://localhost:8000"

// ==========================================
// Token Management
// ==========================================

const TOKEN_KEY = "fraud_detect_access_token"
const REFRESH_TOKEN_KEY = "fraud_detect_refresh_token"

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === "undefined") return
  localStorage.setItem(TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// ==========================================
// HTTP Client Helper
// ==========================================

async function request<T>(
  baseUrl: string,
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${baseUrl}${endpoint}`
  const token = getAccessToken()

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  }

  if (token) {
    ;(headers as Record<string, string>)["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error: ApiError = {
      message: response.statusText,
      status: response.status,
    }

    try {
      const errorData = await response.json()
      if (errorData.detail) {
        if (typeof errorData.detail === "string") {
          error.message = errorData.detail
        } else if (Array.isArray(errorData.detail)) {
          error.detail = errorData.detail
          error.message = errorData.detail.map((e: { msg: string }) => e.msg).join(", ")
        }
      }
    } catch {
      // Ignore JSON parse error
    }

    throw error
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null as T
  }

  return response.json()
}

// ==========================================
// Auth Service API
// ==========================================

export const authApi = {
  /**
   * Authentifie un utilisateur et retourne access + refresh token.
   */
  async login(data: LoginRequest): Promise<TokenResponse> {
    const response = await request<TokenResponse>(
      AUTH_API_URL,
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
    setTokens(response.access_token, response.refresh_token)
    return response
  },

  /**
   * Émet un nouvel access token à partir d'un refresh token valide.
   */
  async refresh(data: RefreshRequest): Promise<AccessTokenResponse> {
    const response = await request<AccessTokenResponse>(
      AUTH_API_URL,
      "/api/v1/auth/refresh",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
    const currentRefreshToken = getRefreshToken()
    if (currentRefreshToken) {
      setTokens(response.access_token, currentRefreshToken)
    }
    return response
  },

  /**
   * Invalide le token courant (blacklist).
   */
  async logout(data: LogoutRequest = {}): Promise<void> {
    await request<void>(AUTH_API_URL, "/api/v1/auth/logout", {
      method: "POST",
      body: JSON.stringify(data),
    })
    clearTokens()
  },

  /**
   * Retourne le profil de l'utilisateur authentifié.
   */
  async me(): Promise<UserMeResponse> {
    return request<UserMeResponse>(AUTH_API_URL, "/api/v1/auth/me")
  },
}

// ==========================================
// Users Service API
// ==========================================

export const usersApi = {
  /**
   * [Admin] Crée un nouveau compte utilisateur.
   */
  async create(data: UserCreate): Promise<UserResponse> {
    return request<UserResponse>(AUTH_API_URL, "/api/v1/users", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  /**
   * [Admin] Liste tous les utilisateurs avec filtres optionnels.
   */
  async list(params?: {
    skip?: number
    limit?: number
    role?: UserRole
    is_active?: boolean
  }): Promise<UserListResponse> {
    const searchParams = new URLSearchParams()
    if (params?.skip !== undefined) searchParams.set("skip", String(params.skip))
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit))
    if (params?.role) searchParams.set("role", params.role)
    if (params?.is_active !== undefined) searchParams.set("is_active", String(params.is_active))

    const query = searchParams.toString()
    return request<UserListResponse>(
      AUTH_API_URL,
      `/api/v1/users${query ? `?${query}` : ""}`
    )
  },

  /**
   * [Admin] Récupère un utilisateur par son ID.
   */
  async get(userId: string): Promise<UserResponse> {
    return request<UserResponse>(AUTH_API_URL, `/api/v1/users/${userId}`)
  },

  /**
   * [Admin] Met à jour les informations d'un utilisateur.
   */
  async update(userId: string, data: UserUpdate): Promise<UserResponse> {
    return request<UserResponse>(AUTH_API_URL, `/api/v1/users/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  },

  /**
   * [Admin] Supprime définitivement un utilisateur.
   */
  async delete(userId: string): Promise<void> {
    return request<void>(AUTH_API_URL, `/api/v1/users/${userId}`, {
      method: "DELETE",
    })
  },

  /**
   * [Admin] Désactive un compte sans le supprimer.
   */
  async deactivate(userId: string): Promise<UserResponse> {
    return request<UserResponse>(
      AUTH_API_URL,
      `/api/v1/users/${userId}/deactivate`,
      {
        method: "PATCH",
      }
    )
  },

  /**
   * Change le mot de passe de l'utilisateur connecté.
   */
  async changePassword(data: UserUpdatePassword): Promise<void> {
    return request<void>(AUTH_API_URL, "/api/v1/users/me/password", {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  /**
   * Liste les sessions actives de l'utilisateur connecté.
   */
  async mySessions(): Promise<SessionResponse[]> {
    return request<SessionResponse[]>(AUTH_API_URL, "/api/v1/users/me/sessions")
  },

  /**
   * [Admin] Liste les sessions actives d'un utilisateur.
   */
  async userSessions(userId: string): Promise<SessionResponse[]> {
    return request<SessionResponse[]>(
      AUTH_API_URL,
      `/api/v1/users/${userId}/sessions`
    )
  },

  /**
   * [Admin] Historique des événements d'un utilisateur.
   */
  async userAudit(
    userId: string,
    params?: { skip?: number; limit?: number }
  ): Promise<AuditLogResponse[]> {
    const searchParams = new URLSearchParams()
    if (params?.skip !== undefined) searchParams.set("skip", String(params.skip))
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit))

    const query = searchParams.toString()
    return request<AuditLogResponse[]>(
      AUTH_API_URL,
      `/api/v1/users/${userId}/audit${query ? `?${query}` : ""}`
    )
  },
}

// ==========================================
// Fraud Detection API
// ==========================================

export const fraudApi = {
  /**
   * Prédiction fraude directe sans ingestion en base.
   */
  async predict(data: PredictRequest): Promise<PredictResponse> {
    return request<PredictResponse>(FRAUD_API_URL, "/predict", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  /**
   * Ingestion complète d'une claim avec prédiction ML.
   */
  async ingestClaim(data: ClaimIngestRequest): Promise<IngestResponse> {
    return request<IngestResponse>(FRAUD_API_URL, "/ingest/claim", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  /**
   * Liste toutes les claims avec pagination.
   */
  async listClaims(params?: {
    skip?: number
    limit?: number
    risk_level?: string
    is_fraudulent?: boolean
  }): Promise<ClaimListResponse> {
    const searchParams = new URLSearchParams()
    if (params?.skip !== undefined) searchParams.set("skip", String(params.skip))
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit))
    if (params?.risk_level) searchParams.set("risk_level", params.risk_level)
    if (params?.is_fraudulent !== undefined) searchParams.set("is_fraudulent", String(params.is_fraudulent))

    const query = searchParams.toString()
    return request<ClaimListResponse>(
      FRAUD_API_URL,
      `/claims${query ? `?${query}` : ""}`
    )
  },

  /**
   * Récupère une claim par son ID.
   */
  async getClaim(claimId: number): Promise<ClaimResponse> {
    return request<ClaimResponse>(FRAUD_API_URL, `/claims/${claimId}`)
  },

  /**
   * Liste toutes les alertes ouvertes.
   */
  async listAlerts(params?: {
    skip?: number
    limit?: number
  }): Promise<AlertResponse[]> {
    const searchParams = new URLSearchParams()
    if (params?.skip !== undefined) searchParams.set("skip", String(params.skip))
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit))

    const query = searchParams.toString()
    return request<AlertResponse[]>(
      FRAUD_API_URL,
      `/alerts${query ? `?${query}` : ""}`
    )
  },

  /**
   * Ferme une alerte (passe le statut à CLOSED).
   */
  async closeAlert(alertId: number): Promise<AlertResponse> {
    return request<AlertResponse>(FRAUD_API_URL, `/alerts/${alertId}/close`, {
      method: "PATCH",
    })
  },
}

// ==========================================
// Health Check
// ==========================================

export const healthApi = {
  async checkAuth(): Promise<{ status: string }> {
    return request<{ status: string }>(AUTH_API_URL, "/health")
  },

  async checkFraud(): Promise<{ status: string }> {
    return request<{ status: string }>(FRAUD_API_URL, "/health")
  },
}
