/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple tenants. Tenant-specific credentials (OAuth tokens,
 * etc.) are passed via request headers, NOT stored in wrangler secrets. This allows
 * a single server instance to serve multiple customers.
 *
 * Request Headers:
 * - X-Twitter-Bearer-Token: OAuth 2.0 Bearer Token (for app-only auth)
 * - X-Twitter-Access-Token: OAuth 2.0 User Access Token (for user context)
 * - X-Twitter-API-Key: API Key / Consumer Key (for OAuth 1.0a)
 * - X-Twitter-API-Secret: API Secret / Consumer Secret (for OAuth 1.0a)
 * - X-Twitter-Access-Token-Secret: Access Token Secret (for OAuth 1.0a)
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** OAuth 2.0 Bearer Token for app-only authentication (from X-Twitter-Bearer-Token header) */
  bearerToken?: string;

  /** OAuth 2.0 User Access Token for user context (from X-Twitter-Access-Token header) */
  accessToken?: string;

  /** API Key / Consumer Key for OAuth 1.0a (from X-Twitter-API-Key header) */
  apiKey?: string;

  /** API Secret / Consumer Secret for OAuth 1.0a (from X-Twitter-API-Secret header) */
  apiSecret?: string;

  /** Access Token Secret for OAuth 1.0a (from X-Twitter-Access-Token-Secret header) */
  accessTokenSecret?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    bearerToken: headers.get('X-Twitter-Bearer-Token') || undefined,
    accessToken: headers.get('X-Twitter-Access-Token') || undefined,
    apiKey: headers.get('X-Twitter-API-Key') || undefined,
    apiSecret: headers.get('X-Twitter-API-Secret') || undefined,
    accessTokenSecret: headers.get('X-Twitter-Access-Token-Secret') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  const hasBearerToken = !!credentials.bearerToken;
  const hasAccessToken = !!credentials.accessToken;
  const hasOAuth1a =
    !!credentials.apiKey &&
    !!credentials.apiSecret &&
    !!credentials.accessToken &&
    !!credentials.accessTokenSecret;

  if (!hasBearerToken && !hasAccessToken && !hasOAuth1a) {
    throw new Error(
      'Missing credentials. Provide one of: ' +
        'X-Twitter-Bearer-Token (OAuth 2.0 App), ' +
        'X-Twitter-Access-Token (OAuth 2.0 User), or ' +
        'X-Twitter-API-Key + X-Twitter-API-Secret + X-Twitter-Access-Token + X-Twitter-Access-Token-Secret (OAuth 1.0a)'
    );
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  // ===========================================================================
  // Environment Variables (from wrangler.jsonc vars)
  // ===========================================================================

  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  // ===========================================================================
  // Bindings
  // ===========================================================================

  /** KV namespace for OAuth token storage */
  OAUTH_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 100);
}
