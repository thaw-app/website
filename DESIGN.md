# Design direction

Transcribed from the project owner's instructions while the site was built
(October 2026). The owner is the author; edit this file to change the
direction. The audits made against it are kept locally in `anti-slop/`, which
is not committed.

## What the site is

The home of Thaw, the open source menu bar manager for macOS, with Floe, the
launcher, as a second product. One domain: a home page, and docs for both.

## Identity

- **The cube.** Thaw's icon is an ice cube. It was drawn in
  text characters, in the logo's own colours, beside the name set as wide as the page: the
  home page's showpiece, then at the foot of every page until December 2026, then at the foot
  of the 404 page alone. On 28 December 2026 the owner had the characters taken off that page
  too, as out of keeping with the rest of the site. The cube is now the icon itself and the
  mark in one colour at the foot of a page.
- **Colour.** Thaw is the orange of its icon, Floe the blue of its own. Those
  two, on neutral ground. No other hues. One exception, at the owner's
  request: the bars under the Verified values are the gold and green of the
  badges they stand for.
- **Dark mode is true black**, with barely visible rules. Light mode is the
  alternative, plain white with the same faint rules, and both must work.
- **Type.** Innovator Grotesk on every page, SemiBold for titles (a page's h1 and h2, the docs'
  included; not the small labels of a section, the footer's columns or thawsucks.app), Regular
  and Medium for the rest, and for what is read at length in the docs and the release notes. Fragment Mono for commands and code
  only. No uppercase monospace labels. Thaw's home has three weights since the end of
  December 2026, where it had two and size alone told a headline from a sentence: SemiBold
  for headlines and numbers, Medium for what names a thing or is a value ("macOS 15 to 27"),
  Regular for what reads as a sentence (the lines of the credits' two columns, the poster's
  asides). "We won't tell you we're the best." is in Medium, a weight under the other
  statements, as a modest line; Floe's is as it was. Thaw's home has three sizes of title: a statement's, for the three things the page says
  outright (the first scene's name, "We won't tell you we're the best." and its last line),
  which is near the size of the cover's name; a section's, which is a scene's and a line of
  the contents'; and a smaller one for what sits under a section (Verified).
  Only the name is larger, on the cover and in the footer.
- **Corners.** Round, with capsules for what is chosen, as the app has them from 3.1 (the
  home's Simple and All Settings over the demo too, which were square until the owner saw them).
  Punkto's pages are still square.

## Signature

Two things carry the identity, and the rest stays quiet around them.

- **Type as picture.** At the page for an address that is no page, "thaw & floe" in the site's
  own type, in one quiet tone of the page, where a conure comes by: the bird is the one colour
  there. Until 28 December 2026 the words were drawn in characters, each name in its product's
  colour, as was the cube in the footer, and frost in characters lay behind the title. It is the owner's own bird, drawn from photographs,
  and it has things to do: it sidles along a letter, eats pieces out of the
  ampersand, climbs down it, looks at a pointer that comes near, and bobs its
  head at whoever is watching before it goes.
- **The header is a menu bar that Thaw manages.** Its icons (Raycast, Droppy,
  GitHub) sit before Thaw's dot, and clicking the dot hides them and brings
  them back, the way the app does on a Mac.
- **The header leads with the product's own pages and sets the other products apart.** Thaw's is
  Features, Docs, Changelog, Community and Trust from its name, then Floe and Punkto at the far
  end beside the search (December 2026, the owner's request). The roadmap and the anatomy page
  are reached from the home page and the footer.
- **One trust center, an app at a time.** It holds what were three pages that said much the same:
  what each app can reach, what Verified means, and the site's privacy page (December 2026, after
  trust.strix.ai). Each app has its page, chosen as the changelog's is (/trust, /trust/punkto,
  /floe/trust). It opens on its five Verified values, in the head under the title, since they
  are the short answer to who checks it. Then what each check is (folded) with where to check
  yourself, what it asks macOS for, what it sends, the risks, and last the services on thaw.run,
  only on the page of an app that goes through them: Thaw updates from GitHub alone, so its page
  has none. The website has a page among them (/trust/website) for what it collects: the owner
  asked for it apart, not as a part at the end of every app's page. On a wide
  window the way to a page's parts is the docs' own "On this page" list (components/page-toc.tsx),
  which the owner asked for, in the column a part's name would otherwise leave empty; on a narrow
  one it is a row of tabs under the header. A table from the docs is drawn as a table, its
  headers read once over their columns. The first version was one page for the three apps, with
  the checks for both products in one part; the owner found it worse organised. /verified,
  /floe/verified and /privacy lead to where each went, and so do links
  into the old shared page (/trust#floe, which Floe's Privacy page opens).

Display type is pulled tight (the larger, the tighter).
Every page but Thaw's and Floe's front pages, the docs and Punkto's is one column with no
boxes (components/open-page.css): the owner tried panels and found them too much. The ground is a
deep sea blue the owner chose, from an album's page in Apple Music, and deeper by night. Floe's
pages are the bottle green of the owner's own site, with cream where Thaw has orange. Punkto's
pages among the site's (its changelog at /changelog/punkto, its trust page) are the paper and ink
of its own page at /punkto: white by day and dark by night, with the ink (by night the paper) as
the accent and no water under the title. They were burgundy for some days, a hue chosen here; the
owner asked for Punkto's own colours on 27 December 2026. They are the one tone with a light
ground, so the foot goes down only a shade there. The pages about the site itself (Built with, the
website's trust page) are graphite with an ice-white accent, the owner's ask (December 2026) with
the hue chosen here. A section's name is small at the left, what it
holds is beside it, and space parts it from the next. The docs keep
their own layout, on the same two grounds: their headings are tabs in the header, and the
sidebar lists the open tab's pages. They have no rules either (the owner's ask, 28 December 2026,
to be as clean as /features): none under the header, none down the "On this page" list, none over
Next and Previous. A table keeps its rows and a block of code its frame, and orange still marks
the open page and the heading being read.

## Structure

- Thaw's home page (December 2026, in place of Better Auth's two columns) opens as an artist's page in Apple Music does: one picture, an iceberg at sunset,
  that runs out into the page; the page in the site's deep blue, which the water runs into; and the name in letters of its own, standing behind the ice. They are Climate Crisis, a typeface that melts
  along one axis, and they melt as the page is scrolled. The cover fills the screen and nothing
  after it shows: what the app is at the left, how to get it at the right, and a last row with the
  ways down the page and the latest release. Nothing else is set in it but Floe's name. Thaw's
  cover says less than Floe's (December 2026, as it had come to hold too much text): its title
  in the text's light weight, one sentence, and at the right the download and the command on
  glass, with one line under them of what is fetched, as Punkto's page has
  (components/product-facts.tsx): the version, the disk image's size, the macOS it is for, free
  and the licence, read from the changelog and the sync. The terms and the numbers are in the
  page's foot. On a phone the cover ends where its words do.
- Floe's page is another record in the same collection: broken floes under Antarctic mountains, the
  name in cream behind the ridge, and the page in green. The demo comes right after the features.
  Since 26 December 2026 it is laid out as Thaw's page is, at the owner's request: its cover
  holds what Thaw's does and no more (the terms and the release it had are in its foot and
  where it is installed), its titles are in the same two sizes, and Verified comes before Install.
  The same day its cover became a desktop as Thaw's did (components/home/floe-cover.tsx, on
  the scroll driver they share, cover-turn.ts), with two differences: the site's header
  stays where it is, since the menu bar is Thaw's product and not Floe's, and what the
  desktop shows is the launcher, with the scroll typing into it through two steps (one
  search, a quicklink), and for the third the launcher shuts and Floe's settings for
  extensions take its place: a review the owner handed on said the Raycast extensions are
  what the cover leads with and should be a held step, where Thaw's actions had been. Those
  are now the first scene under the desktop, a launcher that has searched for Thaw. A phone
  has the launcher and the extensions as scenes, then the same. Under it are the other features in small pieces, the
  basics as a title and a sentence, and "Also in Floe" closed until it is asked for. Where
  Thaw has its counts Floe has none worth setting large: its block is the community page's
  headline as the statement, the faces of those who make it, what it has none of (no
  analytics, no telemetry, no account, which leads to /trust#floe), the same programmes, and
  its Verified values. The six scenes it had are switched off and not deleted.
- Under the cover each feature is a scene of its own (December 2026, in place of a numbered
  list with one menu bar beside it, which showed one feature at a time and only on a click):
  its name, a sentence, and a menu bar that shows the feature once when it comes into view
  and can be used after that. Three are numbered. "Hide what you don't need" is the same bar
  twice, as it was and with Thaw, and the first one is cut off by what it holds. Search has
  its bar beside the words. Zen Mode plays a call in three moments, with the slide being
  shared. The notch has the Thaw Bar under it, and on a phone a short notch stands for it. A
  choice of three under the bar has the Thaw Bar, or keeps the hidden items in the menu bar
  itself on the left, after the app's name (Layout's option, Thaw 3.1), or puts them in the
  notch instead, in Droppy's panel
  of Thaw's items, drawn after the real one (the owner's capture, December 2026) with the
  demo's items and not his. One hidden item has its app's badge, and Thaw's icon the dot
  that goes with it (Thaw 3.1).
  Two scenes follow the notch since December 2026, for what a visitor is otherwise told only on
  /features: the Thaw Bar as a row, a column or a grid, with names under its icons, and a group
  that moves between sections as one and opens as a folder. Each is drawn by its own file
  (thaw-bar-scene.tsx, groups-scene.tsx) with the demo's items. The notch and these two were
  whole rows for a few days, each a small bar on an empty screen, and now share two rows with
  Profiles, the layout editor and the bar's look: six small scenes, three to a row from 1280
  points and two from 1024, where a bar is a phone's width and has a phone's notch. Over the
  six, with a row of their grid to itself, is the pane as a sidebar (sidebar-scene.tsx, 27
  December 2026): its words in the first column and a screen over the rest, which is a menu
  bar with the demo's own pane under its right end, pinned and as Simple Mode has it. A row's
  Hide or Show moves its app in that bar. Unpinned it closes, and Thaw's icon opens it again,
  by a click as well as the app's right-click, so that a finger can. It comes in from the edge
  once, when it is first seen, its gear goes to the demo, where Thaw's settings are, and it
  lists only apps the site names. The Thaw
  Bar moves as the app's does: its glass grows out of the menu bar in 0.15 seconds and goes
  back in 0.09 (PanelMorph.swift), one layout becomes the next with its items carried to
  their places, the highlight slides from icon to icon under a pointer, and the first time it
  is seen it goes through grid, column and row by itself until the visitor chooses. The
  landing curve is the site's own, as the app's is not in its repository. Those items are apps the
  project has a tie to and whose marks the site already had (Floe, Droppy, DockDoor, GitHub,
  Claude, Ollama, OmniWM): none is Thaw's own stand-in, and no launcher beside Floe. The song
  in a crowded bar is a Live Activity as macOS 27 draws one, a black capsule with artwork, the
  title and the sound's level, measured from a capture of the real one: the title in the
  bar's own size at medium weight, the level as six thin bars of one height at the far end,
  and no ring. The artwork is a drawn stand-in and no record's cover. A phone shows the
  compact form: a larger cover and the level as a wave, short at its ends. The song is in the
  Zen Mode scene only: the cover's Mac has the interview and the nap before its call.
  Under a desktop's width the two bars of the first have no room for an app's menus and every
  item, so the menus go and what is hidden opens in the Thaw Bar. The light round the search
  field turns while the field is in use and rests otherwise. Profiles, the layout editor and the bar's look
  share a row under them and are told in less. The other ways of hiding (on hover, an
  always-hidden section, swapping) are left to /features. The bars are liquid glass, with
  no wallpaper or desktop round them, over the page's blue alone: they had the cover's light out
  of focus behind them, and the owner did not like the glow (December 2026). The glass itself is
  a little white over what is behind it, made brighter and richer, with a rim lit from the
  upper left that comes back at the lower right. It does not bend what is behind it: only
  Chromium draws that. One line leads to the rest on
  /features, beside the marks of what Thaw works with. The list is still in
  feature-tracks.tsx, commented out of the page.
- Since 26 December 2026 Thaw's home shows the app and leaves the telling to the pages inside
  (the owner's decision, after a trial at /v3 and /v3/bar: the home had small pieces in a great
  deal of blue, and then figures and links where the app should be). The cover is a Mac's
  desktop from the start. The Mac's menu bar is where the site's header would be, crowded, at
  the size a Mac draws it (at up to 2.4 times that it was taller than the real one over the
  browser, the owner's remark the same day),
  and the header comes in within the first 90px of scroll, when it is reached with Tab, or
  when a pointer rests at the top edge. The cover is held while the page scrolls
  (components/home/desktop-cover.tsx, cover.css): the photograph draws in to a screen with
  round corners, the name fades, the bar tidies itself as "Hide what you don't need" comes
  in, and Search and Zen Mode follow in the same desktop. The search is typed by the clock
  once its step is reached, and stays as the page goes on: typed by the scroll, it was taken
  back while it was still being read. A pointer at the top edge brings the header out, one
  already resting there when the page loads included (lib/pointer-before.ts keeps where it
  was before the page's script ran), and one that leaves the window over that edge. It
  is about two and a half screens, the scroll is the browser's own, and only transform,
  opacity and clip-path move. Under 1024px, without scripting or for less motion nothing is
  held: the three are scenes one under another, or the desktop is there already turned.
  Under the desktop are the rest of the app in small pieces that work (the notch, then
  Profiles, the layout editor and the bar's look in a row), the line to /features with what
  Thaw works with, and the one line that says some features need Thaw 3. Then the whole
  desktop to try, on the cover's photograph, open on Layout, with the choice Thaw's own
  settings give over it (Simple or All Settings, which the window's switch and button change
  too) and one line under it that sends whoever finds it too much to Punkto, which is built on
  the same engine (packages/PunktoEngine in Thaw's repository). Then a poster (components/home/manifesto.tsx, end of December 2026): Thaw's orange from
  edge to edge, black type, no box and nothing drawn but a menu bar at its top, as a screen
  has one. It asks why anyone would rent a menu bar, and says what Thaw costs (the number of
  features, counted from /features' own list, and $0), that there is no account, licence key
  or device ID, and that other menu bar managers are built on this work (it names none: one
  of them says so in its own README). The bar holds three labels a rented one would show,
  in 17 points at a desktop's width, larger than a real bar's 13, because they are the joke.
  They travel all the way to Thaw's dot, 60ms apart, the first time the headline is seen (not
  the bar, which is seen before it) and stay away; the dot brings them back to be put away
  again. The cost and the three absences are one group; the joke between them and the
  last sentence are asides, in Regular and upright (the face has no italic on the site, and a
  browser's slope of it was tried and taken out). Once the labels are gone the dot says what it is for, in their place.
  A screen reader is never read the labels, which are not Thaw's. The site's header is solid
  while it is over the section: orange through its navy glass is brown. Nothing else moves, the headline least of all, and with
  reduced motion the bar is clean from the start. Then what the project says of
  itself, as a statement, and
  under it the project's credits in four groups, 24 points between
  a group's parts and 64 between groups (December 2026). The people: five counts on the five
  columns Verified has (stars, downloads, contributors, translators, languages), then
  every contributor's face, on the rows they take from edge to edge and with nobody left to
  a number (the owner's, December 2026: it was one row that ended in "+52"), which lead to
  /community and name a person under the pointer (translators are a count only: Crowdin gives no pictures of them). What Thaw
  is, in two named columns of plain type (components/home/facts.tsx): Worked out in public
  and Runs on your Mac. What it costs and has none of is the poster's, and is not said twice.
  They hold what can only be true of Thaw (the public thread where macOS 27 was worked out, proof of how
  releases are built, the Gold badge and how few hold it, the measured processor figure,
  VoiceOver), each line leading to where the site shows it. What other menu bar managers say
  too, no Screen Recording and no moving the pointer, is left to Install and the questions. Who backs it: the programmes that took the project
  on as their own logos under "Backed by" (only those it had to apply to; the rest are on
  /built-with), with being featured on Product Hunt at the row's far end beside Built with,
  because a notice is no backing. Who verifies it: the Verified values, read at once and no
  longer resolved out of characters, their bars filling the first time they are scrolled to,
  with the ways further in on the heading's line. Then how to install it and the last line:
  the three apps side by side were taken off Thaw's home at the end of December 2026 (the
  header already names Floe and Punkto), and off Floe's a day later. The contents of the site that the home had for a few days
  (components/home/contents.tsx), the anatomy and the first questions are switched off and
  not deleted.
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
  The home page shows the Mac, after "Try it", with the page's title as the way to it, and the
  footer names the page. The header no longer does (December 2026).
- The changelog is a timeline after Cossistant's: number and date on the left,
  notes on the right. A release written out starts its first section level with its number, with
  no rule over it, on all three changelogs: Punkto's, which writes every release out, had a rule
  over each until 27 December 2026, and space parts its releases now as it parts sections. The
  roadmap is a board
  after ArkEnv's: up next by area, shipped by release, each with a count. It is a
  page of its own at /roadmap, beside Community and Built with, not a docs page:
  it is about the project, and it is written here.
- The docs have a user side and a developers side, the latter modelled on
  Zen Browser's.
- /docs is the front page of both products' docs, after GitHub Docs' own (December 2026, the
  owner's request): the headline, a search field as wide as the page, and one product's docs at a
  time, the headings of its sidebar in columns with plain links under them. It had that page's
  rules too, down both sides and between the groups, until the owner had them taken off on
  30 December 2026; space parts the groups now. It is drawn from the page tree
  (lib/docs-groups.ts), so a page added to the docs is on it. Its headline, lit search, row of
  names and counts are /features' own, so the two read as one family, and as there the row of
  names puts one product's docs in the place of another's without moving the page. The header's Docs leads
  here on both products, and so does the footer's "All docs".

- On both products' pages, the Verified values show what outside bodies say about how Thaw is
  built (SLSA, OpenSSF, test coverage) in one open row, the value large and a bar
  for how far up its scale it sits. Every value is read from its source when
  the site is built, and the page says when. Their title on the homes is the owner's line,
  "Privacy only works if the security around it does.", where the word Verified stood; the
  trust pages keep Verified as the name of that part.
- Through November 4, 2026, papel picado stands in for the cube and the floe, with a string
  over each product's page and another at the head of the footer. `lib/season.ts` decides in
  the browser, so it comes down without a build, and the pages then look as they did.
- November 17 to 26, 2026, the run-up to GTA VI on the 19th and its first week, is a sunset. Dark
  mode goes from black to the deep violet-black of the game's own site and light mode to blush
  paper, both with a pink accent (reef blue on Floe's pages). The conure
  wears shades. Until 28 December 2026 the cube and the floe in characters and the type on the
  404 page took its colours too. It borrows the game's colours and nothing of Rockstar's own: no logo, lettering,
  art or characters. The same file decides it, and `?season=vice` shows it on any day.
- December 12, 2026 to January 6, 2027, Guadalupe to Reyes, is Christmas. Light mode goes to warm
  snow-white paper with pine ink and dark mode to a pine night, Thaw's accent holly red and
  Floe's pine, with gold at night for a release's number. Snow falls round the name at the foot of a page, in
  characters, and melts where the pointer goes, and the conure wears a Santa hat. Until 28
  December 2026 the cube in characters was a red bauble and the floe a pine, and the type on
  the 404 page took red, green and gold. The same file decides it, and
  `?season=christmas` shows it on any day.
- December 31, 2026 and January 1, 2027 are New Year, inside Christmas and in its colours: at the
  foot of a page fireworks in the snow's characters go up where the snow fell, one more wherever
  the name is pressed. They open and fade and never flash. The owner turned down icons for it on
  the site. Punkto has no fireworks. `?season=newyear` shows it on any day.

- On Floe's page each feature is a scene, as on Thaw's (26 December 2026, in place of six short
  texts in three columns with no pictures of the app): three are numbered and three share a row.
  Where Thaw has a menu bar, Floe has its launcher, which lists what the demo's lists and
  answers to what is typed, and the rows of its settings window, by their own names and with
  switches that move. They are on the same glass, over the page's green alone (the light of the cover
  that was behind them went with Thaw's, December 2026), and a scene's number is cream. Nothing in a scene is written
  for it. Then everything else by name under what it is for, with no ground of its own. The room
  between the scenes and what follows them is Thaw's: Floe's page loaded cover.css before home.css,
  so it kept the wider room of any section, and under 1024px a gap on top of the one written for it
  (27 December 2026, app/(floe)/floe/page.tsx loads them in Thaw's order).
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
  taken up by the owner). At the very foot of every page is the product's name. Until 28 December 2026 it was
  in the letters of its cover, drawn in characters, on the orange or the cream the name has
  there; the 404 page kept the name in characters a few hours longer. That day the owner said he did not
  like that foot and liked Punkto's a lot, then asked for Punkto's face in it, then for
  retool.com's foot: so Thaw's and Floe's now ends as Punkto's does, a shade under the page's
  own colour with the dots drifting behind, and on it the product's mark in one colour
  (thaw-mark.tsx, floe-mark.tsx) and its name beside it in lower case and in Figtree SemiBold, as Punkto's is (Figtree Regular with
  a capital at first, until the owner asked for this), in a quiet tone halfway between the page's text and
  that ground. It ran from one edge of the window to the other for a few hours; the owner then
  asked for it smaller and in the middle, at the size of retool.com's, so on a wide window
  Thaw's is about three fifths of the width and Floe's the same height, and on a phone it
  still fills the width. Punkto's was then cut to the same size and room, so the three feet are
  one: the letters come in one after another, and the dots behind move four times as fast as
  at first, when their drift was too slow to be seen.
  The name stands 3.5 to 7rem under the small print: the owner found the 8 to 18rem it had at
  first too much.
  In its season papel picado hangs over it, and at Christmas the snow falls on it. Under the title of every open page is the
  water of its product's cover, from the waterline down: the same photograph, cut, and Floe's
  let through only as far as its cover lets it. The 404 page has neither.

- Punkto's page (/punkto) is a design of its own, in one colour, since 27 December 2026. Until
  then it stood outside the frame, one column after rene.mx and fx.sh; the owner asked for a
  home, liked it monochrome, turned down the cover's letters (Climate Crisis) for it, and named
  zen-browser.app, tryalcove.com and trycanape.com as what it should be near, though not a copy
  of them: a first version with their marker under a word, a button with the version on a chip,
  a round screen in the middle and the name running off the foot was one. What it takes from
  them is flat paper with no photograph behind the words, large type and few parts. The rest is
  its own and the site's: its icon and what it is at the left, the download
  and the build's facts in the mono they always had; the app on a Mac's screen with its edges, as wide as the page's text. It
  was a strip from one side of the window to the other for a day; the owner then asked for
  something nearer tryalcove.com's screen, made of Thaw's desktop, with the wallpaper kept
  inside. So it has that desktop's corners, its evening photograph (assets/wallpaper-dark.jpg)
  read in greys in both themes, and its Dock (DockShelf in components/desktop/dock.tsx) as
  scenery, with Thaw, Floe and Droppy on it, Droppy with the badge that the dot on Punkto's
  item stands for; the menu bar is the system's own clear one with white items. Its black is
  #0a0f0e, a tone the owner gave from a screenshot of a dark window, in place of #0a0a09 and
  #08090a, and the dark surfaces over it (#111615, #1c201f) are in its family. The demo starts there as the app's sidebar, pinned, in dark glass
  (PunktoMenuBar's desk, .punkto-desk in app/global.css): the owner asked that it look like
  Thaw's sidebar on its front page, since the two apps share that code, and on the site the two
  already share the panel's classes. thawsucks.app keeps the demo as the app first opens it,
  shut and under its item, on its drawn bar. In both, an app is dragged between Visible and
  Hidden and within each, landing before the row it is dropped on (the app's own marks: a line
  in the accent over the row, a border round the list), and the bar follows, with the hidden
  apps to the left of Punkto's item and no room left where one was; macOS's own items are
  greyed and stay, as PunktoModel.lockReason has it. A row's Hide and Show are the site's, for
  a finger and the keyboard: the app moves rows by drag, its menu and the selection's bar.
  What to do is said under the screen; then what it does (seven lines, each a bold sentence and a grey one), the owner's
  sentence on what it is for as the second large line, and how to get it, each named small at
  the left with what it holds beside it, as the open pages are. Its corners are nearly square.
  Its display face is Figtree at 600, loaded for this page alone (punkto/layout.tsx): the owner
  wanted something near Circular, which the site has no files for, and chose Figtree SemiBold.
  Its foot is the site's (components/site-footer.tsx, product punkto), as Thaw's and Floe's:
  for a day it was a copy of a footer the owner pasted, and he asked for the site's back with
  only that footer's letters kept. So it has Punkto's pages in the columns, no numbers and no
  star (Punkto has no repository of its own), no papel picado and no snow, and at the end its
  name in lowercase, solid, in Figtree, nearly as wide as the window (the owner asked for larger letters than the column gave), in the page's paper on a
  shade under its black. Behind the name is a field of halftone dots that drifts like smoke
  (components/halftone-field.tsx, WebGL), after bymonolog.com's foot, which the owner pointed
  at: faint and slow here, so the name is read over it, drawn only while on screen, still for
  a reader who asked for less motion, and absent where there is no WebGL. Punkto's text comes in as it is reached, once
  (components/reveal.tsx, which stands in SiteFrame): the title and the owner's words by the lines the browser broke
  them into, the name in the foot letter by letter from under the end of the page, the rest
  lifted whole. kugiri (a dependency, which the owner pointed at) does the cutting and is undone
  when a reveal ends; an element opts in with data-reveal, and a reader who asked for less
  motion gets the page as written. The owner then asked for the same on the rest of the site, and there it is
  kept to the titles: the section titles of Thaw's and Floe's front pages (Try it, the
  manifesto, the statements, Install) and the titles of /features and /floe/features come in by
  their lines. The covers keep their own motion, and docs, the changelogs and trust are pages to
  read and have none. A review the owner handed on then had Punkto's page refined, and no more than
  refined, since Punkto is the quiet one: its icon by night has a hairline of light round its
  tile (.punkto-tile), a short desktop sees the top of the demo without scrolling, the list
  of what it does is in three groups, the line it holds to ("It's meant to ship complete") is set
  larger in The point, the screen gives its height back on a phone when the panel is shut and
  keeps the Dock clear of the panel at 320px, a finger reads "Open its panel", and Escape is the
  demo's only while the keyboard is in it. Since 27 December 2026 Punkto's three pages (its front page,
  /changelog/punkto and /trust/punkto) are dark whatever the reader's theme is: the owner
  asked for one theme while he thinks what the light one should be. The theme is forced by
  address (components/providers.tsx), the header's choice of theme is not shown on them, and
  their light colours stay in the stylesheets, unused, for when he decides. thawsucks.app
  still follows the reader's theme. The same day the changelog and the trust page moved under Punkto's own header and
  foot (components/punkto-frame.tsx, app/(punkto)/changelog and trust) at the addresses they
  had; lib/header-pages.ts names the three pages once. It is under the
  site's header, with Changelog and Trust from its name and Thaw and Floe at the far end, and
  has no papel picado.
  The menu bar's panel follows the app as of Punkto 0.2.0 (27 December 2026), rebuilt from its
  Swift at that tag: Droppy, hidden, has a badge on its Dock icon, so Punkto's icon carries a dot
  and the panel and the Punkto Bar show the badge; Menu Bar Icon has the Chevron, left while apps
  are hidden and right while all are on the bar; Settings has the switch for the Protection
  Override indicator and Panel, which turns the panel into a sidebar: Visible and Hidden as glass
  cards that fold, over a bar with the list switch, Settings, More and the pin; and the note over
  the lists and the line in Privacy lead to /trust/punkto, as the app's lead to the website. The
  demo's Mac is taken to be on macOS 27.3, where the indicator exists and Full can still be chosen.
  Its colours are its icon's, off-white or near black in the icon's ink,
  with no accent and no season, and the browser's bars and the shared picture take them too.
  The header links to it after the other product. Since Punkto shipped it is in the sitemap,
  with its changelog, and search engines may list it.
- The line of news that stood over Thaw's and Floe's pages is gone (27 December 2026, at the
  owner's word): a release is told by the line under the download button. Floe's page has its
  own name in the tab, as Thaw's has.

## The mock desktop

- It should look like macOS and like the real Thaw, one to one: rebuilt from
  captures and measurements of the running app, not drawn from memory.
- It is a recreation, not a set of pictures. Controls work, or say plainly
  that they are not part of the demo.
- It is drawn in the visitor's theme, as a Mac's desktop is in the system's, on pages that
  are dark whatever the theme. An app's Theme holds its settings window to light, dark or
  black, and System gives it back to the desktop (components/desktop/scheme.ts, and the dark
  variant in app/global.css). Text size grows an app's windows whole, as far as the desktop
  is wide, and makes them shorter where it is not as tall: the apps keep the window's size
  and set its rows again, which a window drawn from one measured size cannot do.
- The notch opens the way Droppy's does, as a nod to a partner.
- A right-click on Thaw's icon opens what General's Right-click says, as in the app: the icon
  pane under the icon (the app's default), the pane as a sidebar, or the menu. A right-click on
  the bar itself still opens the menu. The pane (components/desktop/icon-pane.tsx) is written
  from the app's Swift at 3.1.0-beta.2, to its sizes and with its wording: the bar's apps by
  section and the app's commands on one sheet of glass, or as a sidebar a column of cards that
  fold, with a search, over a bar with the list switch, Settings, More and the pin. A row's Hide
  or Show moves the app in the demo's bar, as Layout does. It is the panel Punkto is built from,
  so it is drawn by the same glass (app/global.css), and scaled with the desktop as the windows
  are. Dragging and selecting apps, a move's undo and Profiles are left out.
- Thaw's settings window is captured from the running app, last from 3.1.0-beta.2 (December
  2026). It shows the release's version and nothing of the Mac it was captured on. Triggers,
  Scripts and Widgets are optional modules with no page here. Floe's launcher and
  settings window are written from Floe's source, last from 0.8.0 (December 2026), to its
  measurements and with its own wording, and what Floe's Appearance page sets is what its launcher on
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
