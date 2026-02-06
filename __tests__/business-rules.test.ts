/**
 * Tests for business rules and triage logic
 * 
 * These tests verify that the triage system correctly identifies
 * applications that require manual review.
 */

import { triageApplication, validateApplicationInput } from '@/lib/business-rules';
import { ApplicationInput } from '@/types/application';

describe('Business Rules - Triage', () => {
  const baseApplication: ApplicationInput = {
    applicant: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '1234567890',
      dateOfBirth: '1990-01-01',
      ssn: '123-46-6789',
      addressLine1: '123 Main St',
      city: 'Springfield',
      state: 'IL',
      zipCode: '62701',
    },
    program: {
      programName: 'Early Learning Program',
      amountRequested: 500,
      agreementAccepted: true,
    },
  };

  test('should assign standard tier for valid application under threshold', () => {
    const result = triageApplication(baseApplication);
    
    expect(result.reviewTier).toBe('standard');
    expect(result.riskFlags).toHaveLength(0);
  });

  test('should flag applications over $1000', () => {
    const application: ApplicationInput = {
      ...baseApplication,
      program: {
        ...baseApplication.program,
        amountRequested: 1500,
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags).toContain('Amount exceeds $1,000 threshold');
  });

  test('should flag applications over $5000 with additional flag', () => {
    const application: ApplicationInput = {
      ...baseApplication,
      program: {
        ...baseApplication.program,
        amountRequested: 6000,
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags).toContain('Amount exceeds $1,000 threshold');
    expect(result.riskFlags).toContain('Amount exceeds $5,000 - requires additional approval');
  });

  test('should flag applicants under 18', () => {
    const today = new Date();
    const recentDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
    
    const application: ApplicationInput = {
      ...baseApplication,
      applicant: {
        ...baseApplication.applicant,
        dateOfBirth: recentDate.toISOString().split('T')[0],
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags).toContain('Applicant is under 18 years old');
  });

  test('should flag invalid SSN patterns', () => {
    const application: ApplicationInput = {
      ...baseApplication,
      applicant: {
        ...baseApplication.applicant,
        ssn: '000-00-0000', // Invalid area number
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags.length).toBeGreaterThan(0);
  });

  test('should flag suspicious SSN patterns (repeating digits)', () => {
    const application: ApplicationInput = {
      ...baseApplication,
      applicant: {
        ...baseApplication.applicant,
        ssn: '111-11-1111',
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags).toContain('SSN pattern requires verification');
  });

  test('should flag when agreement is not accepted', () => {
    const application: ApplicationInput = {
      ...baseApplication,
      program: {
        ...baseApplication.program,
        agreementAccepted: false,
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags).toContain('Agreement checkbox not accepted');
  });

  test('should accumulate multiple risk flags', () => {
    const today = new Date();
    const recentDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
    
    const application: ApplicationInput = {
      ...baseApplication,
      applicant: {
        ...baseApplication.applicant,
        dateOfBirth: recentDate.toISOString().split('T')[0],
        ssn: '111-11-1111',
      },
      program: {
        ...baseApplication.program,
        amountRequested: 2000,
      },
    };

    const result = triageApplication(application);
    
    expect(result.reviewTier).toBe('manual_review');
    expect(result.riskFlags.length).toBeGreaterThan(2);
  });
});

describe('Business Rules - Validation', () => {
  test('should detect missing required fields', () => {
    const incompleteApplication: any = {
      applicant: {
        firstName: 'John',
        // Missing other required fields
      },
      program: {},
    };

    const errors = validateApplicationInput(incompleteApplication);
    
    expect(errors.length).toBeGreaterThan(0);
    expect(errors).toContain('Last name is required');
  });
});

