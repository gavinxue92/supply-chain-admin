# Design: 供应链运营管理端

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: app screen
- Theme: **Coral** (`references/themes/coral.md`), cotton by day, `Coral · night` in `html.dark`
- Axes: light / grotesk-sans / warm · posture: restrained · contrast: pass
- Revision: **v3 — Dose → Coral, full material swap.** Not a recolour. The paper, the light, the shell, the workbench, the login and the motion are all rebuilt on one idea: stationery set down on a felt desk.

## Material
Coral is a sheet of cotton stock lying on a felt desk, lit by one lamp at the upper left. Nothing else.

- **One light.** Every object is lit from the upper left and drops its shadow to the lower right. `--edge-stock` puts a lit hairline along the top and left edges plus a shade at the foot; `--cast-stock` throws a soft cast only to the right. There is no second light source, so a control never has an even rim all the way round.
- **Cotton.** `--tex-cotton` is a 360px `feTurbulence` tile: a low-frequency cloud, a fine grain and a fistful of short fibre strokes. It is applied as `background-image` over `--color-paper`, never as a flat fill, so a sheet reads as stock rather than as a `background-color`.
- **Felt.** `body` is `--color-desk` under `--tex-felt`, plus one `radial-gradient` pane from the upper left. At night the desk trades felt for `--tex-board` — a 160px fine board grain — because the felt cloud reads as blotches once the ground is dark.
- **Letterpress.** A control is a cotton card whose type is pressed into the stock: a `text-shadow` offset of `0 1px 0` in the lit tone, `--edge-stock` to hold the edge, `--cast-stock` to sit on the desk. Hover lifts it 1px, `:active` sets it back down 1px. Never a gradient, never a plastic mould.
- **Groove.** A tray, a filter row or a well is `--press-groove`: the same light, but pressed in — a shadow at the top and left, a lit lip at the bottom right. Grooves hold stock; stock never holds a groove.
- **One stroke of coral.** `--color-paid` is a single coral ink, used once per screen on the state that means *settled* (已结清 / 已上架 / 已启用), and set as pressed type with a `text-shadow`, never as a fill behind text, a band, a spine or a heading.

## Tokens
`src/tokens.css` is the source of truth.

```css
:root {
  --color-desk: oklch(93.2% 0.009 63);      /* the felt */
  --color-paper: oklch(98.8% 0.0045 80);    /* the cotton sheet */
  --color-paper-2: oklch(96.2% 0.006 72);   /* a second grade of stock */
  --color-paper-3: oklch(93.4% 0.008 66);   /* the well a card sits in */
  --color-ink: oklch(21% 0.012 38);         --color-ink-2: oklch(29% 0.013 40);
  --color-muted: oklch(44% 0.013 45);       --color-rule: oklch(86.5% 0.009 55);
  --color-field-edge: oklch(52% 0.013 45);  /* a field edge, ≥3:1 on stock */
  --color-accent: oklch(74% 0.125 30);      --color-accent-deep: oklch(47% 0.155 30);
  --color-paid: oklch(47% 0.16 30);         /* the one settled state, pressed in */
  --color-error: oklch(43% 0.115 20);       /* dried ink; never a second coral */
  --color-board: oklch(22% 0.011 40);       --color-board-type: oklch(96.5% 0.006 70);
  --shade: 32% 0.03 50; --lit: 100% 0.005 80; --deep: 7% 0.01 40;
  --edge-stock / --cast-stock / --cast-stock-lift / --press-groove;
  --tex-cotton / --tex-felt / --tex-board;
  --font-display: "General Sans"; --font-outlier: "Geist Mono";
  --radius-card: 8px; --radius-input: 6px;  --board-w: 244px;
  --tracking-display: -0.028em; --display-weight: 600;
}
```

Night keeps the same geometry and the same one light, inverted: `--color-paper` rises to 24% so a sheet still separates from a 14.5% desk, and `--edge-stock` trades its dark inner edge for a `0 0 0.5px` lit ring.

Three weights per page: 400, 500, 600. Nothing is tracked positive; the display step is tightened, not letterspaced.

## Type
- Display: General Sans 600 at `--tracking-display` (-0.028em), line-height 1.04. Page heads at `--text-display-xl`; the login headline is the only thing on the product that uses the full clamp.
- Body: General Sans 400/500, sentence case, no eyebrows above a page title.
- Outlier: Geist Mono for ids, dates, counts, the shell clock and the `scm / 台账` strap. Mono is a specimen label, not a second body face.
- CJK is named, not inherited: `--font-display` falls through General Sans to PingFang SC, Source Han SC, YaHei.
- Fonts load from `<link>` + `preconnect` in `index.html` (Fontshare for General Sans, Google for Geist Mono), not from a CSS `@import`.

## Shell
- **Ink board** (`.app-board`, fixed, 244px): `--color-board` under `--tex-board`. Holds `.board-head` (a white leaf mark, the wordmark, a mono `scm / 台账` strap), `.app-nav` (destinations numbered `01`–`07` in mono, each with an icon and a label), and `.board-foot` (night key, collapse, `v1.0 · 2026`).
- **The active destination is a cotton index tab pulled out of the board.** `--color-cotton` + `--tex-cotton` + `--edge-stock`, `transform: translateX(10px)`, casting to the right. Everything else on the board is board-type; nothing else is paper.
- **Canvas** (`.app-main`): the felt itself. Breadcrumb and a live clock in a ruled head, then the page.
- Below 900px the board becomes a drawer (`translateX(-102%)`) and the canvas takes the full width; below 1180px the board narrows to 220px.

## Screens
- **Login (`/login`)**: a felt desk with three pieces of stationery set down on it — a docket (产品入库单, `rotate(1.1deg)`, four ruled rows, 经办/复核, a coral 已核 press at 08:00), an envelope behind it (`rotate(-2.4deg)`, address window, folded flap), and a reply card (回执卡, `rotate(2.6deg)`, 密码由总部统一下发). Headline 把每一笔进出，签在同一张纸上。 On the right, the login sheet: cotton, lifted with `--cast-stock-lift`, a mono `acct / 登录` header, 52px→48px inputs, one ink-board key. Below 640px only the docket survives, square on and static.
- **Workbench (`/`)**: a greeting, one line of purpose, a ruled fact rail (date / weekday / role), then destinations as cotton index cards in four columns. Each card wears a folded corner tab numbered by a CSS counter (`decimal-leading-zero`), a note that wraps on purpose, a mono slug and an arrow. An eighth dashed slot (留一格) closes the row. Below: one ink band carrying one sentence, `account` / `role` facts behind a `1px` rule, and 在岗 ADMIN pressed in.
- **Ledger pages**: display head with the real count (`3 / 3 条记录`) and one ink-board primary key on the right; a filter row in a `--press-groove`; then a ruled register — a `1px` ink rule under the head, `1px --color-rule-soft` between rows, ids in mono, the action cell a single-line flex row of ink-underlined links that turn coral only on hover. Status shows 已上架 in coral press; 草稿 and 已归档 stay quiet chips, so the page has exactly one coral.
- **Dialogs**: cotton sheet, mono band, footer keys; the brand mark is an ink plate, not a coloured gradient.
- **Forms**: fields ruled as lines (shop) or boxed on stock (dialog), `--color-field-edge` at ≥3:1, never a card inside a card.

## Icons
`src/components/IconSprite.vue` — one 24px grid, 1.7 stroke, round caps, square-cut forms, rendered once in `App.vue` and referenced by symbol (`#i-box`, `#i-grid`, `#i-headset`, `#i-hash`, `#i-store`, `#i-id`, `#i-users`, `#i-leaf`, `#i-plus`, `#i-search`, `#i-refresh`, `#i-clock`, …). No icon fonts, no third-party sets. On the index cards the mark sits at 0.28 opacity and comes to 0.7 in coral on hover.

## Motion
- `set-down` for entry: a sheet drops 10px and lands, `--ease-out`, staggered per child.
- A key lifts 1px on hover and sets back down on `:active`; a lifted card goes `--cast-stock` → `--cast-stock-lift`.
- `press-in` for a stamp: scales from 1.18 to 1 with `--ease-press`, rotated to `--press-angle`. Used once, on the login docket.
- The desk's radial pane drifts over 90s and pauses off screen.
- Everything collapses to its end state under `prefers-reduced-motion`.

## Kept
All routes, fields, API calls, role guards, test ids and class hooks — including `.app-aside`, `.header-brand` and `button[title="切换深色模式"]`, which the shell rewrite had to carry forward by hand. Desktop table / mobile card switching. Light and dark themes. No image assets: every piece of stationery, every texture and every stamp is CSS.

## Review pass
Two finish passes ran against rendered screenshots of all eight routes (40 captures) plus the sloplint gate.

- **One coral per screen, enforced at the token level.** The danger red was `oklch(48% 0.19 27)` — the same lightness, chroma and hue family as `--color-paid`, so 归档 and 已结清 printed in the same ink. `--color-error` is now `oklch(43% 0.115 20)`, a dried-ink oxblood that reads as ink with intent.
- **Links are ink; coral is a hover.** Table row actions were coral by default, which put five coral words in one row. They are `--color-ink-2` with a `26%`-ink underline, turning `--color-accent-deep` only under the cursor.
- **Every status is legible.** ProductView was the one screen passing a bare `<el-tag>`, so 已上架 / 草稿 / 已归档 were indistinguishable. It now types the settled state as the coral press like every other screen.
- **The night sheet separates.** `--color-paper` was lifted to 24% and `--color-rule` to 37% so a card still has an edge at 14.5% desk, and the night desk uses `--tex-board` instead of the blobby felt cloud.
- **Focus on the board is lit, not shaded.** `.app-board :focus-visible` overrides the ring to `--color-focus-on-dark`; a dark ring on a dark board measured 2.48:1.
- **Mobile heads are not clipped.** `.el-card` drops its frame under 899px and `.el-card__header` keeps `padding: var(--space-xs) 0 0`, so a page title is never cut at the top.
- **Waived (49):** an index card is a block with a description, so its note is allowed to wrap rather than being forced onto one line.
- **Waived (F4):** two fills exist — a cotton card and an ink board — but only one is a primary key per screen; the other is a destination cell.
