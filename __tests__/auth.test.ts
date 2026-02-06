/**
 * Tests for API authentication
 */

import { validateApiKey } from '@/lib/auth';

describe('Authentication', () => {
  test('should accept valid API key', () => {
    const result = validateApiKey('test-api-key-12345');
    expect(result).toBe(true);
  });

  test('should accept alternative valid API key', () => {
    const result = validateApiKey('ece-stipend-key-67890');
    expect(result).toBe(true);
  });

  test('should reject invalid API key', () => {
    const result = validateApiKey('invalid-key');
    expect(result).toBe(false);
  });

  test('should reject null API key', () => {
    const result = validateApiKey(null);
    expect(result).toBe(false);
  });

  test('should reject empty API key', () => {
    const result = validateApiKey('');
    expect(result).toBe(false);
  });
});

