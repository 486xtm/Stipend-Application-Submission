/**
 * API authentication utilities
 * 
 * Simple API key authentication for the application endpoint
 */

/**
 * Valid API keys for the application
 * In a real system, these would be stored securely (env vars, secrets manager, etc.)
 */
const VALID_API_KEYS = new Set([
  'test-api-key-12345',
  'ece-stipend-key-67890',
]);

/**
 * Validate API key from request header
 */
export function validateApiKey(apiKey: string | null): boolean {
  if (!apiKey) {
    return false;
  }
  
  return VALID_API_KEYS.has(apiKey);
}

/**
 * Get API key from headers
 */
export function getApiKeyFromHeaders(headers: Headers): string | null {
  return headers.get('x-api-key');
}

