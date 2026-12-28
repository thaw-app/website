import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

/** The docs and release notes, indexed: what the search box's API and the MCP server search. */
export const searchServer = createFromSource(source);
