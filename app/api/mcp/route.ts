import { createMcpHandler } from '@modelcontextprotocol/server';
import { mcpServer } from '@/lib/mcp';
import { siteUrl } from '@/lib/shared';

// The site's MCP server (lib/mcp.ts), over HTTP. Each request is answered on its own, so
// nothing is kept between two of them and there is no session to open or close: the
// handler answers an MCP client's GET or DELETE itself, with the 405 the client expects.
const handler = createMcpHandler(mcpServer);

const answer = (request: Request) => handler.fetch(request);

const about = `# Thaw’s MCP server

This address is an MCP server (https://modelcontextprotocol.io): the docs, release notes and pages of Thaw and Floe as tools for an AI app. Add ${siteUrl}/api/mcp to the app as a remote server, over Streamable HTTP. It needs no key, and it only reads.

- search: search the docs and release notes.
- list_pages: every page of the site and its docs, as ${siteUrl}/llms.txt lists them.
- get_page: one page as Markdown, by its address.
`;

/**
 * An MCP client's GET asks for a stream of events. Any other is someone, or something
 * following llms.txt, opening the address, and is told what it is.
 */
function GET(request: Request) {
  if (request.headers.get('accept')?.includes('text/event-stream')) return answer(request);
  return new Response(about, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' },
  });
}

export { answer as DELETE, answer as POST, GET };
