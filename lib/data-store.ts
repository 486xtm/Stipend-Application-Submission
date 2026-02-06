/**
 * In-memory data stores for applications and handoff records
 * 
 * Design decisions:
 * - Two separate stores for separation of concerns
 * - Applications store contains full PII (protected, not exposed via API)
 * - Handoff store contains minimal data for downstream processing
 * - Simple Map-based storage (sufficient for in-memory requirement)
 * - No logging of PII
 */

import { Application, HandoffRecord } from '@/types/application';

/**
 * Store for full application records (includes PII)
 * This data is NEVER returned directly to the client
 */
class ApplicationStore {
  private applications: Map<string, Application> = new Map();
  
  /**
   * Save a new application
   */
  save(application: Application): void {
    this.applications.set(application.id, application);
    // Note: We do NOT log the application data (contains PII)
  }
  
  /**
   * Retrieve an application by ID
   * (Used internally only, not exposed via API)
   */
  getById(id: string): Application | undefined {
    return this.applications.get(id);
  }
  
  /**
   * Get all applications
   * (For internal use only - contains PII)
   */
  getAll(): Application[] {
    return Array.from(this.applications.values());
  }
  
  /**
   * Get count of applications (safe to expose)
   */
  getCount(): number {
    return this.applications.size;
  }
  
  /**
   * Clear all applications (for testing)
   */
  clear(): void {
    this.applications.clear();
  }
}

/**
 * Store for handoff records (minimal data for downstream processing)
 * This is decoupled from the full application data
 */
class HandoffStore {
  private handoffs: Map<string, HandoffRecord> = new Map();
  
  /**
   * Save a new handoff record
   */
  save(handoff: HandoffRecord): void {
    this.handoffs.set(handoff.applicationId, handoff);
  }
  
  /**
   * Retrieve a handoff record by application ID
   */
  getByApplicationId(applicationId: string): HandoffRecord | undefined {
    return this.handoffs.get(applicationId);
  }
  
  /**
   * Get all handoff records
   */
  getAll(): HandoffRecord[] {
    return Array.from(this.handoffs.values());
  }
  
  /**
   * Get handoffs that require manual review
   */
  getManualReviewHandoffs(): HandoffRecord[] {
    return this.getAll().filter(h => h.reviewTier === 'manual_review');
  }
  
  /**
   * Get handoffs for standard processing
   */
  getStandardHandoffs(): HandoffRecord[] {
    return this.getAll().filter(h => h.reviewTier === 'standard');
  }
  
  /**
   * Get count of handoffs (safe to expose)
   */
  getCount(): number {
    return this.handoffs.size;
  }
  
  /**
   * Clear all handoffs (for testing)
   */
  clear(): void {
    this.handoffs.clear();
  }
}

// Singleton instances
export const applicationStore = new ApplicationStore();
export const handoffStore = new HandoffStore();

/**
 * Helper function to generate unique IDs
 */
export function generateApplicationId(): string {
  // Format: APP-{timestamp}-{random}
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `APP-${timestamp}-${random}`;
}

