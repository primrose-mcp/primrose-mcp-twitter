/**
 * User Tools
 *
 * MCP tools for user lookup and profile operations.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerUserTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // Get User by ID
  // ===========================================================================
  server.tool(
    'twitter_get_user',
    `Get a user by their ID.

Args:
  - userId: The user's ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  User profile information.`,
    {
      userId: z.string().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const result = await client.getUser(userId);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User by Username
  // ===========================================================================
  server.tool(
    'twitter_get_user_by_username',
    `Get a user by their username (handle).

Args:
  - username: The username without @ (required)
  - format: Response format

Returns:
  User profile information.`,
    {
      username: z.string().describe('Username without @'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ username, format }) => {
      try {
        const result = await client.getUserByUsername(username);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Multiple Users by IDs
  // ===========================================================================
  server.tool(
    'twitter_get_users',
    `Get multiple users by their IDs.

Args:
  - userIds: Array of user IDs (up to 100)
  - format: Response format

Returns:
  Array of user profiles.`,
    {
      userIds: z.array(z.string()).min(1).max(100).describe('Array of user IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userIds, format }) => {
      try {
        const result = await client.getUsers(userIds);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Multiple Users by Usernames
  // ===========================================================================
  server.tool(
    'twitter_get_users_by_usernames',
    `Get multiple users by their usernames.

Args:
  - usernames: Array of usernames without @ (up to 100)
  - format: Response format

Returns:
  Array of user profiles.`,
    {
      usernames: z.array(z.string()).min(1).max(100).describe('Array of usernames'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ usernames, format }) => {
      try {
        const result = await client.getUsersByUsernames(usernames);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Authenticated User (Me)
  // ===========================================================================
  server.tool(
    'twitter_get_me',
    `Get the authenticated user's profile.

Args:
  - format: Response format

Returns:
  Authenticated user's profile information.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.getMe();
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Followers
  // ===========================================================================
  server.tool(
    'twitter_get_followers',
    `Get a user's followers.

Args:
  - userId: The user's ID
  - maxResults: Number of results (1-1000)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of followers.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(1).max(1000).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getFollowers(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'followers');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Following
  // ===========================================================================
  server.tool(
    'twitter_get_following',
    `Get users that a user is following.

Args:
  - userId: The user's ID
  - maxResults: Number of results (1-1000)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of users being followed.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(1).max(1000).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getFollowing(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'following');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Follow User
  // ===========================================================================
  server.tool(
    'twitter_follow_user',
    `Follow a user.

Args:
  - targetUserId: The ID of the user to follow

Returns:
  Follow status (following, pending).`,
    {
      targetUserId: z.string().describe('User ID to follow'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.followUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  following: result.following,
                  pending: result.pending_follow,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Unfollow User
  // ===========================================================================
  server.tool(
    'twitter_unfollow_user',
    `Unfollow a user.

Args:
  - targetUserId: The ID of the user to unfollow

Returns:
  Updated follow status.`,
    {
      targetUserId: z.string().describe('User ID to unfollow'),
    },
    async ({ targetUserId }) => {
      try {
        const result = await client.unfollowUser(targetUserId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, following: result.following }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
