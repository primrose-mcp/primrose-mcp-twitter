/**
 * List Tools
 *
 * MCP tools for Twitter Lists.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerListTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // List Lookup
  // ===========================================================================

  server.tool(
    'twitter_get_list',
    `Get a list by ID.

Args:
  - listId: The list's ID
  - format: Response format

Returns:
  List details.`,
    {
      listId: z.string().describe('List ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ listId, format }) => {
      try {
        const result = await client.getList(listId);
        return formatResponse(result, format, 'lists');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_owned_lists',
    `Get lists owned by a user.

Args:
  - userId: The user's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  User's owned lists.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getOwnedLists(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'lists');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_list_memberships',
    `Get lists a user is a member of.

Args:
  - userId: The user's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Lists the user is a member of.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getListMemberships(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'lists');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_list_followers',
    `Get users following a list.

Args:
  - listId: The list's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List followers.`,
    {
      listId: z.string().describe('List ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ listId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getListFollowers(listId, maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_list_members',
    `Get members of a list.

Args:
  - listId: The list's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List members.`,
    {
      listId: z.string().describe('List ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ listId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getListMembers(listId, maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_list_tweets',
    `Get tweets from a list's timeline.

Args:
  - listId: The list's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Tweets from the list.`,
    {
      listId: z.string().describe('List ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ listId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getListTweets(listId, maxResults, paginationToken);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Management
  // ===========================================================================

  server.tool(
    'twitter_create_list',
    `Create a new list.

Args:
  - name: List name (required)
  - description: List description (optional)
  - private: Whether the list is private (optional)

Returns:
  Created list.`,
    {
      name: z.string().max(25).describe('List name'),
      description: z.string().max(100).optional().describe('List description'),
      private: z.boolean().optional().describe('Private list'),
    },
    async ({ name, description, private: isPrivate }) => {
      try {
        const result = await client.createList({ name, description, private: isPrivate });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, list: result.data }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_update_list',
    `Update a list's metadata.

Args:
  - listId: The list's ID
  - name: New list name (optional)
  - description: New list description (optional)
  - private: New privacy setting (optional)

Returns:
  Updated list.`,
    {
      listId: z.string().describe('List ID'),
      name: z.string().max(25).optional().describe('List name'),
      description: z.string().max(100).optional().describe('List description'),
      private: z.boolean().optional().describe('Private list'),
    },
    async ({ listId, name, description, private: isPrivate }) => {
      try {
        const result = await client.updateList(listId, {
          name,
          description,
          private: isPrivate,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, list: result.data }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_delete_list',
    `Delete a list.

Args:
  - listId: The list's ID

Returns:
  Deletion confirmation.`,
    {
      listId: z.string().describe('List ID'),
    },
    async ({ listId }) => {
      try {
        const result = await client.deleteList(listId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, deleted: result.deleted }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Members Management
  // ===========================================================================

  server.tool(
    'twitter_add_list_member',
    `Add a user to a list.

Args:
  - listId: The list's ID
  - userId: The user's ID to add

Returns:
  Membership status.`,
    {
      listId: z.string().describe('List ID'),
      userId: z.string().describe('User ID to add'),
    },
    async ({ listId, userId }) => {
      try {
        const result = await client.addListMember(listId, userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, is_member: result.is_member }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_remove_list_member',
    `Remove a user from a list.

Args:
  - listId: The list's ID
  - userId: The user's ID to remove

Returns:
  Membership status.`,
    {
      listId: z.string().describe('List ID'),
      userId: z.string().describe('User ID to remove'),
    },
    async ({ listId, userId }) => {
      try {
        const result = await client.removeListMember(listId, userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, is_member: result.is_member }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Follow/Pin
  // ===========================================================================

  server.tool(
    'twitter_follow_list',
    `Follow a list.

Args:
  - listId: The list's ID

Returns:
  Follow status.`,
    {
      listId: z.string().describe('List ID'),
    },
    async ({ listId }) => {
      try {
        const result = await client.followList(listId);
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

  server.tool(
    'twitter_unfollow_list',
    `Unfollow a list.

Args:
  - listId: The list's ID

Returns:
  Follow status.`,
    {
      listId: z.string().describe('List ID'),
    },
    async ({ listId }) => {
      try {
        const result = await client.unfollowList(listId);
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

  server.tool(
    'twitter_pin_list',
    `Pin a list.

Args:
  - listId: The list's ID

Returns:
  Pin status.`,
    {
      listId: z.string().describe('List ID'),
    },
    async ({ listId }) => {
      try {
        const result = await client.pinList(listId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, pinned: result.pinned }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_unpin_list',
    `Unpin a list.

Args:
  - listId: The list's ID

Returns:
  Pin status.`,
    {
      listId: z.string().describe('List ID'),
    },
    async ({ listId }) => {
      try {
        const result = await client.unpinList(listId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, pinned: result.pinned }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
