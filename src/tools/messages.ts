/**
 * Direct Message Tools
 *
 * MCP tools for Direct Messages.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerMessageTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // DM Lookup
  // ===========================================================================

  server.tool(
    'twitter_get_dm_events',
    `Get the authenticated user's recent DM events (all conversations).

Args:
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of DM events.`,
    {
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ maxResults, paginationToken, format }) => {
      try {
        const result = await client.getDMConversations(maxResults, paginationToken);
        return formatResponse(result, format, 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_dm_conversation',
    `Get messages from a specific DM conversation.

Args:
  - conversationId: The conversation ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Messages from the conversation.`,
    {
      conversationId: z.string().describe('Conversation ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ conversationId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getDMConversationMessages(
          conversationId,
          maxResults,
          paginationToken
        );
        return formatResponse(result, format, 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_dm_conversation_with_user',
    `Get DM conversation with a specific user.

Args:
  - participantId: The other user's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Messages from the 1-on-1 conversation.`,
    {
      participantId: z.string().describe('Other user\'s ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ participantId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getDMConversationWithUser(
          participantId,
          maxResults,
          paginationToken
        );
        return formatResponse(result, format, 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Send DMs
  // ===========================================================================

  server.tool(
    'twitter_send_dm',
    `Send a direct message to an existing conversation.

Args:
  - conversationId: The conversation ID
  - text: Message text

Returns:
  The sent message.`,
    {
      conversationId: z.string().describe('Conversation ID'),
      text: z.string().max(10000).describe('Message text'),
    },
    async ({ conversationId, text }) => {
      try {
        const result = await client.sendDirectMessage(conversationId, { text });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: result.data }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_send_dm_to_user',
    `Send a direct message to a user (creates new conversation if needed).

Args:
  - participantId: The recipient user's ID
  - text: Message text

Returns:
  The sent message.`,
    {
      participantId: z.string().describe('Recipient user ID'),
      text: z.string().max(10000).describe('Message text'),
    },
    async ({ participantId, text }) => {
      try {
        const result = await client.sendDirectMessageToUser(participantId, { text });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: result.data }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_create_group_dm',
    `Create a new group DM conversation and send an initial message.

Args:
  - participantIds: Array of user IDs to include in the group
  - text: Initial message text

Returns:
  The created conversation and message IDs.`,
    {
      participantIds: z.array(z.string()).min(2).describe('User IDs to include'),
      text: z.string().max(10000).describe('Initial message text'),
    },
    async ({ participantIds, text }) => {
      try {
        const result = await client.createGroupDMConversation(participantIds, { text });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: true,
                  conversation_id: result.data?.dm_conversation_id,
                  event_id: result.data?.dm_event_id,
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
}
