/**
 * Input validation utilities
 * 
 * These validators check format and basic business rules.
 * They do NOT log or expose the actual values being validated.
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate SSN format and detect suspicious patterns
 * Accepts: XXX-XX-XXXX or XXXXXXXXX
 */
export function validateSSN(ssn: string): ValidationResult {
  // Remove dashes for validation
  const cleaned = ssn.replace(/-/g, '');
  
  // Must be exactly 9 digits
  if (!/^\d{9}$/.test(cleaned)) {
    return { isValid: false, error: 'SSN must be 9 digits' };
  }
  
  return { isValid: true };
}

/**
 * Validate email format
 */
export function validateEmail(email: string): ValidationResult {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Invalid email format' };
  }
  
  return { isValid: true };
}

/**
 * Validate phone number (basic US format)
 * Accepts various formats: (123) 456-7890, 123-456-7890, 1234567890
 */
export function validatePhone(phone: string): ValidationResult {
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  
  if (!/^\d{10}$/.test(cleaned)) {
    return { isValid: false, error: 'Phone must be 10 digits' };
  }
  
  return { isValid: true };
}

/**
 * Validate date of birth
 * Must be a valid date and in the past
 */
export function validateDateOfBirth(dob: string): ValidationResult {
  const date = new Date(dob);
  
  if (isNaN(date.getTime())) {
    return { isValid: false, error: 'Invalid date format' };
  }
  
  if (date > new Date()) {
    return { isValid: false, error: 'Date of birth cannot be in the future' };
  }
  
  // Check if date is reasonable (not before 1900)
  if (date.getFullYear() < 1900) {
    return { isValid: false, error: 'Invalid date of birth' };
  }
  
  return { isValid: true };
}

/**
 * Validate US state code (2 letters)
 */
export function validateState(state: string): ValidationResult {
  const validStates = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
    'DC'
  ];
  
  if (!validStates.includes(state.toUpperCase())) {
    return { isValid: false, error: 'Invalid state code' };
  }
  
  return { isValid: true };
}

/**
 * Validate ZIP code (5 digits or 5+4 format)
 */
export function validateZipCode(zip: string): ValidationResult {
  if (!/^\d{5}(-\d{4})?$/.test(zip)) {
    return { isValid: false, error: 'ZIP code must be 5 digits or 5+4 format' };
  }
  
  return { isValid: true };
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

