/**
 * Tweet Tools
 *
 * MCP tools for tweet/post operations.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { TwitterClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerTweetTools(server: McpServer, client: TwitterClient): void {
  // ===========================================================================
  // Create Tweet
  // ===========================================================================
  server.tool(
    'twitter_create_tweet',
    `Create a new tweet/post.

Args:
  - text: The text content of the tweet (required)
  - replyToTweetId: Tweet ID to reply to (optional)
  - quoteTweetId: Tweet ID to quote (optional)
  - mediaIds: Array of media IDs to attach (optional)
  - pollOptions: Array of poll options (2-4 options, optional)
  - pollDurationMinutes: Poll duration in minutes (5-10080, optional)

Returns:
  The created tweet with ID and text.`,
    {
      text: z.string().max(280).describe('Tweet text content'),
      replyToTweetId: z.string().optional().describe('Tweet ID to reply to'),
      quoteTweetId: z.string().optional().describe('Tweet ID to quote'),
      mediaIds: z.array(z.string()).optional().describe('Array of media IDs to attach'),
      pollOptions: z
        .array(z.string())
        .min(2)
        .max(4)
        .optional()
        .describe('Poll options (2-4 choices)'),
      pollDurationMinutes: z
        .number()
        .min(5)
        .max(10080)
        .optional()
        .describe('Poll duration in minutes'),
    },
    async ({ text, replyToTweetId, quoteTweetId, mediaIds, pollOptions, pollDurationMinutes }) => {
      try {
        const result = await client.createTweet({
          text,
          reply: replyToTweetId ? { inReplyToTweetId: replyToTweetId } : undefined,
          quoteTweetId,
          media: mediaIds ? { mediaIds } : undefined,
          poll:
            pollOptions && pollDurationMinutes
              ? { options: pollOptions, durationMinutes: pollDurationMinutes }
              : undefined,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, tweet: result.data }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Tweet
  // ===========================================================================
  server.tool(
    'twitter_delete_tweet',
    `Delete a tweet by ID.

Args:
  - tweetId: The ID of the tweet to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      tweetId: z.string().describe('Tweet ID to delete'),
    },
    async ({ tweetId }) => {
      try {
        const result = await client.deleteTweet(tweetId);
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
  // Get Tweet
  // ===========================================================================
  server.tool(
    'twitter_get_tweet',
    `Get a single tweet by ID.

Args:
  - tweetId: The ID of the tweet (required)
  - format: Response format ('json' or 'markdown')

Returns:
  The tweet with all available fields.`,
    {
      tweetId: z.string().describe('Tweet ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tweetId, format }) => {
      try {
        const result = await client.getTweet(tweetId);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Multiple Tweets
  // ===========================================================================
  server.tool(
    'twitter_get_tweets',
    `Get multiple tweets by their IDs.

Args:
  - tweetIds: Array of tweet IDs (up to 100)
  - format: Response format

Returns:
  Array of tweets.`,
    {
      tweetIds: z.array(z.string()).min(1).max(100).describe('Array of tweet IDs'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tweetIds, format }) => {
      try {
        const result = await client.getTweets(tweetIds);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Tweets
  // ===========================================================================
  server.tool(
    'twitter_search_tweets',
    `Search for recent tweets matching a query.

Args:
  - query: Search query (supports Twitter search operators)
  - maxResults: Number of results to return (10-100)
  - nextToken: Pagination token for next page
  - startTime: ISO 8601 start time filter
  - endTime: ISO 8601 end time filter
  - format: Response format

Returns:
  Paginated list of matching tweets.`,
    {
      query: z.string().describe('Search query'),
      maxResults: z.number().int().min(10).max(100).default(10),
      nextToken: z.string().optional().describe('Pagination token'),
      startTime: z.string().optional().describe('Start time (ISO 8601)'),
      endTime: z.string().optional().describe('End time (ISO 8601)'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, maxResults, nextToken, startTime, endTime, format }) => {
      try {
        const result = await client.searchRecentTweets(
          query,
          maxResults,
          nextToken,
          startTime,
          endTime
        );
        return formatResponse(result, format, 'search');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User Tweets
  // ===========================================================================
  server.tool(
    'twitter_get_user_tweets',
    `Get tweets posted by a specific user.

Args:
  - userId: The user's ID (required)
  - maxResults: Number of results (5-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  User's tweets.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(5).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getUserTweets(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'timeline');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User Mentions
  // ===========================================================================
  server.tool(
    'twitter_get_user_mentions',
    `Get tweets that mention a specific user.

Args:
  - userId: The user's ID (required)
  - maxResults: Number of results (5-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Tweets mentioning the user.`,
    {
      userId: z.string().describe('User ID'),
      maxResults: z.number().int().min(5).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getUserMentions(userId, maxResults, paginationToken);
        return formatResponse(result, format, 'mentions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Home Timeline
  // ===========================================================================
  server.tool(
    'twitter_get_home_timeline',
    `Get the authenticated user's home timeline (reverse chronological).

Args:
  - maxResults: Number of results (1-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Home timeline tweets.`,
    {
      maxResults: z.number().int().min(1).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ maxResults, paginationToken, format }) => {
      try {
        const result = await client.getHomeTimeline(maxResults, paginationToken);
        return formatResponse(result, format, 'timeline');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Tweet Counts
  // ===========================================================================
  server.tool(
    'twitter_get_tweet_counts',
    `Get counts of tweets matching a query over time.

Args:
  - query: Search query
  - granularity: Time bucket size (minute, hour, day)
  - startTime: ISO 8601 start time
  - endTime: ISO 8601 end time

Returns:
  Tweet counts by time bucket.`,
    {
      query: z.string().describe('Search query'),
      granularity: z.enum(['minute', 'hour', 'day']).default('hour'),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
    },
    async ({ query, granularity, startTime, endTime }) => {
      try {
        const result = await client.getTweetCounts(query, granularity, startTime, endTime);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Quote Tweets
  // ===========================================================================
  server.tool(
    'twitter_get_quote_tweets',
    `Get tweets that quote a specific tweet.

Args:
  - tweetId: The quoted tweet's ID
  - maxResults: Number of results (10-100)
  - paginationToken: Pagination token
  - format: Response format

Returns:
  Quote tweets.`,
    {
      tweetId: z.string().describe('Tweet ID'),
      maxResults: z.number().int().min(10).max(100).default(10),
      paginationToken: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tweetId, maxResults, paginationToken, format }) => {
      try {
        const result = await client.getQuoteTweets(tweetId, maxResults, paginationToken);
        return formatResponse(result, format, 'tweets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Hide Reply
  // ===========================================================================
  server.tool(
    'twitter_hide_reply',
    `Hide or unhide a reply to one of your tweets.

Args:
  - tweetId: The reply tweet ID
  - hidden: Whether to hide (true) or unhide (false)

Returns:
  Updated hidden status.`,
    {
      tweetId: z.string().describe('Reply tweet ID'),
      hidden: z.boolean().describe('Hide (true) or unhide (false)'),
    },
    async ({ tweetId, hidden }) => {
      try {
        const result = await client.hideReply(tweetId, hidden);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, hidden: result.hidden }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
