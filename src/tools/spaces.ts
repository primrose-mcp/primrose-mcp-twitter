/**
 * Space Tools
 *
 * MCP tools for Twitter Spaces.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerSpaceTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // Space Lookup
  // ===========================================================================

  server.tool(
    'twitter_get_space',
    `Get a Space by ID.

Args:
  - spaceId: The Space's ID
  - format: Response format

Returns:
  Space details.`,
    {
      spaceId: z.string().describe('Space ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ spaceId, format }) => {
      try {
        const result = await client.getSpace(spaceId);
        return formatResponse(result, format, 'spaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_spaces',
    `Get multiple Spaces by IDs.

Args:
  - spaceIds: Array of Space IDs (up to 100)
  - format: Response format

Returns:
  Array of Spaces.`,
    {
      spaceIds: z.array(z.string()).min(1).max(100).describe('Array of Space IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ spaceIds, format }) => {
      try {
        const result = await client.getSpaces(spaceIds);
        return formatResponse(result, format, 'spaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_spaces_by_creator_ids',
    `Get Spaces created by specific users.

Args:
  - userIds: Array of creator user IDs (up to 100)
  - format: Response format

Returns:
  Spaces created by the specified users.`,
    {
      userIds: z.array(z.string()).min(1).max(100).describe('Array of creator user IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userIds, format }) => {
      try {
        const result = await client.getSpacesByCreatorIds(userIds);
        return formatResponse(result, format, 'spaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_search_spaces',
    `Search for Spaces by query.

Args:
  - query: Search query
  - state: Filter by Space state (live, scheduled, all)
  - format: Response format

Returns:
  Matching Spaces.`,
    {
      query: z.string().describe('Search query'),
      state: z.enum(['live', 'scheduled', 'all']).default('all').describe('Space state filter'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, state, format }) => {
      try {
        const result = await client.searchSpaces(query, state);
        return formatResponse(result, format, 'spaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Space Buyers (for ticketed Spaces)
  // ===========================================================================

  server.tool(
    'twitter_get_space_buyers',
    `Get users who purchased tickets to a Space.

Args:
  - spaceId: The Space's ID
  - format: Response format

Returns:
  List of users who bought tickets.`,
    {
      spaceId: z.string().describe('Space ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ spaceId, format }) => {
      try {
        const result = await client.getSpaceBuyers(spaceId);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Space Tweets
  // ===========================================================================

  server.tool(
    'twitter_get_space_tweets',
    `Get tweets shared in a Space.

Args:
  - spaceId: The Space's ID
  - format: Response format

Returns:
  Tweets shared in the Space.`,
    {
      spaceId: z.string().describe('Space ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ spaceId, format }) => {
      try {
        const result = await client.getSpaceTweets(spaceId);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
