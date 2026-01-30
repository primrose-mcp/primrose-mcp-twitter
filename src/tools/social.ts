/**
 * Social Tools
 *
 * MCP tools for blocks and mutes.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerSocialTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // BLOCKS
  // ===========================================================================

  server.tool(
    'twitter_block_user',
    `Block a user.

Args:
  - targetUserId: The ID of the user to block

Returns:
  Block status.`,
    {
      targetUserId: z.string().describe('User ID to block'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.blockUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, blocking: result.blocking }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_unblock_user',
    `Unblock a user.

Args:
  - targetUserId: The ID of the user to unblock

Returns:
  Block status.`,
    {
      targetUserId: z.string().describe('User ID to unblock'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.unblockUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, blocking: result.blocking }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_blocked_users',
    `Get the authenticated user's blocked users.

Args:
  - maxResults: Number of results (1-1000)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of blocked users.`,
    {
      maxResults: z.number().int().min(1).max(1000).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ maxResults, paginationToken, format }) => {
      try {
        const result = await client.getBlockedUsers(maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // MUTES
  // ===========================================================================

  server.tool(
    'twitter_mute_user',
    `Mute a user.

Args:
  - targetUserId: The ID of the user to mute

Returns:
  Mute status.`,
    {
      targetUserId: z.string().describe('User ID to mute'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.muteUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, muting: result.muting }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_unmute_user',
    `Unmute a user.

Args:
  - targetUserId: The ID of the user to unmute

Returns:
  Mute status.`,
    {
      targetUserId: z.string().describe('User ID to unmute'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.unmuteUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, muting: result.muting }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_muted_users',
    `Get the authenticated user's muted users.

Args:
  - maxResults: Number of results (1-1000)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of muted users.`,
    {
      maxResults: z.number().int().min(1).max(1000).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ maxResults, paginationToken, format }) => {
      try {
        const result = await client.getMutedUsers(maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
