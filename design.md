# Design: 供应链运营管理端

The locked system. Every page reads this first and they share it. Change it on purpose; the file is the rule.

## System
- Genre: **editorial** · shape: **app screen**
- Theme: **Claude warm canvas** — the reference is `claude/DESIGN.md`, the implementation is `src/tokens.css`
- Axes: light / serif-display / warm · posture: considered · contrast: pass
- Revision: **v2.2 — editorial rebuild.** Paper, light, shell, workbench and login are rebuilt on three colour bands, one serif display, one coral key. No texture, no gradient, no cast shadow.

## Material
Three bands, stacked. Depth comes from the band you are standing on, never from a shadow.

- **Canvas** `#faf9f5` — the page. Warm cream, never pure white, never a cool grey. `body` is a flat fill; there is no texture layer and no page gradient.
- **Card** `#efe9de` — the same paper one step deeper. Work surfaces (`.el-card`, tables, dialogs) sit here: 12px radius, no border, no shadow. A card is a colour block, not a floating object.
- **Dark** `#181715` — product chrome and statements: the side rail, the login ledger window, the workbench band. Inside it, elevation is `#252320` only.
- **Hairline** `#e6dfd8` draws every division: under the header, between table rows, around a field, around a card that has no fill of its own. Nothing is dashed.
- **One coral** `#cc785c`, `#b45b40` as the key fill (white on it clears 4.5:1), `#a9583e` as press and as the focus ring. Coral appears on the page's primary action and one callout. Never as a field fill, never behind body text, never twice on one screen.

## Tokens
`src/tokens.css` is the source of truth.

```css
:root {
  --color-canvas: #faf9f5;        --color-surface-soft: #f5f0e8;
  --color-surface-card: #efe9de;  --color-surface-strong: #e8e0d2;
  --color-ink: #141413;           --color-body: #3d3d3a;   --color-body-strong: #252523;
  --color-muted: #6c6a64;         --color-muted-soft: #8e8b82;
  --color-hairline: #e6dfd8;      --color-hairline-soft: #ebe6df;
  --color-field-edge: #7d7566;    /* 3.7:1 on the card band, 4.3:1 on canvas */
  --color-coral: #cc785c;         --color-coral-active: #a9583e;  --color-coral-key: #b45b40;
  --color-dark: #181715;          --color-dark-elevated: #252320;
  --color-focus: var(--color-coral-active);   /* the ring clears 3:1 on both cream bands */
  --radius-xs: 4px; --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px; --radius-pill: 9999px;
  --font-display: "Source Serif 4", "Noto Serif SC", "Songti SC", serif;
  --font-body: "Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --font-outlier: "JetBrains Mono", ui-monospace, monospace;
  --display-weight: 400; --tracking-display: -0.02em;
}
```

`html.dark` keeps the geometry and inverts the bands: canvas `#181715`, card `#252320`, ink `#faf9f5`, hairline `#35322c`, and coral lifts to `#d98a6d` so it still reads on the dark ground.

Radius is a pyramid, not a preference: 8px for a control (button, field, icon tile), 12px for a card or panel, 16px for the login sheet and the dark window, pill for a status.

## Type
- **Display** — `--font-display`, weight 400, `letter-spacing: -0.02em`. Page titles 40–48px; the login headline is the only full clamp, `clamp(2.25rem, 3.6vw, 3.4rem)`. A serif heading is never bolded, never letter-spaced.
- **Body** — Inter 400/500. h3/h4, labels, nav, table heads and buttons are all the body face; the display face is reserved for h1/h2 and the band statement.
- **Figures** — JetBrains Mono for ids, dates, counts, prices, versions and the clock. Mono is a specimen voice, not a second body face: it never carries prose.
- **Caption voice** — sentence case, 12–13px, weight 500, muted, `letter-spacing: 0`. Capitals survive in two places only: the header strap beside the spike mark and figure strings. A tracked-uppercase micro-label is not in this system.
- No eyebrow above a page title. The heading says the thing; the lead paragraph or the ruled meta line carries the rest.

## Shell
- **Dark rail** (`.app-board`, 252px): `--color-dark`, a cream tile holding the eight-point spike mark, the wordmark over a caption strap, then nav rows. The active row is `--color-dark-elevated` plus a 2px coral bar on its left edge, drawn as `transform: scaleY()` so the reveal animates without touching layout. Collapsed: 76px, icons only.
- **Header**: 68px, `--color-canvas` at 92% under `blur(8px)`, one hairline below. Breadcrumb left; mono clock, then the user block right.
- **Canvas**: `margin-left: var(--board-w)`, padding 32px (24px under 900px). One sheet per screen.
- **Mobile** (<900px): the rail becomes a 280px drawer with `--shadow-pop` and a scrim; sheet padding drops to 16px and tables become cards.

## Controls
- **Button** — cream fill, hairline edge, 8px radius, 40px tall (48px large), Inter 500 14px. Hover steps to `--color-surface-soft`. The primary is the coral key, and there is exactly one per screen. Danger is a red *word*, not a red block.
- **Link button** (`.is-link`) — `--color-body-strong`, coral-active and underlined on hover. Table row actions live here.
- **Field** — canvas fill, 1px `--color-field-edge` as an inset ring, 8px radius. Focus keeps the ring and adds a 3px coral wash at 16%. Every field is a visible box: a bare underline, or an edge-less input, is out of the system.
- **Tag** — pill, 24px, 12px text, tinted: success on a 14% green wash, warning on a 22% amber wash with `--color-warning-ink`, danger in the error red, everything else on `--color-surface-soft`.
- **Table** — no outer border, 1px hairline rows, header at 12px/500/0.02em in `--color-muted` over a `--color-body-strong` rule, cell padding 8px. `.el-table .cell` padding is zeroed so a cell never double-pads.
- **Filter bar** — a canvas sheet inside the card with a hairline around it, not a press-in groove.

## Motion
Two keys only: `rise` (12px up, 300ms) and `fade-in`. Stagger is `calc(60ms + var(--i) * 35ms)` on the workbench grid. Nothing animates `height`, `width` or `top`; anything that changes size uses `transform`. `prefers-reduced-motion` removes both.

## Pages
- **Login (`/login`)** — left: serif headline plus a dark `ledger` window showing real product chrome (title, date, sparkline, today's pill, three SKU rows, a mono fact line). Right: the cream sign-in sheet — caption, h1, two fields, one coral key, ruled foot. 1080px stacks to one column; 640px drops the price column.
- **Workbench (`/`)** — serif greeting, one lead line, a ruled meta line (date · weekday · role), then the 4-up module grid: icon tile, `01`–`07` counter, title, note, mono slug, arrow. The eighth cell is the unclaimed slot — ruled, not dashed. Below it one dark band carries the statement, the account/role facts and the on-shift pill.
- **Module sheets (产品 / 分类 / 客服 / 账号 / 会员 / 热词 / 店铺)** — one sheet: header row with serif title, mono count and the single key; filter bar or form inside; table or card grid; actions as link buttons.

## Icons
`src/components/IconSprite.vue` — one 24px grid, 1.7 stroke, round caps, rendered once in `App.vue` and referenced by symbol (`#i-box`, `#i-grid`, `#i-headset`, `#i-hash`, `#i-store`, `#i-id`, `#i-users`, `#i-plus`, `#i-search`, `#i-refresh`, `#i-clock`, …). No icon fonts, no third-party sets.

## Rules a page may not break
1. No pure white, no cool grey, no gradient, no drop shadow on a card — a card separates by colour, and by a hairline when it needs one.
2. No dashed border, no card inside a card, no texture image.
3. Serif display stays at weight 400 with negative tracking; never bold, never letter-spaced.
4. Capitals do not appear in a label, a caption, a table head or a button. They belong to the wordmark.
5. One filled primary per screen; a second action is cream or a link.
6. Every field has a visible edge at 3:1 or better, and every control has a focus ring at 3:1 or better.
7. Body text clears 4.5:1 against the pixels behind it, including on a tinted tag and on a dark band.
8. Numbers, ids and dates are mono and tabular; prose never is.

## Kept
All routes, fields, API calls, role guards, test ids and class hooks — including `.app-aside`, `.header-brand`, `.user-trigger` and `button[title="切换深色模式"]`, which the shell rewrite carried forward by hand. Desktop table / mobile card switching. Light and dark themes. No image assets: the spike mark, the ledger window and every icon are CSS and SVG.

## Review pass
Two finish passes ran against rendered screenshots of all eight routes (40 captures) plus the sloplint gate, static and rendered.

- **The caption voice replaced tracked caps.** Every micro-label moved to sentence case at 12–13px, untracked — the reference's `caption` step, not its `caption-uppercase` step. Caps now survive only on the brand strap, where they are a wordmark.
- **Eyebrows came off the page titles.** Three were sitting above an h1/h2 saying the same thing; the headings now lead and the ruled meta line carries the date, weekday and role.
- **The focus ring was under the floor.** Coral on the card band measured 2.71:1; `--color-focus` is now `--color-coral-active` at 4.19:1 on the card and 4.80:1 on the canvas.
- **Field edges were disappearing.** `#928a7c` measured 2.83:1 on the card; `--color-field-edge` is now `#7d7566` (3.77:1 on card, 4.33:1 on canvas). The product search field had been stripped to a bare cursor — it is a field again.
- **Tinted pills cleared 4.5:1.** The warning pill's amber text measured 4.07:1 and the success pill 4.08:1; warning now uses `--color-warning-ink` and success mixes 35% ink.
- **Placeholders moved up a step** from `--color-muted-soft` to `--color-muted` so a select placeholder is not a wall of 3.2:1 text.
- **The active nav bar animates `transform`**, not `height`, so the rail repaints nothing while the user clicks through.
- **Carried, not fixed:** sloplint keeps two WARNs — a module card's note wraps on purpose (49), and Element's BEM gives `.el-button` plus `.el-button--primary` two fills even though only one is the page key (F4). Both are answers, not exceptions.
