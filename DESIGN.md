# Design direction

Transcribed from the project owner's instructions while the site was built
(October 2026). The owner is the author; edit this file to change the
direction. The audits made against it are kept locally in `anti-slop/`, which
is not committed.

## What the site is

The home of Thaw, the open source menu bar manager for macOS, with Floe, the
launcher, as a second product. One domain: a home page, and docs for both.

## Identity

- **The cube.** Thaw's icon is an ice cube. It is drawn in
  text characters, in the logo's own colours, beside the name set as wide as the page. It was the
  home page's showpiece, then stood at the foot of every page, until December 2026; it is now at
  the foot of the 404 page alone.
- **Colour.** Thaw is the orange of its icon, Floe the blue of its own. Those
  two, on neutral ground. No other hues. One exception, at the owner's
  request: the bars under the Verified values are the gold and green of the
  badges they stand for.
- **Dark mode is true black**, with barely visible rules. Light mode is the
  alternative, plain white with the same faint rules, and both must work.
- **Type.** Innovator Grotesk on every page, SemiBold for titles (a page's h1 and h2, the docs'
  included; not the small labels of a section, the footer's columns or Punkto's page), Regular
  and Medium for the rest, and for what is read at length in the docs and the release notes. Fragment Mono for commands and code
  only. No uppercase monospace labels. Thaw's home has two sizes of title: a section's,
  which is a scene's, and a smaller one for what sits under a section (Profiles, Verified).
  Only the name is larger, on the cover and in the footer.
- **Corners.** Round, with capsules for what is chosen, as the app has them from 3.1.
  Punkto's pages are still square.

## Signature

Two things carry the identity, and the rest stays quiet around them.

- **Type as picture.** At the page for an address that is no page, the cube drawn in characters in
  the footer and "thaw & floe" drawn the same way, each name in its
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
  ways down the page and the latest release. Nothing else is set in it but Floe's name. Thaw's
  cover says less than Floe's (December 2026, as it had come to hold too much text): its title
  in the text's light weight, one sentence, and at the right the download and the command on
  glass. The release is in the news over the header, and the terms and the numbers in the
  page's foot. On a phone the cover ends where its words do.
- Floe's page is another record in the same collection: broken floes under Antarctic mountains, the
  name in cream behind the ridge, and the page in green. The demo comes right after the features.
  Since 26 December 2026 it is laid out as Thaw's page is, at the owner's request: its cover
  holds what Thaw's does and no more (the terms and the release it had are in its foot and
  where it is installed), its titles are in the same two sizes, and Verified comes before Install.
- Under the cover each feature is a scene of its own (December 2026, in place of a numbered
  list with one menu bar beside it, which showed one feature at a time and only on a click):
  its name, a sentence, and a menu bar that shows the feature once when it comes into view
  and can be used after that. Four are numbered. "Hide what you don't need" is the same bar
  twice, as it was and with Thaw, and the first one is cut off by what it holds. Search has
  its bar beside the words. Zen Mode plays a call in three moments, with the slide being
  shared. The notch has the Thaw Bar under it. Profiles, the layout editor and the bar's look
  share a row under them and are told in less. The other ways of hiding (on hover, an
  always-hidden section, swapping) are left to /features. The bars are liquid glass, with
  no wallpaper or desktop round them: as glass over one flat colour is only that colour,
  behind each is the cover's light out of focus (ice blue, the sky's pink, the name's
  orange), and the bar takes its colour from that and not from the page's blue. The glass itself is
  a little white over what is behind it, made brighter and richer, with a rim lit from the
  upper left that comes back at the lower right. It does not bend what is behind it: only
  Chromium draws that. One line leads to the rest on
  /features, beside the marks of what Thaw works with. The list is still in
  feature-tracks.tsx, commented out of the page.
- After the features comes what can be checked about Thaw, with the marks of the programmes
  that support it under the Verified values, and only then how to install it.
- "Try it" is the whole mock desktop: Thaw rebuilt in the browser so people can use it before
  downloading. It is still fetched only when a visitor comes near it.
- /anatomy (December 2026) is one drawing of a MacBook in white lines, which stays in place and
  comes apart as its text is read. The Mac stays closed, with its keyboard on. What comes apart
  is the bar: its layers stand out of the screen, one in front of the other, in the order the
  windows have on a Mac running macOS 27 (read from the window list, 26 December 2026):
  WindowServer, which shows every window; MenuBarAgent, which draws the bar in its one window and
  has a switch for each app; the bar itself; and Thaw in front, in orange, with its three
  sections and a mark for each item in the one it is in. The bar's items are drawn once, on the
  bar. An earlier drawing took the keyboard off and stood the apps, MenuBarAgent, the file and
  Thaw's tray inside the Mac, each with the items on it again (the owner, 26 December 2026: "if
  the menu bar goes on the screen, why do I have them on the body of the Mac?"). That drawing is
  still in the file, switched off. Each layer has its name where the bar has its menus, and the
  step about macOS lists the three that are out by then, each with what it does; the one pointed
  at is shown in the drawing. Orange is Thaw's alone. The page opens on the whole Mac beside its
  title, and its last step is the drawing to use: put an app in Hidden and every layer changes.
  The home page shows the Mac, after "Try it", with the page's title as the way to it; the
  header names the page where a window is wide enough for nine names, and the footer always
  does.
- The changelog is a timeline after Cossistant's: number and date on the left,
  notes on the right. The roadmap is a board
  after ArkEnv's: up next by area, shipped by release, each with a count. It is a
  page of its own at /roadmap, beside Community and Built with, not a docs page:
  it is about the project, and it is written here.
- The docs have a user side and a developers side, the latter modelled on
  Zen Browser's.

- On both products' pages, "Verified" shows what outside bodies say about how Thaw is
  built (SLSA, OpenSSF, test coverage) in one open row, the value large and a bar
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

- On Floe's page each feature is a scene, as on Thaw's (26 December 2026, in place of six short
  texts in three columns with no pictures of the app): three are numbered and three share a row.
  Where Thaw has a menu bar, Floe has its launcher, which lists what the demo's lists and
  answers to what is typed, and the rows of its settings window, by their own names and with
  switches that move. They are on the same glass, over the light of Floe's cover (its blue, the
  ice's green, the name's cream), and a scene's number is cream. Nothing in a scene is written
  for it. Then everything else by name under what it is for, with no ground of its own.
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
- What the cover sets out goes on through the site (December 2026, proposed by the assistant and
  taken up by the owner). At the very foot of every page is the product's name in the letters of
  its cover. It is whole (the owner, 25 December 2026: melted, the letters were ugly to end on)
  and drawn in characters from those letters, as the name was before in thinner ones, which
  the 404 page still has. The foot ends on the colour the name has on the cover, Thaw's orange
  and Floe's cream, which the page's colour fades into through two colours of that cover (the
  violet and pink of Thaw's sky, the greens of Floe's ice), and the characters are in the
  page's colour. In its season papel picado hangs over it, and at Christmas the snow falls on it. Under the title of every open page is the
  water of its product's cover, from the waterline down: the same photograph, cut, and Floe's
  let through only as far as its cover lets it. The 404 page has neither: frost is its ground.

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
