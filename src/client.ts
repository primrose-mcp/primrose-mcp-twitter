/**
 * X (Twitter) API Client
 *
 * Handles all HTTP communication with the Twitter API v2.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different tokens.
 */

import type {
  DirectMessage,
  DirectMessageCreateInput,
  Expansion,
  ListCreateInput,
  ListUpdateInput,
  Space,
  Tweet,
  TweetCreateInput,
  TweetField,
  TwitterApiResponse,
  TwitterList,
  User,
  UserField,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  TwitterApiError,
} from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.twitter.com/2';

// Default fields to request
const DEFAULT_TWEET_FIELDS: TweetField[] = [
  'author_id',
  'created_at',
  'public_metrics',
  'referenced_tweets',
  'conversation_id',
];

const DEFAULT_USER_FIELDS: UserField[] = [
  'created_at',
  'description',
  'public_metrics',
  'profile_image_url',
  'verified',
];

// =============================================================================
// Client Interface
// =============================================================================

export interface TwitterClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Tweets
  createTweet(input: TweetCreateInput): Promise<TwitterApiResponse<Tweet>>;
  deleteTweet(tweetId: string): Promise<{ deleted: boolean }>;
  getTweet(
    tweetId: string,
    fields?: TweetField[],
    expansions?: Expansion[]
  ): Promise<TwitterApiResponse<Tweet>>;
  getTweets(
    tweetIds: string[],
    fields?: TweetField[],
    expansions?: Expansion[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  searchRecentTweets(
    query: string,
    maxResults?: number,
    nextToken?: string,
    startTime?: string,
    endTime?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  getUserTweets(
    userId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  getUserMentions(
    userId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  getHomeTimeline(
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  getTweetCounts(
    query: string,
    granularity?: 'minute' | 'hour' | 'day',
    startTime?: string,
    endTime?: string
  ): Promise<TwitterApiResponse<{ start: string; end: string; tweet_count: number }[]>>;
  getQuoteTweets(
    tweetId: string,
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<Tweet[]>>;
  hideReply(tweetId: string, hidden: boolean): Promise<{ hidden: boolean }>;

  // Users
  getUser(userId: string, fields?: UserField[]): Promise<TwitterApiResponse<User>>;
  getUserByUsername(username: string, fields?: UserField[]): Promise<TwitterApiResponse<User>>;
  getUsers(userIds: string[], fields?: UserField[]): Promise<TwitterApiResponse<User[]>>;
  getUsersByUsernames(
    usernames: string[],
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;
  getMe(fields?: UserField[]): Promise<TwitterApiResponse<User>>;
  getFollowers(
    userId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;
  getFollowing(
    userId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;
  followUser(targetUserId: string): Promise<{ following: boolean; pending_follow: boolean }>;
  unfollowUser(targetUserId: string): Promise<{ following: boolean }>;

  // Likes
  likeTweet(tweetId: string): Promise<{ liked: boolean }>;
  unlikeTweet(tweetId: string): Promise<{ liked: boolean }>;
  getLikedTweets(
    userId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  getLikingUsers(
    tweetId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;

  // Retweets
  retweet(tweetId: string): Promise<{ retweeted: boolean }>;
  undoRetweet(tweetId: string): Promise<{ retweeted: boolean }>;
  getRetweeters(
    tweetId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;

  // Bookmarks
  bookmarkTweet(tweetId: string): Promise<{ bookmarked: boolean }>;
  removeBookmark(tweetId: string): Promise<{ bookmarked: boolean }>;
  getBookmarks(
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;

  // Blocks
  blockUser(targetUserId: string): Promise<{ blocking: boolean }>;
  unblockUser(targetUserId: string): Promise<{ blocking: boolean }>;
  getBlockedUsers(
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;

  // Mutes
  muteUser(targetUserId: string): Promise<{ muting: boolean }>;
  unmuteUser(targetUserId: string): Promise<{ muting: boolean }>;
  getMutedUsers(
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;

  // Lists
  getList(listId: string): Promise<TwitterApiResponse<TwitterList>>;
  getOwnedLists(
    userId: string,
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<TwitterList[]>>;
  getListMemberships(
    userId: string,
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<TwitterList[]>>;
  getListFollowers(
    listId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;
  getListMembers(
    listId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: UserField[]
  ): Promise<TwitterApiResponse<User[]>>;
  getListTweets(
    listId: string,
    maxResults?: number,
    paginationToken?: string,
    fields?: TweetField[]
  ): Promise<TwitterApiResponse<Tweet[]>>;
  createList(input: ListCreateInput): Promise<TwitterApiResponse<TwitterList>>;
  updateList(listId: string, input: ListUpdateInput): Promise<TwitterApiResponse<TwitterList>>;
  deleteList(listId: string): Promise<{ deleted: boolean }>;
  addListMember(listId: string, userId: string): Promise<{ is_member: boolean }>;
  removeListMember(listId: string, userId: string): Promise<{ is_member: boolean }>;
  followList(listId: string): Promise<{ following: boolean }>;
  unfollowList(listId: string): Promise<{ following: boolean }>;
  pinList(listId: string): Promise<{ pinned: boolean }>;
  unpinList(listId: string): Promise<{ pinned: boolean }>;

  // Direct Messages
  getDMConversations(
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>>;
  getDMConversationMessages(
    conversationId: string,
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>>;
  getDMConversationWithUser(
    participantId: string,
    maxResults?: number,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>>;
  sendDirectMessage(
    conversationId: string,
    input: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<DirectMessage>>;
  sendDirectMessageToUser(
    participantId: string,
    input: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<DirectMessage>>;
  createGroupDMConversation(
    participantIds: string[],
    message: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<{ dm_conversation_id: string; dm_event_id: string }>>;

  // Spaces
  getSpace(spaceId: string): Promise<TwitterApiResponse<Space>>;
  getSpaces(spaceIds: string[]): Promise<TwitterApiResponse<Space[]>>;
  getSpacesByCreatorIds(creatorIds: string[]): Promise<TwitterApiResponse<Space[]>>;
  searchSpaces(
    query: string,
    state?: 'live' | 'scheduled' | 'all'
  ): Promise<TwitterApiResponse<Space[]>>;
  getSpaceBuyers(spaceId: string): Promise<TwitterApiResponse<User[]>>;
  getSpaceTweets(spaceId: string): Promise<TwitterApiResponse<Tweet[]>>;
}

// =============================================================================
// Client Implementation
// =============================================================================

class TwitterClientImpl implements TwitterClient {
  private credentials: TenantCredentials;
  private authenticatedUserId: string | null = null;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    // OAuth 2.0 User Access Token (for user context operations)
    if (this.credentials.accessToken) {
      return {
        Authorization: `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    // OAuth 2.0 Bearer Token (for app-only operations)
    if (this.credentials.bearerToken) {
      return {
        Authorization: `Bearer ${this.credentials.bearerToken}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-Twitter-Bearer-Token or X-Twitter-Access-Token header.'
    );
  }

  private buildQueryParams(params: Record<string, unknown>): URLSearchParams {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        searchParams.set(key, value.join(','));
      } else {
        searchParams.set(key, String(value));
      }
    }
    return searchParams;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const resetTime = response.headers.get('x-rate-limit-reset');
      const retryAfter = resetTime ? parseInt(resetTime, 10) - Math.floor(Date.now() / 1000) : 60;
      throw new RateLimitError(
        'Rate limit exceeded',
        retryAfter,
        resetTime ? new Date(parseInt(resetTime, 10) * 1000) : undefined
      );
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your API credentials.');
    }

    // Handle forbidden errors
    if (response.status === 403) {
      const errorBody = await response.text();
      let message = 'Forbidden. You may not have access to this resource.';
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.detail || errorJson.title || message;
      } catch {
        // Use default message
      }
      throw new ForbiddenError(message);
    }

    // Handle not found
    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.detail || errorJson.title || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new TwitterApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json() as Promise<T>;
  }

  private async getAuthenticatedUserId(): Promise<string> {
    if (this.authenticatedUserId) {
      return this.authenticatedUserId;
    }

    const response = await this.getMe();
    if (response.data?.id) {
      this.authenticatedUserId = response.data.id;
      return this.authenticatedUserId;
    }

    throw new AuthenticationError('Could not determine authenticated user ID');
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const response = await this.getMe();
      if (response.data) {
        return {
          connected: true,
          message: `Connected as @${response.data.username} (${response.data.name})`,
        };
      }
      return { connected: false, message: 'No user data returned' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Tweets
  // ===========================================================================

  async createTweet(input: TweetCreateInput): Promise<TwitterApiResponse<Tweet>> {
    const body: Record<string, unknown> = { text: input.text };

    if (input.reply) {
      body.reply = { in_reply_to_tweet_id: input.reply.inReplyToTweetId };
      if (input.reply.excludeReplyUserIds) {
        (body.reply as Record<string, unknown>).exclude_reply_user_ids =
          input.reply.excludeReplyUserIds;
      }
    }

    if (input.quoteTweetId) {
      body.quote_tweet_id = input.quoteTweetId;
    }

    if (input.media?.mediaIds) {
      body.media = { media_ids: input.media.mediaIds };
      if (input.media.taggedUserIds) {
        (body.media as Record<string, unknown>).tagged_user_ids = input.media.taggedUserIds;
      }
    }

    if (input.poll) {
      body.poll = {
        duration_minutes: input.poll.durationMinutes,
        options: input.poll.options,
      };
    }

    if (input.replySettings) {
      body.reply_settings = input.replySettings;
    }

    if (input.geo?.placeId) {
      body.geo = { place_id: input.geo.placeId };
    }

    if (input.forSuperFollowersOnly) {
      body.for_super_followers_only = true;
    }

    if (input.directMessageDeepLink) {
      body.direct_message_deep_link = input.directMessageDeepLink;
    }

    return this.request('/tweets', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async deleteTweet(tweetId: string): Promise<{ deleted: boolean }> {
    const response = await this.request<{ data: { deleted: boolean } }>(`/tweets/${tweetId}`, {
      method: 'DELETE',
    });
    return response.data;
  }

  async getTweet(
    tweetId: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS,
    expansions?: Expansion[]
  ): Promise<TwitterApiResponse<Tweet>> {
    const params = this.buildQueryParams({
      'tweet.fields': fields,
      expansions,
    });
    return this.request(`/tweets/${tweetId}?${params}`);
  }

  async getTweets(
    tweetIds: string[],
    fields: TweetField[] = DEFAULT_TWEET_FIELDS,
    expansions?: Expansion[]
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      ids: tweetIds,
      'tweet.fields': fields,
      expansions,
    });
    return this.request(`/tweets?${params}`);
  }

  async searchRecentTweets(
    query: string,
    maxResults = 10,
    nextToken?: string,
    startTime?: string,
    endTime?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      query,
      max_results: maxResults,
      next_token: nextToken,
      start_time: startTime,
      end_time: endTime,
      'tweet.fields': fields,
    });
    return this.request(`/tweets/search/recent?${params}`);
  }

  async getUserTweets(
    userId: string,
    maxResults = 10,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/users/${userId}/tweets?${params}`);
  }

  async getUserMentions(
    userId: string,
    maxResults = 10,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/users/${userId}/mentions?${params}`);
  }

  async getHomeTimeline(
    maxResults = 10,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const userId = await this.getAuthenticatedUserId();
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/users/${userId}/timelines/reverse_chronological?${params}`);
  }

  async getTweetCounts(
    query: string,
    granularity: 'minute' | 'hour' | 'day' = 'hour',
    startTime?: string,
    endTime?: string
  ): Promise<TwitterApiResponse<{ start: string; end: string; tweet_count: number }[]>> {
    const params = this.buildQueryParams({
      query,
      granularity,
      start_time: startTime,
      end_time: endTime,
    });
    return this.request(`/tweets/counts/recent?${params}`);
  }

  async getQuoteTweets(
    tweetId: string,
    maxResults = 10,
    paginationToken?: string
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': DEFAULT_TWEET_FIELDS,
    });
    return this.request(`/tweets/${tweetId}/quote_tweets?${params}`);
  }

  async hideReply(tweetId: string, hidden: boolean): Promise<{ hidden: boolean }> {
    const response = await this.request<{ data: { hidden: boolean } }>(
      `/tweets/${tweetId}/hidden`,
      {
        method: 'PUT',
        body: JSON.stringify({ hidden }),
      }
    );
    return response.data;
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async getUser(
    userId: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User>> {
    const params = this.buildQueryParams({ 'user.fields': fields });
    return this.request(`/users/${userId}?${params}`);
  }

  async getUserByUsername(
    username: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User>> {
    const params = this.buildQueryParams({ 'user.fields': fields });
    return this.request(`/users/by/username/${username}?${params}`);
  }

  async getUsers(
    userIds: string[],
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      ids: userIds,
      'user.fields': fields,
    });
    return this.request(`/users?${params}`);
  }

  async getUsersByUsernames(
    usernames: string[],
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      usernames,
      'user.fields': fields,
    });
    return this.request(`/users/by?${params}`);
  }

  async getMe(fields: UserField[] = DEFAULT_USER_FIELDS): Promise<TwitterApiResponse<User>> {
    const params = this.buildQueryParams({ 'user.fields': fields });
    return this.request(`/users/me?${params}`);
  }

  async getFollowers(
    userId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/users/${userId}/followers?${params}`);
  }

  async getFollowing(
    userId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/users/${userId}/following?${params}`);
  }

  async followUser(targetUserId: string): Promise<{ following: boolean; pending_follow: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{
      data: { following: boolean; pending_follow: boolean };
    }>(`/users/${userId}/following`, {
      method: 'POST',
      body: JSON.stringify({ target_user_id: targetUserId }),
    });
    return response.data;
  }

  async unfollowUser(targetUserId: string): Promise<{ following: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { following: boolean } }>(
      `/users/${userId}/following/${targetUserId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  // ===========================================================================
  // Likes
  // ===========================================================================

  async likeTweet(tweetId: string): Promise<{ liked: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { liked: boolean } }>(`/users/${userId}/likes`, {
      method: 'POST',
      body: JSON.stringify({ tweet_id: tweetId }),
    });
    return response.data;
  }

  async unlikeTweet(tweetId: string): Promise<{ liked: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { liked: boolean } }>(
      `/users/${userId}/likes/${tweetId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async getLikedTweets(
    userId: string,
    maxResults = 10,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/users/${userId}/liked_tweets?${params}`);
  }

  async getLikingUsers(
    tweetId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/tweets/${tweetId}/liking_users?${params}`);
  }

  // ===========================================================================
  // Retweets
  // ===========================================================================

  async retweet(tweetId: string): Promise<{ retweeted: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { retweeted: boolean } }>(
      `/users/${userId}/retweets`,
      {
        method: 'POST',
        body: JSON.stringify({ tweet_id: tweetId }),
      }
    );
    return response.data;
  }

  async undoRetweet(tweetId: string): Promise<{ retweeted: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { retweeted: boolean } }>(
      `/users/${userId}/retweets/${tweetId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async getRetweeters(
    tweetId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/tweets/${tweetId}/retweeted_by?${params}`);
  }

  // ===========================================================================
  // Bookmarks
  // ===========================================================================

  async bookmarkTweet(tweetId: string): Promise<{ bookmarked: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { bookmarked: boolean } }>(
      `/users/${userId}/bookmarks`,
      {
        method: 'POST',
        body: JSON.stringify({ tweet_id: tweetId }),
      }
    );
    return response.data;
  }

  async removeBookmark(tweetId: string): Promise<{ bookmarked: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { bookmarked: boolean } }>(
      `/users/${userId}/bookmarks/${tweetId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async getBookmarks(
    maxResults = 10,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const userId = await this.getAuthenticatedUserId();
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/users/${userId}/bookmarks?${params}`);
  }

  // ===========================================================================
  // Blocks
  // ===========================================================================

  async blockUser(targetUserId: string): Promise<{ blocking: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { blocking: boolean } }>(
      `/users/${userId}/blocking`,
      {
        method: 'POST',
        body: JSON.stringify({ target_user_id: targetUserId }),
      }
    );
    return response.data;
  }

  async unblockUser(targetUserId: string): Promise<{ blocking: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { blocking: boolean } }>(
      `/users/${userId}/blocking/${targetUserId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async getBlockedUsers(
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const userId = await this.getAuthenticatedUserId();
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/users/${userId}/blocking?${params}`);
  }

  // ===========================================================================
  // Mutes
  // ===========================================================================

  async muteUser(targetUserId: string): Promise<{ muting: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { muting: boolean } }>(
      `/users/${userId}/muting`,
      {
        method: 'POST',
        body: JSON.stringify({ target_user_id: targetUserId }),
      }
    );
    return response.data;
  }

  async unmuteUser(targetUserId: string): Promise<{ muting: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { muting: boolean } }>(
      `/users/${userId}/muting/${targetUserId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async getMutedUsers(
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const userId = await this.getAuthenticatedUserId();
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/users/${userId}/muting?${params}`);
  }

  // ===========================================================================
  // Lists
  // ===========================================================================

  async getList(listId: string): Promise<TwitterApiResponse<TwitterList>> {
    return this.request(`/lists/${listId}`);
  }

  async getOwnedLists(
    userId: string,
    maxResults = 100,
    paginationToken?: string
  ): Promise<TwitterApiResponse<TwitterList[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.request(`/users/${userId}/owned_lists?${params}`);
  }

  async getListMemberships(
    userId: string,
    maxResults = 100,
    paginationToken?: string
  ): Promise<TwitterApiResponse<TwitterList[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.request(`/users/${userId}/list_memberships?${params}`);
  }

  async getListFollowers(
    listId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/lists/${listId}/followers?${params}`);
  }

  async getListMembers(
    listId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: UserField[] = DEFAULT_USER_FIELDS
  ): Promise<TwitterApiResponse<User[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'user.fields': fields,
    });
    return this.request(`/lists/${listId}/members?${params}`);
  }

  async getListTweets(
    listId: string,
    maxResults = 100,
    paginationToken?: string,
    fields: TweetField[] = DEFAULT_TWEET_FIELDS
  ): Promise<TwitterApiResponse<Tweet[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
      'tweet.fields': fields,
    });
    return this.request(`/lists/${listId}/tweets?${params}`);
  }

  async createList(input: ListCreateInput): Promise<TwitterApiResponse<TwitterList>> {
    return this.request('/lists', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        description: input.description,
        private: input.private,
      }),
    });
  }

  async updateList(
    listId: string,
    input: ListUpdateInput
  ): Promise<TwitterApiResponse<TwitterList>> {
    return this.request(`/lists/${listId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: input.name,
        description: input.description,
        private: input.private,
      }),
    });
  }

  async deleteList(listId: string): Promise<{ deleted: boolean }> {
    const response = await this.request<{ data: { deleted: boolean } }>(`/lists/${listId}`, {
      method: 'DELETE',
    });
    return response.data;
  }

  async addListMember(listId: string, userId: string): Promise<{ is_member: boolean }> {
    const response = await this.request<{ data: { is_member: boolean } }>(
      `/lists/${listId}/members`,
      {
        method: 'POST',
        body: JSON.stringify({ user_id: userId }),
      }
    );
    return response.data;
  }

  async removeListMember(listId: string, userId: string): Promise<{ is_member: boolean }> {
    const response = await this.request<{ data: { is_member: boolean } }>(
      `/lists/${listId}/members/${userId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async followList(listId: string): Promise<{ following: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { following: boolean } }>(
      `/users/${userId}/followed_lists`,
      {
        method: 'POST',
        body: JSON.stringify({ list_id: listId }),
      }
    );
    return response.data;
  }

  async unfollowList(listId: string): Promise<{ following: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { following: boolean } }>(
      `/users/${userId}/followed_lists/${listId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  async pinList(listId: string): Promise<{ pinned: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { pinned: boolean } }>(
      `/users/${userId}/pinned_lists`,
      {
        method: 'POST',
        body: JSON.stringify({ list_id: listId }),
      }
    );
    return response.data;
  }

  async unpinList(listId: string): Promise<{ pinned: boolean }> {
    const userId = await this.getAuthenticatedUserId();
    const response = await this.request<{ data: { pinned: boolean } }>(
      `/users/${userId}/pinned_lists/${listId}`,
      { method: 'DELETE' }
    );
    return response.data;
  }

  // ===========================================================================
  // Direct Messages
  // ===========================================================================

  async getDMConversations(
    maxResults = 100,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.request(`/dm_events?${params}`);
  }

  async getDMConversationMessages(
    conversationId: string,
    maxResults = 100,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.request(`/dm_conversations/${conversationId}/dm_events?${params}`);
  }

  async getDMConversationWithUser(
    participantId: string,
    maxResults = 100,
    paginationToken?: string
  ): Promise<TwitterApiResponse<DirectMessage[]>> {
    const params = this.buildQueryParams({
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.request(`/dm_conversations/with/${participantId}/dm_events?${params}`);
  }

  async sendDirectMessage(
    conversationId: string,
    input: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<DirectMessage>> {
    const body: Record<string, unknown> = { text: input.text };
    if (input.attachments?.mediaIds) {
      body.attachments = { media_ids: input.attachments.mediaIds };
    }
    return this.request(`/dm_conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async sendDirectMessageToUser(
    participantId: string,
    input: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<DirectMessage>> {
    const body: Record<string, unknown> = { text: input.text };
    if (input.attachments?.mediaIds) {
      body.attachments = { media_ids: input.attachments.mediaIds };
    }
    return this.request(`/dm_conversations/with/${participantId}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async createGroupDMConversation(
    participantIds: string[],
    message: DirectMessageCreateInput
  ): Promise<TwitterApiResponse<{ dm_conversation_id: string; dm_event_id: string }>> {
    const body: Record<string, unknown> = {
      conversation_type: 'Group',
      participant_ids: participantIds,
      message: { text: message.text },
    };
    if (message.attachments?.mediaIds) {
      (body.message as Record<string, unknown>).attachments = {
        media_ids: message.attachments.mediaIds,
      };
    }
    return this.request('/dm_conversations', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // ===========================================================================
  // Spaces
  // ===========================================================================

  async getSpace(spaceId: string): Promise<TwitterApiResponse<Space>> {
    return this.request(`/spaces/${spaceId}`);
  }

  async getSpaces(spaceIds: string[]): Promise<TwitterApiResponse<Space[]>> {
    const params = this.buildQueryParams({ ids: spaceIds });
    return this.request(`/spaces?${params}`);
  }

  async getSpacesByCreatorIds(creatorIds: string[]): Promise<TwitterApiResponse<Space[]>> {
    const params = this.buildQueryParams({ user_ids: creatorIds });
    return this.request(`/spaces/by/creator_ids?${params}`);
  }

  async searchSpaces(
    query: string,
    state: 'live' | 'scheduled' | 'all' = 'all'
  ): Promise<TwitterApiResponse<Space[]>> {
    const params = this.buildQueryParams({ query, state });
    return this.request(`/spaces/search?${params}`);
  }

  async getSpaceBuyers(spaceId: string): Promise<TwitterApiResponse<User[]>> {
    return this.request(`/spaces/${spaceId}/buyers`);
  }

  async getSpaceTweets(spaceId: string): Promise<TwitterApiResponse<Tweet[]>> {
    return this.request(`/spaces/${spaceId}/tweets`);
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Twitter client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createTwitterClient(credentials: TenantCredentials): TwitterClient {
  return new TwitterClientImpl(credentials);
}
