/**
 * Business rules engine for application triage
 *
 * This module determines whether an application requires manual review
 * based on deterministic business rules.
 *
 * Design principles:
 * - Pure functions (no side effects)
 * - Each rule is independent and testable
 * - Rules return descriptive flags for transparency
 * - No PII is included in risk flags
 */

import { ApplicationInput, ReviewTier } from "@/types/application";
import { calculateAge, validateSSN } from "./validation";

export interface TriageResult {
  reviewTier: ReviewTier;
  riskFlags: string[];
}

/**
 * Main triage function - applies all business rules
 */
export function triageApplication(input: ApplicationInput): TriageResult {
  const riskFlags: string[] = [];

  // Rule 1: High amount threshold
  if (input.program.amountRequested > 1000) {
    riskFlags.push("Amount exceeds $1,000 threshold");
  }

  // Rule 2: Applicant age
  const age = calculateAge(input.applicant.dateOfBirth);
  if (age < 18) {
    riskFlags.push("Applicant is under 18 years old");
  }

  // Rule 3: SSN validation
  const ssnValidation = validateSSN(input.applicant.ssn);
  if (!ssnValidation.isValid) {
    riskFlags.push("SSN validation failed");
  }

  // Rule 4: Suspicious SSN patterns (additional check)
  if (hasSuspiciousSSNPattern(input.applicant.ssn)) {
    riskFlags.push("SSN pattern requires verification");
  }

  // Rule 5: Very high amount (additional threshold)
  if (input.program.amountRequested > 5000) {
    riskFlags.push("Amount exceeds $5,000 - requires additional approval");
  }

  // Rule 6: Agreement not accepted
  if (!input.program.agreementAccepted) {
    riskFlags.push("Agreement checkbox not accepted");
  }

  // Determine review tier
  const reviewTier: ReviewTier =
    riskFlags.length > 0 ? "manual_review" : "standard";

  return {
    reviewTier,
    riskFlags,
  };
}

/**
 * Check for suspicious SSN patterns
 * (beyond basic validation)
 */
function hasSuspiciousSSNPattern(ssn: string): boolean {
  const cleaned = ssn.replace(/-/g, "");

  // Must be exactly 9 digits
  if (!/^\d{9}$/.test(cleaned)) {
    return true;
  }

  const area = Number(cleaned.slice(0, 3));
  const group = Number(cleaned.slice(3, 5));
  const serial = Number(cleaned.slice(5, 9));

  // Invalid area numbers
  if (area === 0 || area === 666 || area >= 900) {
    return true;
  }

  // Invalid group or serial numbers
  if (group === 0 || serial === 0) {
    return true;
  }

  // Repeating digits (111111111, 222222222)
  if (/^(\d)\1{8}$/.test(cleaned)) {
    return true;
  }

  // Known test / fake SSNs
  const knownInvalidSSNs = [
    "078051120", // Woolworth wallet example
    "219099999", // SSA advertisement
    "123456789",
    "987654321",
    "123121234",
    "321214321",
    "000000000"
  ];

  if (knownInvalidSSNs.includes(cleaned)) {
    return true;
  }

  return false; // looks normal (not guaranteed valid)
}

/**
 * Validate that all required fields are present
 * This is a pre-check before triage
 */
export function validateApplicationInput(input: ApplicationInput): string[] {
  const errors: string[] = [];

  // Applicant validation
  if (!input.applicant.firstName?.trim()) {
    errors.push("First name is required");
  }
  if (!input.applicant.lastName?.trim()) {
    errors.push("Last name is required");
  }
  if (!input.applicant.email?.trim()) {
    errors.push("Email is required");
  }
  if (!input.applicant.phone?.trim()) {
    errors.push("Phone is required");
  }
  if (!input.applicant.dateOfBirth) {
    errors.push("Date of birth is required");
  }
  if (!input.applicant.ssn?.trim()) {
    errors.push("SSN is required");
  }
  if (!input.applicant.addressLine1?.trim()) {
    errors.push("Address line 1 is required");
  }
  if (!input.applicant.city?.trim()) {
    errors.push("City is required");
  }
  if (!input.applicant.state?.trim()) {
    errors.push("State is required");
  }
  if (!input.applicant.zipCode?.trim()) {
    errors.push("ZIP code is required");
  }

  // Program validation
  if (!input.program.programName?.trim()) {
    errors.push("Program name is required");
  }
  if (
    input.program.amountRequested === undefined ||
    input.program.amountRequested <= 0
  ) {
    errors.push("Amount requested must be greater than 0");
  }
  if (input.program.agreementAccepted !== true) {
    errors.push("Agreement must be accepted");
  }

  return errors;
}
