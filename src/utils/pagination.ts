/**
 * Pagination Utilities
 *
 * Helpers for handling Twitter API v2 pagination.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 */
export const PAGINATION_DEFAULTS = {
  maxResults: 20,
  maxLimit: 100,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxLimit = PAGINATION_DEFAULTS.maxLimit
): Required<Pick<PaginationParams, 'maxResults'>> & Omit<PaginationParams, 'maxResults'> {
  return {
    maxResults: Math.min(params?.maxResults || PAGINATION_DEFAULTS.maxResults, maxLimit),
    paginationToken: params?.paginationToken,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    data: [],
    meta: {
      resultCount: 0,
    },
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  data: T[],
  options: {
    resultCount?: number;
    nextToken?: string;
    previousToken?: string;
  } = {}
): PaginatedResponse<T> {
  return {
    data,
    meta: {
      resultCount: options.resultCount ?? data.length,
      nextToken: options.nextToken,
      previousToken: options.previousToken,
    },
  };
}

/**
 * Check if there are more pages based on the response meta
 */
export function hasMorePages<T>(response: PaginatedResponse<T>): boolean {
  return !!response.meta?.nextToken;
}

/**
 * Get the next page token from a response
 */
export function getNextPageToken<T>(response: PaginatedResponse<T>): string | undefined {
  return response.meta?.nextToken;
}

/**
 * Get the previous page token from a response
 */
export function getPreviousPageToken<T>(response: PaginatedResponse<T>): string | undefined {
  return response.meta?.previousToken;
}
