// What /trust summarizes: sections of each product's docs, found by their
// headings once the docs are written, and the list of services in thaw-app/backend's README.
// The docs stay the full text; the page shows the short version and links to them.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { request } from '../request.mjs';
import { contentDir, githubHeaders, libFile } from './config.mjs';

const backend = { repo: 'thaw-app/backend', ref: 'main' };

// Where each part of the page is in the docs. `term` is the table column a row is named by.
const sources = {
  thaw: {
    permissions: { page: 'permissions', heading: 'What Thaw asks for' },
    grant: { page: 'permissions', heading: 'macOS 27.3 and later' },
    network: { page: 'network', heading: 'What each call is' },
    risks: { page: 'assurance-case', heading: 'Residual risks' },
  },
  floe: {
    permissions: { page: 'interfaces', heading: 'macOS permissions' },
    network: { page: 'interfaces', heading: 'Network', term: 1 },
    risks: { page: 'assurance-case', heading: 'Residual risks' },
  },
};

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

/** The first table in a section, each row named by one column, the others under their headers. */
function tableOf(body, term = 0) {
  const lines = body.split('\n').filter((line) => line.trim().startsWith('|'));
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

/** The services on thaw.run, from the table in thaw-app/backend's README. */
async function servicesOf() {
  const response = await request(
    `https://raw.githubusercontent.com/${backend.repo}/${backend.ref}/README.md`,
    { headers: githubHeaders() },
  );
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const rows = tableOf(await response.text(), 1);
  if (!rows.length) throw new Error('the README has no table of services');
  return rows.map(({ term, details }) => {
    const folder = /\[`?([^`\]]+)`?\]/.exec(details[0]?.value ?? '')?.[1];
    return {
      address: term,
      does: details[1]?.value ?? '',
      code: `https://github.com/${backend.repo}/tree/${backend.ref}/${folder}`,
    };
  });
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
      if (!part) {
        console.warn(
          `trust: “${where.heading}” is not in ${product}’s ${where.page}.md; the last copy stays.`,
        );
      }
      const kept = part ?? before[product]?.[name];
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

export { anchorOf, cellsOf, itemsOf, paragraphsOf, sectionOf, tableOf, trustFacts };
