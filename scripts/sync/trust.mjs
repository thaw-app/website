// What /trust summarizes: sections of each product's docs, found by their
// headings once the docs are written, and the list of services in thaw-app/backend's README.
// The docs stay the full text; the page shows the short version and links to them.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { request } from '../request.mjs';
import { contentDir, githubHeaders, libFile } from './config.mjs';

const backend = { repo: 'thaw-app/backend', ref: 'main' };

// Where each part of the page is in the docs. `term` is the table column a row is named by,
// and `needs` is what the page draws the part from: a section without it is not used.
const sources = {
  thaw: {
    permissions: { page: 'permissions', heading: 'What Thaw asks for', needs: 'rows' },
    grant: { page: 'permissions', heading: 'macOS 27.3 and later', needs: 'paragraphs' },
    network: { page: 'network', heading: 'What each call is', needs: 'rows' },
    risks: { page: 'assurance-case', heading: 'Residual risks', needs: 'items' },
  },
  floe: {
    permissions: { page: 'interfaces', heading: 'macOS permissions', needs: 'paragraphs' },
    network: { page: 'interfaces', heading: 'Network', term: 1, needs: 'rows' },
    risks: { page: 'assurance-case', heading: 'Residual risks', needs: 'items' },
  },
};

// The table in thaw-app/backend's README the services are read from, by its columns.
const serviceColumns = ['Folder', 'Address', 'What it does'];

/** A heading as the docs give it an id: "6. Residual risks" is #6-residual-risks. */
function anchorOf(heading) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/ /g, '-');
}

/**
 * The text under a heading, up to the next heading of its level or above. A numbered
 * heading ("6. Residual risks") is found by its words.
 */
function sectionOf(markdown, wanted) {
  const lines = markdown.split('\n');
  let fence = false;
  let start = -1;
  let level = 0;
  let found = '';
  for (let index = 0; index < lines.length; index++) {
    if (/^```/.test(lines[index])) fence = !fence;
    if (fence) continue;
    const heading = /^(#{2,4})\s+(.+?)\s*$/.exec(lines[index]);
    if (!heading) continue;
    if (start >= 0 && heading[1].length <= level) {
      return { heading: found, body: lines.slice(start, index).join('\n').trim() };
    }
    if (start < 0 && heading[2].replace(/^\d+\.\s+/, '') === wanted) {
      start = index + 1;
      level = heading[1].length;
      found = heading[2];
    }
  }
  return start < 0 ? null : { heading: found, body: lines.slice(start).join('\n').trim() };
}

/** A Markdown table row's cells, leaving a | inside backticks alone. */
function cellsOf(line) {
  const cells = [];
  let cell = '';
  let code = false;
  for (const character of line.trim().replace(/^\||\|$/g, '')) {
    if (character === '`') code = !code;
    if (character === '|' && !code) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }
  return [...cells, cell.trim()];
}

/** A text's tables, each as its lines. */
function tablesIn(body) {
  const tables = [];
  let table = null;
  for (const line of body.split('\n')) {
    if (line.trim().startsWith('|')) {
      if (!table) {
        table = [];
        tables.push(table);
      }
      table.push(line);
    } else {
      table = null;
    }
  }
  return tables;
}

/** The first table in a section, each row named by one column, the others under their headers. */
function tableOf(body, term = 0) {
  const lines = tablesIn(body)[0] ?? [];
  if (lines.length < 3) return [];
  const header = cellsOf(lines[0]);
  return lines.slice(2).map((line) => {
    const cells = cellsOf(line);
    return {
      term: cells[term],
      details: header
        .map((label, index) => ({ label, value: cells[index] ?? '' }))
        .filter((_, index) => index !== term),
    };
  });
}

/**
 * The paragraphs of a section that are not a table, a list, a heading or code. An indented
 * block belongs to the list item above it.
 */
function paragraphsOf(body) {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .split(/\n[ \t]*\n/)
    .filter((block) => !/^[ \t]/.test(block))
    .map((block) => block.trim())
    .filter((block) => block && !/^(\||#|\d+\.\s|[-*]\s)/.test(block))
    .map((block) => block.replace(/\s*\n\s*/g, ' '));
}

/**
 * A numbered list's items, each cut to what it leads with: its bold opening where it has
 * one, or else its first sentence.
 */
function itemsOf(body) {
  const items = [];
  for (const line of body.split('\n')) {
    const start = /^\d+\.\s+(.*)$/.exec(line);
    if (start) items.push(start[1]);
    else if (items.length && /^\s+\S/.test(line)) items[items.length - 1] += ` ${line.trim()}`;
  }
  return items.map((item) => {
    const bold = /^\*\*(.+?)\*\*/.exec(item);
    if (bold) return bold[1];
    return item.split(/(?<=[a-z0-9)`’][.!?])\s+(?=[A-Z])/)[0];
  });
}

function partOf(markdown, { heading, term }) {
  const section = sectionOf(markdown, heading);
  if (!section) return null;
  const rows = tableOf(section.body, term);
  const items = itemsOf(section.body);
  const paragraphs = paragraphsOf(section.body);
  return {
    anchor: anchorOf(section.heading),
    ...(rows.length && { rows }),
    ...(items.length && { items }),
    ...(paragraphs.length && { paragraphs }),
  };
}

/**
 * The services from the README's table with the service columns, which must give each row
 * an address, what it does and its folder. Anything else throws, so the last list stays.
 */
function servicesFrom(markdown) {
  const table = tablesIn(markdown).find(
    (lines) => cellsOf(lines[0]).join('|') === serviceColumns.join('|'),
  );
  if (!table) throw new Error(`no table with the columns ${serviceColumns.join(', ')}`);
  const rows = tableOf(table.join('\n'), 1);
  if (!rows.length) throw new Error('the table of services is empty');
  return rows.map(({ term, details }) => {
    const value = (label) => details.find((detail) => detail.label === label)?.value ?? '';
    const folder = /\[`?([^`\]]+)`?\]/.exec(value('Folder'))?.[1];
    const does = value('What it does');
    if (!term || !does || !folder)
      throw new Error('a service is missing its address, use or folder');
    return {
      address: term,
      does,
      code: `https://github.com/${backend.repo}/tree/${backend.ref}/${folder}`,
    };
  });
}

/** The services on thaw.run, from the table in thaw-app/backend's README. */
async function servicesOf() {
  const response = await request(
    `https://raw.githubusercontent.com/${backend.repo}/${backend.ref}/README.md`,
    { headers: githubHeaders() },
  );
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return servicesFrom(await response.text());
}

/**
 * A part read now if it has what the page draws it from, or else the last copy, marked
 * stale: its anchor may no longer be in the docs, so the page links to the docs page alone.
 * The warning says which of the two went wrong.
 */
function chosenPart(part, before, where, product) {
  if (part?.[where.needs]?.length) return part;
  console.warn(
    part
      ? `trust: “${where.heading}” in ${product}’s ${where.page}.md has no ${where.needs} any more; the last copy stays.`
      : `trust: “${where.heading}” is not in ${product}’s ${where.page}.md; the last copy stays.`,
  );
  return before?.[where.needs]?.length ? { ...before, stale: true } : undefined;
}

/**
 * Writes lib/trust.json. A part that cannot be found keeps what was read last time, and
 * says so, so a renamed heading leaves the page as it was instead of empty.
 */
async function trustFacts() {
  const file = libFile('trust.json');
  const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const facts = {};
  for (const [product, parts] of Object.entries(sources)) {
    facts[product] = {};
    for (const [name, where] of Object.entries(parts)) {
      const path = join(contentDir, product, `${where.page}.md`);
      const part = existsSync(path) ? partOf(readFileSync(path, 'utf8'), where) : null;
      const kept = chosenPart(part, before[product]?.[name], where, product);
      if (kept) facts[product][name] = { page: where.page, ...kept };
    }
  }
  try {
    facts.services = await servicesOf();
  } catch (error) {
    console.warn(`trust: the services were not refreshed (${error.message}).`);
    if (before.services) facts.services = before.services;
  }
  writeFileSync(file, `${JSON.stringify(facts, null, 2)}\n`);
}

export {
  anchorOf,
  cellsOf,
  chosenPart,
  itemsOf,
  paragraphsOf,
  sectionOf,
  servicesFrom,
  tableOf,
  trustFacts,
};
