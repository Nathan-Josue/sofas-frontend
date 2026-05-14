// ==========================================
// Auth Service Types
// ==========================================

export type UserRole = "admin" | "superviseur" | "agent"

// Auth Requests
export interface LoginRequest {
  username: string
  password: string
}

export interface RefreshRequest {
  refresh_token: string
}

export interface LogoutRequest {
  refresh_token?: string | null
  all_sessions?: boolean
}

// Auth Responses
export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface AccessTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

// User Types
export interface UserCreate {
  email: string
  username: string
  password: string
  full_name?: string | null
  role?: UserRole
}

export interface UserUpdate {
  email?: string | null
  full_name?: string | null
  role?: UserRole | null
  is_active?: boolean | null
}

export interface UserUpdatePassword {
  current_password: string
  new_password: string
}

export interface UserResponse {
  id: string
  email: string
  username: string
  full_name: string | null
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface UserMeResponse extends UserResponse {}

export interface UserListResponse {
  total: number
  items: UserResponse[]
}

// Session Types
export interface SessionResponse {
  id: string
  refresh_jti: string
  ip_address: string | null
  is_active: boolean
  created_at: string
  expires_at: string
  revoked_at: string | null
}

// Audit Types
export interface AuditLogResponse {
  id: string
  user_id: string | null
  event: string
  detail: string | null
  ip_address: string | null
  success: boolean
  created_at: string
}

// ==========================================
// Fraud Detection API Types
// ==========================================

// Claim Ingest Request
export interface ClaimIngestRequest {
  claim_external_id: number
  hospital_id: number
  policy_number: string
  patient_external_id: number
  patient_age: number
  patient_gender: string
  patient_city?: string | null
  patient_state?: string | null
  provider_type?: string | null
  provider_specialty?: string | null
  provider_city?: string | null
  provider_state?: string | null
  claim_date: string
  service_date: string
  policy_expiration_date: string
  claim_amount: number | string
  deductible_amount?: number | string | null
  copay_amount?: number | string | null
  diagnosis_code?: string | null
  procedure_code?: string | null
  number_of_procedures?: number | null
  admission_type?: string | null
  discharge_type?: string | null
  length_of_stay_days?: number | null
  service_type?: string | null
  previous_claims_patient?: number | null
  previous_claims_provider?: number | null
  provider_patient_distance_miles?: number | string | null
  claim_submitted_late?: boolean | null
  is_fraudulent?: boolean | null
}

// Predict Request (same structure as ClaimIngestRequest for prediction)
export interface PredictRequest extends ClaimIngestRequest {}

// Predict Response
export interface PredictResponse {
  fraud_score: number
  prediction: boolean
  risk_level: string
  confidence_score: number
  model_version: string
  claim_external_id: number
}

// Ingest Response
export interface IngestResponse {
  message: string
  claim_id: number
  claim_external_id: number
  prediction: PredictResponse
}

// Claim Response (for listing claims from database)
export interface ClaimResponse {
  claim_id: number
  claim_external_id: number
  hospital_id: number
  policy_number: string
  patient_external_id: number
  patient_age: number
  patient_gender: string
  patient_city?: string | null
  patient_state?: string | null
  provider_type?: string | null
  provider_specialty?: string | null
  provider_city?: string | null
  provider_state?: string | null
  claim_date: string
  service_date: string
  policy_expiration_date: string
  claim_amount: number | string
  deductible_amount?: number | string | null
  copay_amount?: number | string | null
  diagnosis_code?: string | null
  procedure_code?: string | null
  number_of_procedures?: number | null
  admission_type?: string | null
  discharge_type?: string | null
  length_of_stay_days?: number | null
  service_type?: string | null
  previous_claims_patient?: number | null
  previous_claims_provider?: number | null
  provider_patient_distance_miles?: number | string | null
  claim_submitted_late?: boolean | null
  is_fraudulent?: boolean | null
  fraud_score?: number | null
  risk_level?: string | null
  prediction?: boolean | null
  created_at: string
  updated_at?: string | null
}

export interface ClaimListResponse {
  total: number
  items: ClaimResponse[]
}

// Alert Types
export interface AlertResponse {
  id: number
  claim_id: number
  alert_type: string
  severity: string
  status: string
  created_at: string
}

// ==========================================
// Error Types
// ==========================================

export interface ValidationError {
  loc: (string | number)[]
  msg: string
  type: string
}

export interface HTTPValidationError {
  detail: ValidationError[]
}

export interface ApiError {
  message: string
  status: number
  detail?: ValidationError[]
}
