# Twitter (X) MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/twitter)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Twitter/X, enabling AI assistants to interact with tweets, users, engagement, direct messages, and social features.

## Features

- **Tweets** - Create, read, and manage tweets
- **Users** - Look up user profiles and information
- **Engagement** - Like, retweet, and quote tweets
- **Social** - Follow, unfollow, and manage relationships
- **Lists** - Create and manage Twitter lists
- **Messages** - Send and receive direct messages
- **Spaces** - Access Twitter Spaces information

## Quick Start

### Recommended: Use Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  apiKey: process.env.PRIMROSE_API_KEY,
});

const twitterClient = primrose.getClient('twitter', {
  bearerToken: process.env.TWITTER_BEARER_TOKEN,
});
```

## Manual Installation

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- Twitter Developer account with API access

### Setup

1. Clone and install dependencies:

```bash
git clone <repository-url>
cd primrose-mcp-twitter
npm install
```

2. Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Configuration

### Required Headers (one of)

| Header | Description |
|--------|-------------|
| `X-Twitter-Bearer-Token` | OAuth 2.0 Bearer Token (for app-only auth) |
| `X-Twitter-Access-Token` | OAuth 2.0 User Access Token (for user context) |

### Optional Headers (for OAuth 1.0a User Context)

| Header | Description |
|--------|-------------|
| `X-Twitter-API-Key` | API Key (Consumer Key) |
| `X-Twitter-API-Secret` | API Secret (Consumer Secret) |
| `X-Twitter-Access-Token-Secret` | OAuth 1.0a Access Token Secret |

### Example Request

```bash
curl -X POST https://your-worker.workers.dev/mcp \
  -H "Content-Type: application/json" \
  -H "X-Twitter-Bearer-Token: your-bearer-token" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

## Available Tools

### Tweet Tools
- `twitter_create_tweet` - Post a new tweet
- `twitter_get_tweet` - Get tweet by ID
- `twitter_delete_tweet` - Delete a tweet
- `twitter_search_tweets` - Search for tweets
- `twitter_get_user_tweets` - Get tweets from a user

### User Tools
- `twitter_get_user` - Get user profile by ID or username
- `twitter_get_users` - Get multiple users
- `twitter_search_users` - Search for users

### Engagement Tools
- `twitter_like_tweet` - Like a tweet
- `twitter_unlike_tweet` - Unlike a tweet
- `twitter_retweet` - Retweet a tweet
- `twitter_unretweet` - Remove a retweet
- `twitter_quote_tweet` - Quote tweet

### Social Tools
- `twitter_follow_user` - Follow a user
- `twitter_unfollow_user` - Unfollow a user
- `twitter_get_followers` - Get user's followers
- `twitter_get_following` - Get users someone follows
- `twitter_block_user` - Block a user
- `twitter_mute_user` - Mute a user

### List Tools
- `twitter_create_list` - Create a new list
- `twitter_get_list` - Get list details
- `twitter_update_list` - Update list settings
- `twitter_delete_list` - Delete a list
- `twitter_add_list_member` - Add member to list
- `twitter_get_list_tweets` - Get tweets from a list

### Message Tools
- `twitter_send_dm` - Send a direct message
- `twitter_get_dm_conversations` - Get DM conversations
- `twitter_get_dm_events` - Get DM events

### Space Tools
- `twitter_get_space` - Get Space details
- `twitter_search_spaces` - Search for Spaces

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type check
npm run typecheck

# Deploy
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Twitter API Documentation](https://developer.twitter.com/en/docs)
- [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
- [Model Context Protocol](https://modelcontextprotocol.io)
