## Implementation Notes

### Setup Instructions

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

4. Navigate to `/apply` to access the application form

5. Run tests:
   ```bash
   npm test
   ```

### API Usage

The API endpoint is available at `POST /api/applications`

**Required Header:**

```
X-API-Key: test-api-key-12345
```

**Valid API Keys:**

- `test-api-key-12345`
- `ece-stipend-key-67890`

**Example Request:**

```bash
curl -X POST http://localhost:3000/api/applications \
  -H "Content-Type: application/json" \
  -H "X-API-Key: test-api-key-12345" \
  -d '{
    "applicant": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "1234567890",
      "dateOfBirth": "1990-01-01",
      "ssn": "123-45-6789",
      "addressLine1": "123 Main St",
      "city": "Springfield",
      "state": "IL",
      "zipCode": "62701"
    },
    "program": {
      "programName": "Early Learning Program",
      "amountRequested": 500,
      "agreementAccepted": true
    }
  }'
```

---

### PII Handling

#### What Data is Considered Sensitive

The following fields are classified as Personally Identifiable Information (PII) and require special handling:

1. **Social Security Number (SSN)** - Most sensitive
2. **Date of Birth (DOB)** - Sensitive
3. **Full Address** - Moderately sensitive
4. **Phone Number** - Moderately sensitive

Email and name are considered less sensitive as they're needed for communication.

#### How PII is Protected

**1. Separation of Concerns - Type System**

- Created distinct TypeScript interfaces:
  - `Application` - Full record with all PII (stored internally only)
  - `ApplicationResponse` - Safe response type (excludes SSN, DOB, full address)
  - `HandoffRecord` - Minimal data for downstream processing (no SSN or DOB)

**2. API Response Protection**

- The API endpoint **never** returns SSN, DOB, or full address in responses
- Only returns: `applicationId`, `reviewTier`, `riskFlags`, `submittedAt`
- See `app/api/applications/route.ts` lines 120-126

**3. Logging Protection**

- No PII is logged in console or error messages
- Error handling uses generic messages without exposing data
- Validation errors describe the issue without echoing the invalid value

**4. Data Store Separation**

- Two separate in-memory stores:
  - `applicationStore` - Contains full PII, never exposed via API
  - `handoffStore` - Contains only necessary data for downstream processing
- This decoupling ensures downstream systems don't have access to unnecessary PII

**5. Client-Side Considerations**

- SSN input field has maxLength to prevent over-entry
- Form data is only sent over HTTPS in production
- Success screen shows application ID but no PII

**6. Validation Without Exposure**

- Validation functions return boolean results and error messages
- They do NOT log or echo the actual values being validated
- See `lib/validation.ts` - all validators return `ValidationResult` without exposing input

---

### Business Rules and Handoff

#### Triage Logic

The system applies deterministic business rules to classify applications into two tiers:

**Standard Tier** - Applications that can be auto-processed:

- Amount ≤ $1,000
- Applicant is 18 or older
- Valid SSN format and pattern
- Agreement checkbox accepted

**Manual Review Tier** - Applications requiring human review:

- Amount > $1,000 (flagged: "Amount exceeds $1,000 threshold")
- Amount > $5,000 (additional flag: "Amount exceeds $5,000 - requires additional approval")
- Applicant under 18 (flagged: "Applicant is under 18 years old")
- Invalid SSN format (flagged: "SSN validation failed")
- Suspicious SSN patterns (flagged: "SSN pattern requires verification")
  - All same digits (e.g., 111-11-1111)
  - Sequential patterns (e.g., 123-45-6789)
  - Known invalid SSNs (e.g., Woolworth wallet SSN)
- Agreement not accepted (flagged: "Agreement checkbox not accepted")

**Implementation:**

- All rules are in `lib/business-rules.ts`
- Each rule is independent and testable
- Rules return descriptive flags for transparency
- Multiple flags can be accumulated for a single application

#### Handoff Record Design

The handoff record represents what a downstream system needs to process the application:

**Included in Handoff:**

- `applicationId` - Links back to full record if needed
- `applicantName` - First + Last name (for communication)
- `email` - For notifications
- `programName` - What they're applying for
- `amountRequested` - How much funding
- `reviewTier` - Processing path
- `riskFlags` - Why manual review is needed
- `submittedAt` - Timestamp

**Excluded from Handoff:**

- SSN (not needed for processing)
- Date of Birth (not needed for processing)
- Full address (not needed for initial processing)
- Phone number (email is sufficient)

**Rationale:**

- Minimizes PII exposure to downstream systems
- Follows principle of least privilege
- Downstream system can request full record via `applicationId` if truly needed
- Decoupled storage allows different retention policies

---

### Key Files to Review

1. **Type Safety & PII Protection**: `types/application.ts`
2. **Business Logic**: `lib/business-rules.ts`
3. **API Endpoint**: `app/api/applications/route.ts`
4. **Data Storage**: `lib/data-store.ts`
5. **Tests**: `__tests__/business-rules.test.ts`

---

## Next Steps

If I had more time, here are the improvements I would prioritize:

### 1. **Enhanced Validation**
- Add real-time field validation with visual feedback as users type
- Implement more sophisticated SSN validation patterns
- Add phone number formatting (auto-insert dashes/parentheses)
- Validate ZIP codes against state selections

### 2. **Improved Error Handling**
- Add detailed error messages for specific validation failures
- Implement retry logic for failed API submissions
- Add network error detection and user-friendly messages
- Log errors to a monitoring service (in production)

### 3. **User Experience Enhancements**
- Add form auto-save to localStorage (prevent data loss on refresh)
- Implement progress indicator showing form completion percentage
- Add confirmation dialog before form submission
- Create a "Review" step before final submission
- Add print/PDF export of submitted application

### 4. **Security Improvements**
- Implement rate limiting on the API endpoint
- Add CSRF token protection
- Encrypt sensitive data in memory storage
- Add input sanitization to prevent XSS attacks
- Implement proper API key rotation mechanism

### 5. **Testing Expansion**
- Add integration tests for the full application flow
- Implement E2E tests using Playwright or Cypress
- Add accessibility testing (WCAG compliance)
- Test error scenarios and edge cases more thoroughly
- Add performance testing for form submission

### 6. **Production Readiness**
- Replace in-memory storage with a real database (PostgreSQL)
- Add proper logging and monitoring
- Implement audit trail for all applications
- Add admin dashboard to view/manage applications
- Set up CI/CD pipeline for automated testing and deployment
- Add environment-specific configurations
- Implement proper secrets management

### 7. **Feature Additions**
- Allow users to save draft applications and return later
- Add email notifications for application status updates
- Implement application status tracking page
- Add document upload capability for supporting materials
- Create admin review interface for manual review cases
