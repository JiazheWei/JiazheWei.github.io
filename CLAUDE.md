# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Jiazhe Wei's academic personal homepage — a static, single-page site built with Jekyll and served by GitHub Pages at `https://jiazhewei.github.io/` (no CNAME/custom domain). The repository is still a GitHub fork of [RayeRen/acad-homepage.github.io](https://github.com/RayeRen/acad-homepage.github.io), but the Minimal Mistakes theme it came with has been removed: layout, styles and scripts were rewritten in Nov 2026. `README.md` and `docs/` are leftovers from the upstream template and do not describe this site. There is no application code and no test suite.

## Commands

Local preview requires Ruby 3.3+ and Bundler (see `Gemfile`):

```bash
bundle install               # first-time setup / after Gemfile changes
bash run_server.sh           # bundle exec jekyll serve --livereload -> http://localhost:4000
bundle exec jekyll build     # one-off build into _site/, no server
bundle exec jekyll clean     # remove _site/ and .jekyll-cache/
```

There is no lint or test command. Verify changes by running the livereload server and checking the page in a browser, at desktop width and at a phone width (the layout switches at 860px and 1080px).

The site contains **no Sass**. `assets/css/site.css` and `assets/js/site.js` are served as written, so the local Jekyll 4 build and GitHub Pages' own build (there is no `.github/workflows` pipeline) produce the same output. The `jekyll-sass-converter` pin in `Gemfile` is a leftover and no longer matters.

## Design direction

The look follows the Persona 3 Reload official site and the game's menu UI: a saturated blue water-surface hero split by a white diagonal, very large high-contrast serif titles, sharp-edged white cards, pill buttons, and skewed "menu plates" (nav indicator, publication filter, badges, hover selection). Keep to that vocabulary; the owner explicitly does not want pale pastel palettes, soft grey card shadows or rounded SaaS-style cards.

Two further motifs, added at the owner's request (he supplied reference art: silhouettes filled with sky, and blue-sky manga panels with outlined bubbles):

- **Sky inside a shape.** Section titles on white are filled with deep blue plus drifting cloud banks (`images/sky-fill.webp`) instead of a flat colour. Reuse this fill (`.sky-fill`) when a large shape needs colour; do not introduce a second texture.
- **Depth, not stacked flats.** The owner wants the page to read as graphic design *with* dimension: "not just colours and cards overlapping". Depth comes from layers that move at different rates (scroll parallax in the pools and inside the titles), cards that tilt in real perspective with a lifted figure, deep-blue elevation shadows under cards that sit on a pool, and rising bubbles of different sizes. A new element should take part in one of these rather than add another flat offset block — the owner called the earlier "white tile + hard blue offset square" logo treatment ugly.
- **The hero does not follow the pointer.** The owner asked for the pointer-driven parallax there to be removed; do not bring it back (card tilt elsewhere stays).
- **The portrait is a falling figure in a shard of mirror.** `images/portrait.webp` is a crop of an illustration the owner supplied (a figure falling, hand outstretched), cut by CSS to an irregular four-sided shard with a pale glass rim and a second lit shard behind it, placed so its lower right corner dips across the seam into the water. The picture itself gets no overlay or tint. The old chibi avatar (`images/profile.jpg`) is unused but still in the repo.
- Logos sit in **moon-phase medallions** (white disc, lit crescent behind — the game's calendar motif), not in boxes. The same motif appears once more, live: the hero's top-left corner shows today's date, weekday and the real moon phase with the days left to the next full moon (`#heroDate`, filled by `initDate` in `site.js`; hidden on narrow screens and whenever the epigraph is enabled, since they share the corner).
- The page now carries about as many motifs as it can hold (water, shards, plates, sky fill, moon, bubbles). Prefer deepening one of these over adding a new one.

Light/dark rhythm (settled after owner feedback, Nov 2026): anything text-heavy sits on white. Dark is used only as shaped "pools" — Publications, Project and the footer — each a gradient lit from its upper edge with caustics and light shafts, cut on the same diagonal at top and bottom. The owner found full-width flat dark bands with body text on them striking but hard to read, and found hard horizontal seams between flat colours "pasted together". So: do not put long text directly on dark, do not add flat colour bands, and keep light sections seamless (white, tinting to `--shore` only just above a pool).

- Colours, fonts, widths and easing curves are CSS custom properties in section 2 ("Tokens") of `assets/css/site.css`. Retune there first.
- Type: Bodoni Moda (display, dates, venues) and Jost (text and UI), both self-hosted in `assets/fonts/` as Latin-only variable woff2. Chinese falls back to system Songti / PingFang, so no CJK webfont is shipped. Google Fonts is deliberately not used (slow or blocked for visitors in mainland China).
- Red (`--signal`) is the only warm colour and is reserved for the "NEW" stickers, the oral badge and the open-call line.
- Motion: one orchestrated hero intro (pure CSS keyframes; modelled on the falling figure of the P3R site: the white field pulls back, the portrait shard drops in and sinks slightly on impact, rings and bubbles break from that point, loose shards scatter, then the name rises; afterwards the portrait hangs in the water with a very slow float), section titles rising once on first view, the "NEW" stickers stamping on once, ambient water (caustics drifting, a few bubbles rising in the hero and the Project pool, clouds drifting inside on-screen titles), layers answering the scroll, and feedback on things the visitor touches (button sweep/press/ripple, sliding plates, medallion phase swing, a ripple where the water of the hero or a pool is clicked, the copy chip flipping to "Copied", the paper/project "selection" and tilt described under Styling). Do not add per-section fade-ins. Everything is disabled under `prefers-reduced-motion`.

## Content architecture

All page content lives under `_pages/`:

- `_pages/about.md` is the only page (`permalink: /`, also aliased from `/about/`). It holds no prose — it includes fragments from `_pages/includes/*.md` in order: `intro` → `news` → `pub` → `experience` → `honors` → `education` → `talks`.
- Each fragment wraps itself in one or more `<section class="band band--NAME" id="ID">`. The id is the nav anchor. A dark section adds `band--pool` and starts with `{% include pool-fx.html %}` (the decoration layer; pass `bubbles=true` for rising bubbles, as Project does); the footer is a pool too.
- `_data/navigation.yml` links to those section ids (`#about`, `#news`, `#publications`, `#experience`, `#honors`, `#education`, `#talks`). Kramdown `auto_ids` is off, so headings get no ids of their own; rewording a heading cannot break the nav.
- `experience.md` holds three bands: Internships (`#experience`), Project (`#projects`) and Gallery (`#gallery`). The Gallery band hides itself while it contains no `.app-card`.
- `talks.md` also contains the `<footer>` with the "Latest updated" line.

How to add things:

- **News item**: add a line `- *YYYY.MM* text` to the list in `news.md`. Start it with `{: .is-new}` to stick the red "NEW" sticker on its date. Only the first five rows show until "Show more" is pressed (`VISIBLE_ITEMS` in `site.js`).
- **Publication**: copy an `<article class="paper">` block in `pub.md`. `data-core="true"` also lists it under "Key Contributor". The presentation badge is `<span class="badge badge--oral|poster|report">Label</span>` as the article's first child (outside the figure link, because it sticks out past the card). The venue is `<p class="paper__venue"><b>VENUE</b><span>YEAR</span></p>`; add `paper__venue--preprint` for arXiv / technical reports. Released weights go in a `Weights` chip (`fa-cube`) after Code. Press coverage is an optional `<p class="paper__press"><span class="plate">Press</span><a>Outlet</a>…</p>` after the `paper__links` block (PosterCopilot has both); it is deliberately quieter than the chips. Put `data-github-repo="owner/name"` on the Code chip to get a live star count. The figure link carries `data-lightbox` and should point at the image to enlarge.
- **Internship / education entry**: copy a `<li class="timeline__item">` in `experience.md` / `education.md`.
- **Award / talk**: add a `- *YEAR* text` row; the leading `*…*` becomes the date column (`.ledger`).
- **Project card**: copy an `.app-card` in `experience.md`; the video is lazy-loaded from `data-src`, with `poster` as the fallback.

Sections with `markdown="1"` on the `<section>` are written in Markdown; the others (publications, timelines, project cards) are plain HTML, where `*` and `†` are literal.

## Layout / include chain

`_layouts/default.html` is the only layout: `head.html` (SEO via `seo.html`, the `site.css` link with a build-time `?v=` cache-buster) → `head/custom.html` (font preloads, favicons) → `nav.html` (renders `site.data.navigation.main`) → `hero.html` → page content → the lightbox `<dialog>` → `scripts.html` (`site.js`, deferred).

`_includes/hero.html` builds the first screen from `_config.yml`: `author.name` (split on spaces, one line per word), `author.name_zh`, `author.avatar` (the portrait; also preloaded in `head/custom.html` because it animates in early), `description`, `direction`, the social links under `author:`, and optionally `epigraph` (two short lines at top-left). The epigraph is currently commented out in `_config.yml` at the owner's request; uncommenting it adds `.hero--epigraph`, which shifts the portrait and the mobile seam to make room. The water texture is `images/hero-caustics.webp`, a horizontally tiling image laid twice and moved with `transform` only; the pools reuse it.

`_includes/pool-fx.html` is the decoration layer of a pool: two caustic layers at different depths, optional bubbles, the two hairline pairs that ride the cuts, and four shards.

## Styling

`assets/css/site.css` is the whole stylesheet, organised by the numbered table of contents at its top. Things worth knowing before editing:

- A band's side padding is `max(gutter, (100% - --wrap) / 2)`, which is what keeps content to the 1180px measure. There is no inner wrapper element.
- Per-band colours are set through local custom properties (`--bg`, `--fg`, `--fg-soft`, `--title`, `--rule`, `--link`, `--date`, `--accent`, `--focus`). `.band` holds the light values, `.band--pool` the dark ones; a pool's gradient is its `.band--NAME { --bg }`.
- Pool seams: the diagonal cuts are triangles (`.band--pool::before/::after`) painted in the neighbouring light colour (`--from` above, `--to` below) rather than a `clip-path` on the section, so shards and hairlines can cross the seam. `--slant` is `6vw`, which makes every cut the same angle; `--slant-angle` is that angle, used to rotate the hairline boxes (`.pool__edge`). Change the two together. A light band directly above a pool must end in the pool's `--from` colour (currently `--shore`).
- `.pool__fx` deliberately has no `z-index`: its water must sit under the cut triangles (z 1) while its hairlines and shards (z 2) sit over them; band content is z 3.
- Paper and project hover is a menu "selection": a lit skewed plate sweeps in behind the card, an outline follows, the card steps aside, a triangle cursor appears at the title, a sheen crosses the figure and a corner shard grows. The white of a paper lives on `.paper__figure` / `.paper__body`, not on `.paper`, so the plate can sit behind them.
- Cards also tilt towards the pointer: `site.js` sets `--rx/--ry` (degrees) and `--px/--py` (pointer position, for the patch of light) on `.paper` / `.app-card`; the CSS turns them with `perspective()` and `transform-style: preserve-3d`, with the plate at a negative `translateZ` and the paper's figure lifted to a positive one. Two things break this silently: any property that flattens 3D on the card itself (`overflow`, `filter`, `clip-path`, `opacity` below 1), and animating `transform` on it — which is why the filter's entrance animation uses the separate `translate` property.
- Sky-filled titles: the fill is a background clipped to the text. Before `site.js` runs it sits on the `h2`; once the title is wrapped for the rise animation (`.is-split`) it sits on the inner `.rise__in`, because a clipped background does not follow a transformed child. `--fy` (scroll offset of the cloud layer) is set on the `h2` and inherited.
- Hero portrait: `--shard` on `.hero__portrait` is the cut, shared by the picture and the shard behind it. The rim is four hard `drop-shadow`s on `.hero__figure` (a `clip-path` cannot take a border). The intro drop animates `transform`; the idle float uses the separate `translate`/`rotate` properties so the two can overlap. `.hero__impact` holds the one-shot rings (`i`) and bubbles (`b`).
- Logo medallions (`.timeline__logo`): `::after` is the white disc, `::before` the lit disc behind it; `--phase` (degrees) is where the crescent shows and differs per row.
- Paper badges (`.badge`) are ribbons wrapped round the card's left edge: skewed with a transform (upright type included), jutting out by `--jut`, with a fold triangle (`::after`), an icon (`::before`, per modifier) and a hard shadow; they rise in Z when the card is selected. Loudness follows prestige: Oral red, Poster cyan, Tech Report ink. The owner asked for these to be prominent — do not shrink them back into the figure. `.plate` remains the plain slanted label (hero weekday).
- Venue tags (`.paper__venue`) are skewed two-part plates in the manner of the game's level tags: venue name in heavy sans on a solid field, year in fat Bodoni numerals in an outlined cell that fills when the card is selected. Blue for peer-reviewed venues, ink for preprints. The owner found the earlier thin italic serif line too faint; keep this heavy.
- The "NEW" sticker is a pseudo-element on the date, built with `rotate` + `skewX` (not `clip-path`) so its hard ink shadow survives.
- The WeChat ID in the open-call line is a copy-to-clipboard chip (`button.chip--copy` with `data-copy`); keep `data-copy` equal to the visible ID. "email" in the same line is a `mailto:` built from `site.author.email`.
- Serif heaviness is controlled by tokens (`--name-weight/-opsz`, `--display-weight/-opsz`, `--serif-weight/-opsz`, and `--call-weight/-opsz` for the red open-call line, which the owner asked to be much heavier: a fat-face italic at 800). The owner found Bodoni Moda at its default (weight 400, automatic optical size) too thin, so every serif rule sets a heavier weight and pins a low optical size (`font-optical-sizing: none` + `font-variation-settings: "opsz"`; lower opsz = sturdier hairlines). Any new serif rule must do the same or it will look thin next to the rest. If it should get heavier still, raise the weight tokens before reaching for another typeface.
- Font Awesome is reduced to a hand-written subset: the two woff2 files plus one `content` rule per icon in section 1. A new icon needs a new rule there.
- Keep asset references relative (`assets/...`, `images/...`); `_config.yml` sets no `url`/`baseurl`.

## JavaScript

`assets/js/site.js` is plain JS with no dependencies (jQuery and the old theme bundle are gone). One IIFE, one `init*` function per feature, listed in the header comment: nav solid state + scroll-spy + sliding plate, title reveal, pool scroll progress (`--sy`, drives the seam shards and the water layers), sky-title scroll offset (`--fy`), card tilt, the hero date and moon phase (mean synodic month, so the full-moon countdown can be a day out), water ripples, copy chips, press ripple, publication filter, news expand/collapse and sticker stamp-in, lightbox, GitHub stars (Shields JSON, 30-minute localStorage cache), lazy project videos, external links opening in a new tab, hiding the empty gallery.

The page stays complete without JavaScript: the hero intro is CSS-only, titles are only hidden after `site.js` arms them, and `.no-js` shows the full news list.

## Site configuration

`_config.yml` holds the title/description/direction shown in the hero, the `author:` block, the (commented-out) `epigraph`, and SEO verification keys. `repository:` must stay `JiazheWei/JiazheWei.github.io`. The upstream Google Scholar citation-crawler GitHub Action is **not** present (`.github/` only contains `FUNDING.yml`), so nothing is auto-updated.
