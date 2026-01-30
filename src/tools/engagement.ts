/**
 * Engagement Tools
 *
 * MCP tools for likes, retweets, and bookmarks.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerEngagementTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // LIKES
  // ===========================================================================

  server.tool(
    'twitter_like_tweet',
    `Like a tweet.

Args:
  - tweetId: The ID of the tweet to like

Returns:
  Like status.`,
    {
      tweetId: z.string().describe('Tweet ID to like'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.likeTweet(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, liked: result.liked }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_unlike_tweet',
    `Unlike a tweet.

Args:
  - tweetId: The ID of the tweet to unlike

Returns:
  Like status.`,
    {
      tweetId: z.string().describe('Tweet ID to unlike'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.unlikeTweet(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, liked: result.liked }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_liked_tweets',
    `Get tweets liked by a user.

Args:
  - userId: The user's ID
  - maxResults: Number of results (5-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of liked tweets.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(5).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getLikedTweets(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_liking_users',
    `Get users who liked a tweet.

Args:
  - tweetId: The tweet's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of users who liked the tweet.`,
    {
      tweetId: z.string().describe('Tweet ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tweetId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getLikingUsers(tweetId, maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // RETWEETS
  // ===========================================================================

  server.tool(
    'twitter_retweet',
    `Retweet a tweet.

Args:
  - tweetId: The ID of the tweet to retweet

Returns:
  Retweet status.`,
    {
      tweetId: z.string().describe('Tweet ID to retweet'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.retweet(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, retweeted: result.retweeted }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_undo_retweet',
    `Undo a retweet.

Args:
  - tweetId: The ID of the tweet to unretweet

Returns:
  Retweet status.`,
    {
      tweetId: z.string().describe('Tweet ID to unretweet'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.undoRetweet(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, retweeted: result.retweeted }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_retweeters',
    `Get users who retweeted a tweet.

Args:
  - tweetId: The tweet's ID
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of users who retweeted.`,
    {
      tweetId: z.string().describe('Tweet ID'),
      maxResults: z.number().int().min(1).max(100).default(100),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tweetId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getRetweeters(tweetId, maxResults, paginationToken);
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // BOOKMARKS
  // ===========================================================================

  server.tool(
    'twitter_bookmark_tweet',
    `Bookmark a tweet.

Args:
  - tweetId: The ID of the tweet to bookmark

Returns:
  Bookmark status.`,
    {
      tweetId: z.string().describe('Tweet ID to bookmark'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.bookmarkTweet(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, bookmarked: result.bookmarked }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_remove_bookmark',
    `Remove a bookmark from a tweet.

Args:
  - tweetId: The ID of the tweet to unbookmark

Returns:
  Bookmark status.`,
    {
      tweetId: z.string().describe('Tweet ID to unbookmark'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.removeBookmark(tweetId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, bookmarked: result.bookmarked }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'twitter_get_bookmarks',
    `Get the authenticated user's bookmarked tweets.

Args:
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  List of bookmarked tweets.`,
    {
      maxResults: z.number().int().min(1).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ maxResults, paginationToken, format }) => {
      try {
        const result = await client.getBookmarks(maxResults, paginationToken);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
