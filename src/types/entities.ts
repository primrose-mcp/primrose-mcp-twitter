/**
 * X (Twitter) API Entity Types
 *
 * Data structures for Twitter/X API v2 entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return (max depends on endpoint) */
  maxResults?: number;
  /** Pagination token for next page */
  paginationToken?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  data: T[];
  /** Metadata about the response */
  meta?: {
    resultCount?: number;
    nextToken?: string;
    previousToken?: string;
  };
  /** Included expansions */
  includes?: TwitterIncludes;
}

// =============================================================================
// Tweet / Post
// =============================================================================

export interface Tweet {
  id: string;
  text: string;
  authorId?: string;
  conversationId?: string;
  createdAt?: string;
  editHistoryTweetIds?: string[];
  inReplyToUserId?: string;
  lang?: string;
  possiblySensitive?: boolean;
  referencedTweets?: ReferencedTweet[];
  replySettings?: 'everyone' | 'mentionedUsers' | 'following' | 'subscribers';
  source?: string;
  withheld?: TweetWithheld;
  attachments?: {
    mediaKeys?: string[];
    pollIds?: string[];
  };
  contextAnnotations?: ContextAnnotation[];
  entities?: TweetEntities;
  geo?: TweetGeo;
  publicMetrics?: TweetPublicMetrics;
  organicMetrics?: TweetOrganicMetrics;
  nonPublicMetrics?: TweetNonPublicMetrics;
  promotedMetrics?: TweetPromotedMetrics;
}

export interface ReferencedTweet {
  type: 'retweeted' | 'quoted' | 'replied_to';
  id: string;
}

export interface TweetWithheld {
  copyright: boolean;
  countryCodes?: string[];
  scope?: 'tweet' | 'user';
}

export interface ContextAnnotation {
  domain: {
    id: string;
    name: string;
    description?: string;
  };
  entity: {
    id: string;
    name: string;
    description?: string;
  };
}

export interface TweetEntities {
  annotations?: Annotation[];
  cashtags?: Cashtag[];
  hashtags?: Hashtag[];
  mentions?: Mention[];
  urls?: UrlEntity[];
}

export interface Annotation {
  start: number;
  end: number;
  probability: number;
  type: string;
  normalizedText: string;
}

export interface Cashtag {
  start: number;
  end: number;
  tag: string;
}

export interface Hashtag {
  start: number;
  end: number;
  tag: string;
}

export interface Mention {
  start: number;
  end: number;
  username: string;
  id?: string;
}

export interface UrlEntity {
  start: number;
  end: number;
  url: string;
  expandedUrl?: string;
  displayUrl?: string;
  unwoundUrl?: string;
  title?: string;
  description?: string;
  mediaKey?: string;
}

export interface TweetGeo {
  coordinates?: {
    type: 'Point';
    coordinates: [number, number];
  };
  placeId?: string;
}

export interface TweetPublicMetrics {
  retweetCount: number;
  replyCount: number;
  likeCount: number;
  quoteCount: number;
  bookmarkCount?: number;
  impressionCount?: number;
}

export interface TweetOrganicMetrics {
  impressionCount: number;
  urlLinkClicks?: number;
  userProfileClicks: number;
  retweetCount: number;
  replyCount: number;
  likeCount: number;
}

export interface TweetNonPublicMetrics {
  impressionCount: number;
  urlLinkClicks?: number;
  userProfileClicks: number;
}

export interface TweetPromotedMetrics {
  impressionCount: number;
  urlLinkClicks?: number;
  userProfileClicks: number;
  retweetCount: number;
  replyCount: number;
  likeCount: number;
}

export interface TweetCreateInput {
  text: string;
  directMessageDeepLink?: string;
  forSuperFollowersOnly?: boolean;
  geo?: { placeId: string };
  media?: {
    mediaIds?: string[];
    taggedUserIds?: string[];
  };
  poll?: {
    durationMinutes: number;
    options: string[];
    replySettings?: 'following' | 'mentionedUsers' | 'subscribers' | 'verified';
  };
  quoteTweetId?: string;
  reply?: {
    inReplyToTweetId: string;
    excludeReplyUserIds?: string[];
  };
  replySettings?: 'following' | 'mentionedUsers' | 'subscribers' | 'verified';
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: string;
  name: string;
  username: string;
  createdAt?: string;
  description?: string;
  entities?: UserEntities;
  location?: string;
  pinnedTweetId?: string;
  profileImageUrl?: string;
  protected?: boolean;
  publicMetrics?: UserPublicMetrics;
  url?: string;
  verified?: boolean;
  verifiedType?: 'blue' | 'business' | 'government' | 'none';
  withheld?: UserWithheld;
}

export interface UserEntities {
  url?: {
    urls?: UrlEntity[];
  };
  description?: {
    urls?: UrlEntity[];
    hashtags?: Hashtag[];
    mentions?: Mention[];
    cashtags?: Cashtag[];
  };
}

export interface UserPublicMetrics {
  followersCount: number;
  followingCount: number;
  tweetCount: number;
  listedCount: number;
  likeCount?: number;
}

export interface UserWithheld {
  countryCodes?: string[];
  scope?: 'user';
}

// =============================================================================
// List
// =============================================================================

export interface TwitterList {
  id: string;
  name: string;
  createdAt?: string;
  description?: string;
  followerCount?: number;
  memberCount?: number;
  ownerId?: string;
  private?: boolean;
}

export interface ListCreateInput {
  name: string;
  description?: string;
  private?: boolean;
}

export interface ListUpdateInput {
  name?: string;
  description?: string;
  private?: boolean;
}

// =============================================================================
// Direct Message
// =============================================================================

export interface DirectMessage {
  id: string;
  text: string;
  eventType: 'MessageCreate' | 'ParticipantsJoin' | 'ParticipantsLeave';
  dmConversationId: string;
  createdAt?: string;
  senderId?: string;
  attachments?: {
    mediaKeys?: string[];
  };
  referencedTweets?: { id: string }[];
}

export interface DirectMessageCreateInput {
  text: string;
  attachments?: {
    mediaIds?: string[];
  };
}

export interface DMConversation {
  id: string;
  type: 'one_to_one' | 'group';
}

// =============================================================================
// Space
// =============================================================================

export interface Space {
  id: string;
  state: 'live' | 'scheduled' | 'ended';
  title?: string;
  hostIds?: string[];
  createdAt?: string;
  creatorId?: string;
  endedAt?: string;
  lang?: string;
  isTicketed?: boolean;
  invitedUserIds?: string[];
  participantCount?: number;
  scheduledStart?: string;
  speakerIds?: string[];
  startedAt?: string;
  subscriberCount?: number;
  topicIds?: string[];
  updatedAt?: string;
}

// =============================================================================
// Media
// =============================================================================

export interface Media {
  mediaKey: string;
  type: 'photo' | 'video' | 'animated_gif';
  url?: string;
  previewImageUrl?: string;
  durationMs?: number;
  height?: number;
  width?: number;
  altText?: string;
  publicMetrics?: {
    viewCount?: number;
  };
  nonPublicMetrics?: {
    playback0Count?: number;
    playback25Count?: number;
    playback50Count?: number;
    playback75Count?: number;
    playback100Count?: number;
  };
  organicMetrics?: {
    playback0Count?: number;
    playback25Count?: number;
    playback50Count?: number;
    playback75Count?: number;
    playback100Count?: number;
    viewCount?: number;
  };
}

// =============================================================================
// Poll
// =============================================================================

export interface Poll {
  id: string;
  options: PollOption[];
  durationMinutes?: number;
  endDatetime?: string;
  votingStatus?: 'open' | 'closed';
}

export interface PollOption {
  position: number;
  label: string;
  votes: number;
}

// =============================================================================
// Place
// =============================================================================

export interface Place {
  id: string;
  fullName: string;
  name?: string;
  country?: string;
  countryCode?: string;
  geo?: {
    type: 'Feature';
    bbox: [number, number, number, number];
    properties: Record<string, unknown>;
  };
  placeType?: string;
  containedWithin?: string[];
}

// =============================================================================
// Includes (Expansions)
// =============================================================================

export interface TwitterIncludes {
  tweets?: Tweet[];
  users?: User[];
  media?: Media[];
  polls?: Poll[];
  places?: Place[];
}

// =============================================================================
// Tweet Count
// =============================================================================

export interface TweetCount {
  start: string;
  end: string;
  tweetCount: number;
}

// =============================================================================
// Bookmark
// =============================================================================

export interface Bookmark {
  tweetId: string;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

// =============================================================================
// API Response Types
// =============================================================================

export interface TwitterApiResponse<T> {
  data?: T;
  meta?: {
    resultCount?: number;
    nextToken?: string;
    previousToken?: string;
    newestId?: string;
    oldestId?: string;
    totalTweetCount?: number;
  };
  includes?: TwitterIncludes;
  errors?: TwitterApiError[];
}

export interface TwitterApiError {
  detail?: string;
  title?: string;
  resourceType?: string;
  parameter?: string;
  value?: string;
  type?: string;
}

// =============================================================================
// Tweet Fields
// =============================================================================

export type TweetField =
  | 'attachments'
  | 'author_id'
  | 'context_annotations'
  | 'conversation_id'
  | 'created_at'
  | 'edit_controls'
  | 'edit_history_tweet_ids'
  | 'entities'
  | 'geo'
  | 'id'
  | 'in_reply_to_user_id'
  | 'lang'
  | 'non_public_metrics'
  | 'organic_metrics'
  | 'possibly_sensitive'
  | 'promoted_metrics'
  | 'public_metrics'
  | 'referenced_tweets'
  | 'reply_settings'
  | 'source'
  | 'text'
  | 'withheld';

export type UserField =
  | 'created_at'
  | 'description'
  | 'entities'
  | 'id'
  | 'location'
  | 'name'
  | 'pinned_tweet_id'
  | 'profile_image_url'
  | 'protected'
  | 'public_metrics'
  | 'url'
  | 'username'
  | 'verified'
  | 'verified_type'
  | 'withheld';

export type MediaField =
  | 'alt_text'
  | 'duration_ms'
  | 'height'
  | 'media_key'
  | 'non_public_metrics'
  | 'organic_metrics'
  | 'preview_image_url'
  | 'promoted_metrics'
  | 'public_metrics'
  | 'type'
  | 'url'
  | 'width';

export type PlaceField =
  | 'contained_within'
  | 'country'
  | 'country_code'
  | 'full_name'
  | 'geo'
  | 'id'
  | 'name'
  | 'place_type';

export type PollField = 'duration_minutes' | 'end_datetime' | 'id' | 'options' | 'voting_status';

export type Expansion =
  | 'attachments.media_keys'
  | 'attachments.poll_ids'
  | 'author_id'
  | 'edit_history_tweet_ids'
  | 'entities.mentions.username'
  | 'geo.place_id'
  | 'in_reply_to_user_id'
  | 'referenced_tweets.id'
  | 'referenced_tweets.id.author_id';
