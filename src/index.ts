/**
 * Twitter MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys, tokens) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers (one of):
 * - X-Twitter-Bearer-Token: OAuth 2.0 Bearer Token (app-only auth)
 * - X-Twitter-Access-Token: OAuth 2.0 User Access Token (user context)
 *
 * Optional Headers (for OAuth 1.0a):
 * - X-Twitter-API-Key: Consumer Key
 * - X-Twitter-API-Secret: Consumer Secret
 * - X-Twitter-Access-Token-Secret: Access Token Secret
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createTwitterClient } from './client.js';
import {
  registerTweetTools,
  registerUserTools,
  registerEngagementTools,
  registerSocialTools,
  registerListTools,
  registerMessageTools,
  registerSpaceTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'twitter-mcp-server';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode (Option 2) instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class TwitterMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    // NOTE: Stateful mode requires credentials to be configured differently.
    // For multi-tenant, use the stateless endpoint at /mcp instead.
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Twitter-Bearer-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createTwitterClient(credentials);

  // Register all Twitter tools
  registerTweetTools(server, client);
  registerUserTools(server, client);
  registerEngagementTools(server, client);
  registerSocialTools(server, client);
  registerListTools(server, client);
  registerMessageTools(server, client);
  registerSpaceTools(server, client);

  // Test connection tool
  server.tool('twitter_test_connection', 'Test the connection to the Twitter API', {}, async () => {
    try {
      const result = await client.testConnection();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Option 1: Stateful MCP with McpAgent (requires Durable Objects)
    // ==========================================================================
    // Uncomment to use McpAgent for stateful sessions:
    //
    // if (url.pathname === '/sse' || url.pathname === '/mcp') {
    //   return TwitterMcpAgent.serveSSE('/sse').fetch(request, env, ctx);
    // }

    // ==========================================================================
    // Option 2: Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Twitter-Bearer-Token or X-Twitter-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Twitter/X MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Twitter-Bearer-Token': 'OAuth 2.0 Bearer Token (app-only auth)',
            'X-Twitter-Access-Token': 'OAuth 2.0 User Access Token (user context)',
          },
          optional_headers: {
            'X-Twitter-API-Key': 'OAuth 1.0a Consumer Key',
            'X-Twitter-API-Secret': 'OAuth 1.0a Consumer Secret',
            'X-Twitter-Access-Token-Secret': 'OAuth 1.0a Access Token Secret',
          },
        },
        tools: {
          tweets:
            'Create, delete, get, search tweets, timelines, counts, quote tweets, hide replies',
          users: 'Get users by ID/username, followers, following, follow/unfollow',
          engagement: 'Like, unlike, retweet, undo retweet, bookmark, unbookmark',
          social: 'Block, unblock, mute, unmute users',
          lists: 'Create, update, delete lists, manage members, follow/pin lists',
          messages: 'Get DM conversations, send direct messages, create group DMs',
          spaces: 'Get Spaces, search Spaces, get Space buyers and tweets',
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
