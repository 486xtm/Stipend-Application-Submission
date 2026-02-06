/**
 * Type definitions for the stipend application system
 * 
 * Key design decisions:
 * - Separate types for full application vs. API responses (PII protection)
 * - Handoff record is intentionally minimal (decoupled from full application)
 * - Review tier and risk flags are computed, not stored in input
 */

// ============================================================================
// Input Types (from form submission)
// ============================================================================

export interface ApplicantInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // ISO date string (YYYY-MM-DD)
  ssn: string; // Full SSN with or without dashes
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string; // 2-letter code
  zipCode: string;
}

export interface ProgramInfo {
  programName: string;
  amountRequested: number;
  agreementAccepted: boolean;
}

export interface ApplicationInput {
  applicant: ApplicantInfo;
  program: ProgramInfo;
}

// ============================================================================
// Stored Application (full record with metadata)
// ============================================================================

export type ReviewTier = 'standard' | 'manual_review';

export interface Application {
  id: string;
  applicant: ApplicantInfo;
  program: ProgramInfo;
  reviewTier: ReviewTier;
  riskFlags: string[];
  submittedAt: string; // ISO timestamp
}

// ============================================================================
// Handoff Record (minimal data for downstream processing)
// ============================================================================

export interface HandoffRecord {
  applicationId: string;
  applicantName: string; // First + Last (no PII like SSN)
  email: string; // For communication
  programName: string;
  amountRequested: number;
  reviewTier: ReviewTier;
  riskFlags: string[];
  submittedAt: string;
}

// ============================================================================
// API Response Types (never expose full PII)
// ============================================================================

export interface ApplicationResponse {
  applicationId: string;
  reviewTier: ReviewTier;
  riskFlags: string[];
  submittedAt: string;
  // Note: SSN, DOB, and full address are intentionally excluded
}

export interface ApiError {
  error: string;
  message: string;
}

