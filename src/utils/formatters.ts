/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  DirectMessage,
  ResponseFormat,
  Space,
  Tweet,
  TwitterApiResponse,
  TwitterList,
  User,
} from '../types/entities.js';
import { TwitterApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof TwitterApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isTwitterApiResponse(data)) {
    return formatTwitterApiResponseAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for Twitter API response
 */
function isTwitterApiResponse(data: unknown): data is TwitterApiResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    ('data' in data || 'meta' in data || 'includes' in data)
  );
}

/**
 * Format Twitter API response as Markdown
 */
function formatTwitterApiResponseAsMarkdown(
  response: TwitterApiResponse<unknown>,
  entityType: string
): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (response.meta) {
    if (response.meta.resultCount !== undefined) {
      lines.push(`**Results:** ${response.meta.resultCount}`);
    }
    if (response.meta.nextToken) {
      lines.push(`**Next token:** \`${response.meta.nextToken}\``);
    }
    lines.push('');
  }

  if (!response.data) {
    lines.push('_No data found._');
    return lines.join('\n');
  }

  const dataArray = Array.isArray(response.data) ? response.data : [response.data];

  if (dataArray.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'tweets':
    case 'timeline':
    case 'mentions':
    case 'search':
      lines.push(formatTweetsTable(dataArray as Tweet[]));
      break;
    case 'users':
    case 'followers':
    case 'following':
      lines.push(formatUsersTable(dataArray as User[]));
      break;
    case 'lists':
      lines.push(formatListsTable(dataArray as TwitterList[]));
      break;
    case 'spaces':
      lines.push(formatSpacesTable(dataArray as Space[]));
      break;
    case 'messages':
      lines.push(formatMessagesTable(dataArray as DirectMessage[]));
      break;
    default:
      lines.push(formatGenericTable(dataArray));
  }

  return lines.join('\n');
}

/**
 * Format tweets as Markdown table
 */
function formatTweetsTable(tweets: Tweet[]): string {
  const lines: string[] = [];
  lines.push('| ID | Text | Author | Created | Metrics |');
  lines.push('|---|---|---|---|---|');

  for (const tweet of tweets) {
    const text = tweet.text.length > 50 ? `${tweet.text.substring(0, 50)}...` : tweet.text;
    const metrics = tweet.publicMetrics
      ? `♥${tweet.publicMetrics.likeCount} 🔁${tweet.publicMetrics.retweetCount}`
      : '-';
    lines.push(
      `| ${tweet.id} | ${text.replace(/\|/g, '\\|').replace(/\n/g, ' ')} | ${tweet.authorId || '-'} | ${tweet.createdAt || '-'} | ${metrics} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: User[]): string {
  const lines: string[] = [];
  lines.push('| ID | Username | Name | Followers | Following |');
  lines.push('|---|---|---|---|---|');

  for (const user of users) {
    const followers = user.publicMetrics?.followersCount ?? '-';
    const following = user.publicMetrics?.followingCount ?? '-';
    lines.push(`| ${user.id} | @${user.username} | ${user.name} | ${followers} | ${following} |`);
  }

  return lines.join('\n');
}

/**
 * Format lists as Markdown table
 */
function formatListsTable(lists: TwitterList[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Members | Followers | Private |');
  lines.push('|---|---|---|---|---|');

  for (const list of lists) {
    lines.push(
      `| ${list.id} | ${list.name} | ${list.memberCount ?? '-'} | ${list.followerCount ?? '-'} | ${list.private ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format spaces as Markdown table
 */
function formatSpacesTable(spaces: Space[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | State | Participants | Scheduled |');
  lines.push('|---|---|---|---|---|');

  for (const space of spaces) {
    lines.push(
      `| ${space.id} | ${space.title || '-'} | ${space.state} | ${space.participantCount ?? '-'} | ${space.scheduledStart || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format direct messages as Markdown table
 */
function formatMessagesTable(messages: DirectMessage[]): string {
  const lines: string[] = [];
  lines.push('| ID | Event | Text | Sender | Created |');
  lines.push('|---|---|---|---|---|');

  for (const msg of messages) {
    const text = msg.text.length > 40 ? `${msg.text.substring(0, 40)}...` : msg.text;
    lines.push(
      `| ${msg.id} | ${msg.eventType} | ${text.replace(/\|/g, '\\|').replace(/\n/g, ' ')} | ${msg.senderId || '-'} | ${msg.createdAt || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => {
      const val = record[k];
      if (val === null || val === undefined) return '-';
      const str = String(val);
      return str.length > 30 ? `${str.substring(0, 30)}...` : str;
    });
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  switch (entityType) {
    case 'tweets':
    case 'timeline':
    case 'mentions':
    case 'search':
      return formatTweetsTable(data as Tweet[]);
    case 'users':
    case 'followers':
    case 'following':
      return formatUsersTable(data as User[]);
    case 'lists':
      return formatListsTable(data as TwitterList[]);
    case 'spaces':
      return formatSpacesTable(data as Space[]);
    case 'messages':
      return formatMessagesTable(data as DirectMessage[]);
    default:
      return formatGenericTable(data);
  }
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
