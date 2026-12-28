import { McpServer } from '@modelcontextprotocol/server';
import { registerSearchTool } from 'fumadocs-core/mcp';
import { z } from 'zod';
import { llmsIndex } from '@/lib/llms';
import { searchServer } from '@/lib/search-server';
import { siteUrl } from '@/lib/shared';
import { siteMarkdown } from '@/lib/site-markdown';
import { docsLlms, source } from '@/lib/source';

// The site for an AI app that speaks MCP (modelcontextprotocol.io), served at /api/mcp: the
// same three things a browser agent gets from WebMCP (components/web-mcp.tsx) and anyone
// gets from llms.txt, the search API and a page's Markdown. Every tool only reads.

const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

/**
 * A page's address as the site keys it, from what a tool was given: the whole address
 * from llms.txt, a path from a search result with its heading, or either with `.md`.
 */
function pathOf(address: string) {
  if (!URL.canParse(address, siteUrl)) return undefined;
  const path = new URL(address, siteUrl).pathname.replace(/\.md$/, '').replace(/(.)\/$/, '$1');
  return path === '/index' ? '/' : path;
}

/** A page as Markdown, one of the site's own or one of the docs', or nothing. */
async function pageMarkdown(path: string) {
  const own = await siteMarkdown(path);
  if (own !== undefined) return own;
  const page = source.getPageByUrl(path);
  return page ? docsLlms.page(page) : undefined;
}

export function mcpServer() {
  const server = new McpServer(
    { name: 'thaw', title: 'Thaw', version: '1.0.0' },
    {
      // The tools never change, and a stream held open to watch them would keep a function
      // running until it timed out.
      capabilities: { tools: { listChanged: false } },
      instructions:
        'Search and read the docs, release notes and pages of Thaw, the open source menu bar manager for macOS, and Floe, the launcher from the same people.',
    },
  );

  registerSearchTool(server, searchServer);

  server.registerTool(
    'list_pages',
    {
      title: 'List Pages',
      description:
        'List every page of the site and its docs, with its address and what it is about.',
      annotations: readOnly,
      inputSchema: z.object({}),
    },
    () => ({ content: [{ type: 'text', text: llmsIndex() }] }),
  );

  server.registerTool(
    'get_page',
    {
      title: 'Get Page',
      description:
        'Read a page as Markdown by its address, from list_pages or search: /docs/thaw/permissions, /faq, or the same with the site’s domain.',
      annotations: readOnly,
      inputSchema: z.object({ url: z.string() }),
    },
    async ({ url }) => {
      const path = pathOf(url);
      const text = path === undefined ? undefined : await pageMarkdown(path);
      if (text === undefined) {
        return {
          content: [
            { type: 'text', text: `There is no page at ${url}. list_pages has every address.` },
          ],
          isError: true,
        };
      }
      return { content: [{ type: 'text', text }] };
    },
  );

  return server;
}
