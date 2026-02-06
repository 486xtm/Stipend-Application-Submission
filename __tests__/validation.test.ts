/**
 * Tests for input validation utilities
 */

import {
  validateSSN,
  validateEmail,
  validatePhone,
  validateDateOfBirth,
  validateState,
  validateZipCode,
  calculateAge,
} from '@/lib/validation';

describe('Validation - SSN', () => {
  test('should accept valid SSN with dashes', () => {
    const result = validateSSN('123-45-6789');
    expect(result.isValid).toBe(true);
  });

  test('should accept valid SSN without dashes', () => {
    const result = validateSSN('123456789');
    expect(result.isValid).toBe(true);
  });
});

describe('Validation - Email', () => {
  test('should accept valid email', () => {
    const result = validateEmail('test@example.com');
    expect(result.isValid).toBe(true);
  });

  test('should reject email without @', () => {
    const result = validateEmail('testexample.com');
    expect(result.isValid).toBe(false);
  });

  test('should reject email without domain', () => {
    const result = validateEmail('test@');
    expect(result.isValid).toBe(false);
  });
});

describe('Validation - Phone', () => {
  test('should accept 10-digit phone number', () => {
    const result = validatePhone('1234567890');
    expect(result.isValid).toBe(true);
  });

  test('should accept phone with formatting', () => {
    const result = validatePhone('(123) 456-7890');
    expect(result.isValid).toBe(true);
  });

  test('should reject phone with wrong length', () => {
    const result = validatePhone('12345');
    expect(result.isValid).toBe(false);
  });
});

describe('Validation - Date of Birth', () => {
  test('should accept valid past date', () => {
    const result = validateDateOfBirth('1990-01-01');
    expect(result.isValid).toBe(true);
  });

  test('should reject future date', () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const result = validateDateOfBirth(futureDate.toISOString().split('T')[0]);
    expect(result.isValid).toBe(false);
  });

  test('should reject invalid date format', () => {
    const result = validateDateOfBirth('not-a-date');
    expect(result.isValid).toBe(false);
  });
});

describe('Validation - State', () => {
  test('should accept valid state code', () => {
    const result = validateState('CA');
    expect(result.isValid).toBe(true);
  });

  test('should accept lowercase state code', () => {
    const result = validateState('ny');
    expect(result.isValid).toBe(true);
  });

  test('should reject invalid state code', () => {
    const result = validateState('XX');
    expect(result.isValid).toBe(false);
  });
});

describe('Validation - ZIP Code', () => {
  test('should accept 5-digit ZIP', () => {
    const result = validateZipCode('12345');
    expect(result.isValid).toBe(true);
  });

  test('should accept ZIP+4 format', () => {
    const result = validateZipCode('12345-6789');
    expect(result.isValid).toBe(true);
  });

  test('should reject invalid ZIP format', () => {
    const result = validateZipCode('1234');
    expect(result.isValid).toBe(false);
  });
});

describe('Utility - Calculate Age', () => {
  test('should calculate correct age', () => {
    const today = new Date();
    const birthDate = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate());
    const age = calculateAge(birthDate.toISOString().split('T')[0]);
    expect(age).toBe(25);
  });
});
