/**
 * POST /api/applications
 * 
 * Endpoint for submitting stipend applications
 * 
 * Flow:
 * 1. Authenticate via API key
 * 2. Validate input
 * 3. Apply business rules (triage)
 * 4. Store full application
 * 5. Create handoff record
 * 6. Return safe response (no PII)
 */

import { NextRequest, NextResponse } from 'next/server';
import { ApplicationInput, Application, HandoffRecord, ApplicationResponse } from '@/types/application';
import { validateApiKey, getApiKeyFromHeaders } from '@/lib/auth';
import { triageApplication, validateApplicationInput } from '@/lib/business-rules';
import { applicationStore, handoffStore, generateApplicationId } from '@/lib/data-store';
import {
  validateEmail,
  validatePhone,
  validateDateOfBirth,
  validateState,
  validateZipCode,
  validateSSN
} from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    // Step 1: Authentication
    const apiKey = getApiKeyFromHeaders(request.headers);
    
    if (!validateApiKey(apiKey)) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Invalid or missing API key' },
        { status: 401 }
      );
    }
    
    // Step 2: Parse and validate input
    let input: ApplicationInput;
    
    try {
      input = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }
    
    // Validate required fields
    const requiredFieldErrors = validateApplicationInput(input);
    if (requiredFieldErrors.length > 0) {
      return NextResponse.json(
        { error: 'Validation Error', message: requiredFieldErrors.join(', ') },
        { status: 400 }
      );
    }
    
    // Validate field formats
    const validationErrors: string[] = [];
    
    const emailValidation = validateEmail(input.applicant.email);
    if (!emailValidation.isValid) {
      validationErrors.push(emailValidation.error!);
    }
    
    const phoneValidation = validatePhone(input.applicant.phone);
    if (!phoneValidation.isValid) {
      validationErrors.push(phoneValidation.error!);
    }
    
    const dobValidation = validateDateOfBirth(input.applicant.dateOfBirth);
    if (!dobValidation.isValid) {
      validationErrors.push(dobValidation.error!);
    }
    
    const ssnValidation = validateSSN(input.applicant.ssn);
    if (!ssnValidation.isValid) {
      validationErrors.push(ssnValidation.error!);
    }
    
    const stateValidation = validateState(input.applicant.state);
    if (!stateValidation.isValid) {
      validationErrors.push(stateValidation.error!);
    }
    
    const zipValidation = validateZipCode(input.applicant.zipCode);
    if (!zipValidation.isValid) {
      validationErrors.push(zipValidation.error!);
    }
    
    if (validationErrors.length > 0) {
      return NextResponse.json(
        { error: 'Validation Error', message: validationErrors.join(', ') },
        { status: 400 }
      );
    }
    
    // Step 3: Apply business rules (triage)
    const triageResult = triageApplication(input);
    
    // Step 4: Create and store full application
    const applicationId = generateApplicationId();
    const submittedAt = new Date().toISOString();
    
    const application: Application = {
      id: applicationId,
      applicant: input.applicant,
      program: input.program,
      reviewTier: triageResult.reviewTier,
      riskFlags: triageResult.riskFlags,
      submittedAt
    };
    
    applicationStore.save(application);
    
    // Step 5: Create handoff record (decoupled, minimal data)
    const handoff: HandoffRecord = {
      applicationId,
      applicantName: `${input.applicant.firstName} ${input.applicant.lastName}`,
      email: input.applicant.email,
      programName: input.program.programName,
      amountRequested: input.program.amountRequested,
      reviewTier: triageResult.reviewTier,
      riskFlags: triageResult.riskFlags,
      submittedAt
    };
    
    handoffStore.save(handoff);
    
    // Step 6: Return safe response (NO PII like SSN, DOB, full address)
    const response: ApplicationResponse = {
      applicationId,
      reviewTier: triageResult.reviewTier,
      riskFlags: triageResult.riskFlags,
      submittedAt
    };
    
    return NextResponse.json(response, { status: 201 });
    
  } catch (error) {
    // Log error without exposing details to client
    console.error('Application submission error:', error instanceof Error ? error.message : 'Unknown error');
    
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred processing your application' },
      { status: 500 }
    );
  }
}

