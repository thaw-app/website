# Design direction

Transcribed from the project owner's instructions while the site was built
(October 2026). The owner is the author; edit this file to change the
direction. The audits made against it are kept locally in `anti-slop/`, which
is not committed.

## What the site is

The home of Thaw, the open source menu bar manager for macOS, with Floe, the
launcher, as a second product. One domain: a home page, and docs for both.

## Identity

- **The cube.** Thaw's icon is an ice cube. At the foot of every page it is drawn in
  text characters, in the logo's own colours, beside the name set as wide as the page. It was the
  home page's showpiece until December 2026.
- **Colour.** Thaw is the orange of its icon, Floe the blue of its own. Those
  two, on neutral ground. No other hues. One exception, at the owner's
  request: the bars under the Verified values are the gold and green of the
  badges they stand for.
- **Dark mode is true black**, with barely visible rules. Light mode is the
  alternative, plain white with the same faint rules, and both must work.
- **Type.** Innovator Grotesk on every page, Regular for page titles and Medium for the headings
  under them, and for what is read at length in the docs and the release notes. Fragment Mono for commands and code
  only. No uppercase monospace labels.
- **Corners.** Round, with capsules for what is chosen, as the app has them from 3.1.
  Punkto's pages are still square.

## Signature

Two things carry the identity, and the rest stays quiet around them.

- **Type as picture.** The cube drawn in characters in the footer, and at
  the page for an address that is no page "thaw & floe" drawn the same way, each name in its
  product's colour, where a conure comes by. It is the owner's own bird, drawn from photographs,
  and it has things to do: it sidles along a letter, eats pieces out of the
  ampersand, climbs down it, looks at a pointer that comes near, and bobs its
  head at whoever is watching before it goes.
- **The header is a menu bar that Thaw manages.** Its icons (Raycast, Droppy,
  GitHub) sit before Thaw's dot, and clicking the dot hides them and brings
  them back, the way the app does on a Mac.

Display type is pulled tight (the larger, the tighter).
Every page but Thaw's and Floe's front pages, the docs and Punkto's is one column with no
boxes (components/open-page.css): the owner tried panels and found them too much. The ground is a
deep sea blue the owner chose, from an album's page in Apple Music, and deeper by night. Floe's
pages are the bottle green of the owner's own site, with cream where Thaw has orange. A section's name is small at the left, what it
holds is beside it, and space parts it from the next. The docs keep
their own layout, on the same two grounds: their headings are tabs in the header, and the
sidebar lists the open tab's pages.

## Structure

- Thaw's home page (December 2026, in place of Better Auth's two columns) opens as an artist's page in Apple Music does: one picture, an iceberg at sunset,
  that runs out into the page; the page in the site's deep blue, which the water runs into; and the name in letters of its own, standing behind the ice. They are Climate Crisis, a typeface that melts
  along one axis, and they melt as the page is scrolled. The cover fills the screen and nothing
  after it shows: what the app is at the left, how to get it at the right, and a last row with the
  ways down the page and the latest release. Nothing else is set in it but Floe's name.
- Floe's page is another record in the same collection: broken floes under Antarctic mountains, the
  name in cream behind the ridge, and the page in green. The demo comes right after the features.
- Under the cover, five
  features are working pieces of the app: hiding items, the Thaw Bar beside a notch, search, the
  Layout editor and the bar's look. The hidden items come and go under frost, and the app's
  Sunset beam runs round the bar while they show. Five more are told in
  words, and the rest is said by name.
- "Try it" is the whole mock desktop: Thaw rebuilt in the browser so people can use it before
  downloading. It is still fetched only when a visitor comes near it.
- The changelog is a timeline after Cossistant's: number and date on the left,
  notes on the right. The roadmap is a board
  after ArkEnv's: up next by area, shipped by release, each with a count. It is a
  page of its own at /roadmap, beside Community and Built with, not a docs page:
  it is about the project, and it is written here.
- The docs have a user side and a developers side, the latter modelled on
  Zen Browser's.

- On both products' pages, "Verified" shows what outside bodies say about how Thaw is
  built (SLSA, OpenSSF, test coverage) as cells with the value large and a bar
  for how far up its scale it sits. Every value is read from its source when
  the site is built, and the page says when.
- Through November 4, 2026, papel picado stands in for the cube and the floe, with a string
  over each product's page and another at the head of the footer. `lib/season.ts` decides in
  the browser, so it comes down without a build, and the pages then look as they did.
- November 17 to 26, 2026, the run-up to GTA VI on the 19th and its first week, is a sunset. Dark
  mode goes from black to the deep violet-black of the game's own site and light mode to blush
  paper, both with a pink accent (reef blue on Floe's pages). The cube turns pink and violet, the
  floe the sea's teal, the type on the 404 page takes the same colours, and the conure
  wears shades. It borrows the game's colours and nothing of Rockstar's own: no logo, lettering,
  art or characters. The same file decides it, and `?season=vice` shows it on any day.
- December 12, 2026 to January 6, 2027, Guadalupe to Reyes, is Christmas. Light mode goes to warm
  snow-white paper with pine ink and dark mode to a pine night, Thaw's accent holly red and
  Floe's pine, with gold at night for a release's number. The cube is a red bauble, gold where its
  lines catch the light at night, and the floe a pine. Snow falls round each icon in the cube's
  own characters and melts where the pointer goes, the type on the 404 page takes red,
  green and gold, and the conure wears a Santa hat. The same file decides it, and
  `?season=christmas` shows it on any day.
- In light mode the cube is drawn solid, in the logo's oranges: faint
  characters on a light page read as white.

- On Floe's page features are six short texts in three columns, then everything else
  by name under what it is for. No pictures of the app there; the demo is where it is shown.
- /features is everything Thaw does on plain cards, after Notion's page of the same kind, at the
  owner's request: by what it is for, with a search. Its cards are round and unruled, and the
  beam round the search is its one ornament. What only the beta has is marked.
- The site's search is drawn as Floe's launcher, round corners included: the
  one place outside the demo that is not square, because it is Floe's panel.
- The community page shows where the project's stars, issues and pull requests
  come from on a dotted map of the world, as shares and not counts. People are
  listed without numbers beside them: one commit can be a whole feature.

- "Built with" is a page of its own: the languages, frameworks and runtimes each once
  with who uses them, the services the project runs on, the licences, the thanks, and
  every package. Tools that only check the code stay in the package lists.
- The footer is a map of the site in three columns, after Vercel's, at the owner's
  request. Every link in it is real. The moving type, the conure and the shooting gallery it opens
  were there until December 2026, when the owner moved them to the 404 page.

- Punkto's page (/punkto) stands outside the frame, at the owner's request: one column after
  rene.mx and fx.sh, with a line of a header, a few plain paragraphs, a menu bar whose dot hides
  and shows the apps beside it as the app's does, a list of what it does, and what it is for.
  Its colours are its icon's, off-white or near black in the icon's ink,
  with no accent and no season, and the browser's bars and the shared picture take them too.
  The header links to it after the other product. Since Punkto shipped it is in the sitemap,
  with its changelog, and search engines may list it.
- A line of news over Thaw's and Floe's pages (components/site-news.tsx) says Punkto is out
  and links to its page. It scrolls away, a visitor can close it for good, and it stays off the
  docs. The next piece of news takes a new id in lib/season.ts.

## The mock desktop

- It should look like macOS and like the real Thaw, one to one: rebuilt from
  captures and measurements of the running app, not drawn from memory.
- It is a recreation, not a set of pictures. Controls work, or say plainly
  that they are not part of the demo.
- The notch opens the way Droppy's does, as a nod to a partner.
- Thaw's settings window is captured from the running app. Floe's launcher and
  settings window are written from Floe's source, to its measurements and with
  its own wording, and what Floe's Appearance page sets is what its launcher on
  the desktop wears.

## Voice

Plain. Say what the thing does. No slogans, no invented numbers, no
testimonials. Nothing that reads as generated.

## Partners and programmes

Raycast and Droppy are shown by their own menu bar glyphs. The Vercel OSS
Program and the Claude Open Source Program are credited beside the headline.

## Dials

ENERGY 2 / RHYTHM 2 / MOTION 2. Proposed by the assistant from the above; the
owner has not confirmed them.
