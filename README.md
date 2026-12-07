# tallyboard

- `web/` — React + TypeScript + Vite frontend.
- `api/` — FastAPI backend: key-value records sync endpoint (`PUT`/`GET /v1/records/{key}`) backed by PostgreSQL.
- `contracts/` — versioned service contracts; `web/contracts/` holds the web's pinned copy.

## Commands (run in `web/`)

- `npm ci` — install dependencies
- `npm run dev` — start the dev server
- `npm run build` — type-check and produce a minified production bundle in `dist/`
- `npm test` — run the tests; `npm run test:coverage` adds coverage

## Routing

Routes are defined in `web/src/routes/routePaths.ts` (URL paths) and `web/src/routes/routeTable.tsx` (screens). Register new screens there.

## Running all tests (from the repo root)

- `npm install && npm test` — runs the web suite (vitest), then pytest with coverage. The first run needs network: it creates `api/.venv` and installs `api[dev]`. Later runs need no network; they reinstall only when `api/pyproject.toml` changed (a hash stamp is kept inside `api/.venv`).
- `npm run setup:api` — the same venv setup on its own.

## Backend (`api/`)

- The database URL is read from the `DATABASE_URL` environment variable (an `postgresql+asyncpg://` URL); it is never written to files.
- `CORS_ORIGINS` — comma-separated browser origins allowed to call the API (for example `http://localhost:5173`); required when serving, no wildcard.
- `VITE_SYNC_API_URL` — the API base URL, read by `browserPersistence` (`web/src/persistence/browserPersistence.ts`). Put it in `web/.env.local` (never committed), for example `VITE_SYNC_API_URL=http://localhost:8000`. Without it every backup sync fails loudly with "backup sync is not configured" on the Scoreboard; the game itself is still saved locally.
- `cd api && .venv/bin/alembic upgrade head` — apply migrations (schema `sync`, table `sync.records`).
- `cd api && .venv/bin/uvicorn --factory tallyboard_api.main:create_app` — serve the API.

## Auto-save and sync

Every save of a game (create, roster, rename, score, delete, undo, advance round, End Game) goes through `createAutoSavingGameSessionStore` (`web/src/persistence`). The full game, with every round score, is written to localStorage (`tallyboard.game:<id>`) synchronously, before the screen updates; localStorage is authoritative. The game is then PUT to `/v1/records/<key>` in the background. The Scoreboard shows `Saved HH:mm` for the last local save. A failed local write shows "This change was not saved" and the existing screen alert; a failed backend sync shows "Saved on this device, but the backup copy could not be updated" with a Retry button (or "backup sync is not configured").

Keys the backend has not acknowledged are listed under `tallyboard.sync.pending` in localStorage. They are retried at app start, when the browser goes online, on the next save and on Retry, and always send the current local copy. If a game's local copy is missing or unreadable, the Scoreboard restores it by id from the backend copy (a notice says so); with no usable backup the local data is left unchanged and a warning shows. A valid local copy never triggers a backend read. `/games` lists the newest five games found in localStorage (older ones stay stored but hidden; see TAL-21). Games are not listed from the backend, so clearing the browser profile can only be recovered by opening a game by id.

To run the API for sync: set `DATABASE_URL`, set `CORS_ORIGINS` to include `http://localhost:5173`, run `alembic upgrade head`, then `uvicorn --factory tallyboard_api.main:create_app` (see Backend).

## Component library

Shared primitives live in `web/src/components` (`Button`, `Input`, `Card`, `Grid`), styled only with Tailwind CSS v4 utilities. Import them from the barrel (`web/src/components/index.ts`), which also loads the stylesheet.

Design tokens are role-named colours in the `@theme` block of `web/src/styles/tailwind.css` (`primary`, `primary-contrast`, `secondary`, `secondary-contrast`, `surface`, `surface-muted`, `text`, `text-muted`, `border`, `danger`, `danger-contrast`, `focus`, `disabled`, `disabled-text`) plus the `md` breakpoint (48rem). The hex values are provisional placeholders; a rebrand changes only the values. `web/tests/designTokens.test.ts` computes WCAG contrast for them.

`Input` renders `type="text"` (the iOS numeric keypad has no minus key) and, when `onIntegerChange` is given, `pattern="-?[0-9]*"`. It reports the raw string via `onValueChange` and the parsed integer (or `null`) via `onIntegerChange`.

### Gallery and viewport checklist

Run `npm run dev` in `web/` and open `/gallery.html` (dev server only). Check at 1440, 768, 375 and 375x500 (the short viewport must scroll to reach everything).

## Home screen

`web/src/screens/HomeScreen.tsx` is the route at `/`. It offers **Create New Game** and **View Saved Games** first in the content; the latter stays enabled and, when no games are stored, is described by a "No saved games yet" notice. The screen reads the count through the `SavedGameCatalog` port (`web/src/savedGames`), injected by `SavedGameCatalogProvider`. `web/src/App.tsx` is the composition root and currently wires an empty in-memory catalog until a persistence adapter exists; `useSavedGameCatalog` throws if no provider is mounted.

**Live layout check (headless Chromium against `vite preview`).** At 1440x900, 768x1024, 375x667 and 375x500 both Home buttons sit fully inside the viewport (bottom edge at most 341px) with no horizontal overflow, and the 'No saved games yet' notice shows. Tapping each button lands on `/games/new` and `/games`. The Saved Games, Create New Game and Not Found routes also show no horizontal overflow at those widths.

## Create New Game screen

`web/src/screens/CreateGameScreen.tsx` is the route at `/games/new`. The session-name input is focused on load. A blank or whitespace-only name becomes `Game YYYY-MM-DD HH:mm` (local time); names are trimmed and limited to 60 characters, and a longer name shows an alert and stores nothing. On success the session `{id, name, createdAt}` is saved under `tallyboard.game:<id>` through the `LocalStore` port (`web/src/games`) and the host lands on `/games/<id>/players`. A failed save shows an alert and stays on the screen. Saving goes through the auto-saving store described under Auto-save and sync. The design's rounds, templates, suggestions and recent-sessions panels are not built because no criterion needs them.

**Viewport checks.** Not yet verified in a browser: the layout is a single column with no centring according to the markup only. Error text uses the `danger` token (#b91c1c on white, 6.47:1, above the 4.5:1 minimum). Live-browser checks at 1440, 768, 375 and 375x500 are still to be done by a person.

## Player registry

`/players` lists every player name ever entered. Names are stored in the browser's localStorage under
`tallyboard.player-registry.v1` and survive a browser restart. Names are trimmed, internal whitespace is
collapsed and the text is NFC-normalised; a name differing only in letter case from a stored one reuses the
stored spelling (`sofia` reuses `Sofia`). The registry is local-only: only games are synced to the backend.

**Live layout check (person-run, 1 Dec 2026, headless Microsoft Edge, 25 players).** At 1440x900, 768x1024, 375x812 and 375x500 the registered-players list scrolls, Player 25 is reachable after scrolling, there is no horizontal overflow and no control is clipped.

## Add Players screen

`/games/:gameId/players` lists every stored registry player as an `aria-pressed` toggle. Tapping a name adds it to the Session Roster; tapping again removes it. **Confirm Players** is enabled once one player is selected and opens the game's scoreboard. An inline **Add New Player** card under the registry list adds a typed name to the roster without leaving the screen; empty input is refused with an inline alert, and a name matching a registry entry case-insensitively reuses the stored spelling. The roster is held in screen state until **Confirm Players**, which saves every roster name to the registry (existing names are reused, so no duplicates) and shows an inline alert, staying on the screen, if the save fails. The stepper, search and the 2-to-8 limits are out of scope. The registry sits in a 'Returning Players' card (heading and stored count) beside the Session Roster card from 768px up, and stacks below that. The layout still needs a live check at 1440, 768, 375 and 375x500 by a person; it has not been verified in a browser.

## Scoreboard (confirmed roster) screen

`/games/:gameId` shows the confirmed roster before round one: one h1 'Scoreboard', then a 'Confirmed players' region with a responsive chip grid (`repeat(auto-fill, minmax(8.5rem, 1fr))`, so it wraps to one or two columns at 375px). Each chip has an **Edit name for <name>** button that opens an inline rename form; a blank name or a case-insensitive duplicate is refused with an announced error. A correction is saved on the game session and the corrected name is added to the player registry if it is not already there. The original saved name is never deleted, because it may be a different, correctly spelled player; removing a misspelt registry entry is left to a future registry-management story. There is no Begin Game button: Round 1 scores are typed straight into the score table, and this Confirmed players section is hidden once any score exists (TAL-36). An unknown game shows 'Game not found.' and unreadable or corrupt stored data shows an alert, both under the same h1.

**Contrast (computed, WCAG relative luminance, light palette on the surface colour #FFFFFF).** text 16.46:1, text-muted 6.67:1, on-primary on primary 5.87:1, danger 6.54:1, and the Edit button's secondary border (#7B4FB8) is above 3:1. The plain `border` token measures only 1.35:1, so it is used on the non-interactive chip outline but not on any control boundary.

**Live layout check (person-run, 1 Dec 2026, headless Microsoft Edge).** Full flow at 375x812: create a game, select 3 players, add a new player, confirm; the Scoreboard shows all 4, a duplicate rename is refused, a rename is saved, and Begin Game goes to `/games/<id>/score`. A 12-player roster at 1440x900 (6 columns), 768x1024 (4 columns), 375x812 and 375x500 (1 column) has no horizontal overflow, no clipped controls, and every chip is reachable. Automated jest-axe checks cover the list and edit states.

## Score Entry screen

> Removed by TAL-36: scores are typed straight into the Scoreboard table (see "Score table (TAL-36)"). The notes below describe the earlier screen.

**Removed in TAL-36:** there is no Score Entry screen or `/games/:gameId/score` route any more; scores are typed into the Scoreboard's score table (see 'Score table (TAL-36)'). What follows describes the earlier behaviour and is kept for history. `/games/:gameId/score?player=<name>` showed one h1 'Score Entry', a card with the player's name and `Round <n>`, and a form with a text input (so the minus sign works on iOS) and **Confirm score**. Tapping a player card on the Scoreboard (active games only) opens it. Only whole numbers are accepted (`-5`, `0`, `42`); anything else, including empty, blocks submission with an announced message and `aria-invalid`. There is one score per player per round: if one exists the input is pre-filled, and confirming a different value shows an inline 'Overwrite existing score?' panel (old value, new value, new total) with **Yes, overwrite** and **Cancel**. A successful save returns to the Scoreboard; a failed save shows an alert and stays. With no or an unknown `player`, the player cards are offered instead; an ended game shows no form.

**Delete a score.** When the player already has a score for the current round, **Delete Round N score** sits beside **Confirm score**. It opens an inline panel ("Delete <player>'s Round N score of <old>? New total would be <total>.") with **Yes, delete** and **Cancel**; focus moves to **Yes, delete**, Cancel returns focus to the Delete button, and editing the points field or submitting closes the panel. The action buttons are hidden while either panel is open, so the overwrite and delete panels never show together. Confirming saves and returns to the Scoreboard, where the total is recalculated; a failed save shows an alert and stays. Deleting a player's only score in the highest round no longer lowers the current round, because the round is stored on the game (TAL-16). The live headless-browser check of delete at the four widths has not been run, so no result is claimed.

**Live delete and overwrite check (run).** Headless Chromium (Playwright, from a scratch script outside the repo) against `vite preview` of the production build, with a seeded two-player game where Priya has 10 for round 1, on `/games/g1/score?player=Priya`, at 1440x900, 768x1024, 375x812 and 375x500. The same result at every width: **Delete Round 1 score** opens the panel and focus lands on **Yes, delete**; **Cancel** returns focus to **Delete Round 1 score**; reopening and typing in the points field closes the panel and leaves focus in the field; **Confirm score** then opens the overwrite panel with focus on **Yes, overwrite** and **Cancel** returns focus to **Confirm score**; the two panels never show together. **Yes, delete** and **Yes, overwrite** and both **Cancel** buttons are 44px tall; **Delete Round 1 score** is 44px tall at 1440 and 768 and 68px at 375 (its label wraps). No horizontal overflow at any width. **Yes, delete** returned to the Scoreboard at `/games/g1` showing Priya's recalculated total.

The current round is stored on the game (`round`, starting at 1; an older record without it gets its highest scored round). Only the scorekeeper advances it. Scores are keyed by player name, so renaming a player who has scores orphans them.

The shared text `Input` outlines its field with the `secondary` token (#7B4FB8, above 3:1 on surface) rather than `border` (1.35:1), per WCAG 1.4.11.

**Live layout check (run).** Headless Chromium (driven over CDP) against `vite preview` of the production build, with a seeded four-player game, at 1440x900, 768x1024, 375x812 and 375x500, on `/games/:id/score?player=Yuna` (no existing score) and `?player=Priya` (existing score, overwrite panel open). Results: no horizontal overflow at any width (`scrollWidth` equals `clientWidth`); the page shows one h1, 'Score Entry'; **Confirm score**, **Yes, overwrite** and **Cancel** are each 44px tall; the overwrite panel opens below the form and takes focus on **Yes, overwrite**; at 375x500 the page is taller than the viewport (627px) and scrolls, and both panel buttons are fully in view once scrolled to the bottom, so nothing is clipped. Confirming -7 for a player with no score saved and returned to the Scoreboard showing total -7. Automated jest-axe checks also cover the form and the overwrite panel.

**Live focus check (run, after the overwrite-focus fix).** Headless Chromium against `vite preview`, a seeded game where Priya has 12 for round 1, on `/games/g1/score?player=Priya`, at 1440x900, 768x1024, 375x812 and 375x500. Enter -5, press **Confirm score**: focus is on **Yes, overwrite**. Click into the points field: focus is on the field. Type `7`: the panel closes, focus stays on the field and the value reads `-57`. Focus returns to **Confirm score** only after **Cancel**. No horizontal overflow at any width; the points input is 44px tall. The input now has a hint ('Enter a positive or negative integer...') linked by `aria-describedby`.

## App shell and brand

Every screen renders inside `web/src/layout/AppLayout.tsx`: a skip link, the Tallyboard header (brand link and "New game" action), and a centred content well (`max-w-content`, 75rem). Brand styles load from the app entry (`main.tsx`, `gallery.tsx`), not the component library.

- Fonts: Inter (body) and Nunito (headings) are self-hosted woff2 files in `web/src/styles/fonts/` (OFL licences alongside), with system-ui fallbacks. No font package is used.
- Spacing: screens use `PageHeader` and `Stack` (`cards` gap-6, `sections` gap-10, `fields` gap-5) rather than picking their own gaps; card headings share `CARD_HEADING_CLASSES`.
- The layout is a `min-h-dvh` flex column with no centring, so fitting pages do not scroll and short viewports scroll instead of clipping. The unit suite asserts classes and CSS source only; viewport checks (1440x900, 768x1024, 375x812, 375x500) need a live browser via `vite preview`. They were run live (headless Chromium driven over CDP against `vite preview` of the production build) on `/`, `/games/new`, `/players`, `/games/:id/players`, `/games/:id/score`, `/games/:id/history` and an unknown route. Results: the app header with the New game link is present on every route; the body is `rgb(255, 247, 250)`, Inter with system-ui fallback, and headings are Nunito with fallback (both fonts load); the main well is 1152px wide and centred at 1440, 720px at 768 and 343px at 375. Pages whose content fits (scrollHeight equals the viewport) do not scroll at 1440x900, 768x1024, 375x812 and 375x500; pages whose content is taller than the viewport (for example Add Players at 375x812, 881px, and Player Registry at 375x500, 709px) scroll rather than clip. The skip link is 1x1px and clipped until focused, becomes a 190x40 fixed element on first Tab, and Enter moves focus to `main#main-content`.

## Scoreboard: live standings and End Game

`/games/:gameId` shows a 'Live standings' section: one score table with a row per roster player in roster order, a column per round and a Total column (0 until a score is entered); the player column stays visible while rounds scroll sideways. A red **End Game** button (at least 44px tall) sits below the cards; it saves the game with a `completedAt` time and opens `/games/:gameId/summary` (still a placeholder). If saving fails the button stays and an alert shows. A completed game shows 'This game has ended.', no End Game button, no rename (Edit) controls. There is no confirmation step before ending.

Scores are keyed by player name, so renaming a player who already has scores would orphan them.

**Live layout check.** The Scoreboard route reached after delete showed no horizontal overflow at 1440x900, 768x1024, 375x812 and 375x500 in headless Chromium (see the Score Entry section). Automated checks cover classes and jest-axe.

## Round progression (TAL-16)

**Changed in TAL-36:** the Round card, **Next Round** button and the 'Start Round N+1?' prompt with **Not now** are gone. Once the current round has a score, a **+** button named 'Start round N+1' in the last column header advances, saves and moves focus to the new column's first cell. A failed save shows an alert and keeps the round. The earlier description follows for history. **Begin Game** shows only before the game has started (round 1, no scores). Score Entry shows a large 'Round N' banner above the form. There is no total-rounds setting, so 'of 5' is not shown. Prompt contrast: text on lilac and the secondary border are checked in `web/tests/roundProgressContrast.test.ts`. Once the game has started the Round card is rendered above Confirmed players (before that, Confirmed players is first). Opening the Scoreboard with an unanswered prompt moves focus to the prompt (`tabIndex=-1`, named 'Start Round N+1') so it scrolls into view and is announced; later re-renders do not move focus. **Not now** moves focus to **Next Round**; if browser storage throws, Not now still hides the prompt for the current view. **Live check.** Headless Chromium (Playwright, scratch script outside the repo, against `vite preview`) at 1440x900, 768x1024, 375x812 and 375x500, starting with three of four players scored in Round 1 and scoring the fourth through Score Entry. On return focus is on the prompt (`DIV` 'Start Round 2') at every size, and the prompt is inside the viewport: top/bottom 306/422 at 1440x900 and 768x1024 (viewport heights 900 and 1024), 298/438 at 375x812, 139/279 at 375x500. **Not now**: focus on **Next Round**. Score Entry and back: the prompt stays hidden. **Next Round**: focus on the 'Round 2' heading. A score confirmed afterwards is stored with round 2. Horizontal overflow (scrollWidth minus clientWidth) was 0 at every size.

## Undo after a score and editing earlier rounds (TAL-15)

Saving a score cell (new, correction or clear) shows an **undo notice** on the Scoreboard (TAL-36; it used to appear on returning from Score Entry): a polite live region ('Saved Sofia's Round 1 score: 12. Total 12.') with an **Undo** button named for the player, round and points. The window is `UNDO_WINDOW_MS` (10 seconds, `web/src/games/ScoreChange.ts`), measured from the confirm time on the injected clock. It pauses while focus is inside the notice and resumes with the time left. Focus is not moved into the notice on arrival; when the TAL-16 all-scored prompt shows too, the prompt keeps focus and the notice is announced politely beside it. Undo (`restoreScore`) re-records the previous points or removes a first entry, never touches `session.round`, and refuses (alert, nothing saved) if the game ended or the slot no longer holds the confirmed points. A failed save also shows an alert. After an undo the history state is cleared so back or refresh does not bring the notice back. The notice closes when the round changes (Next Round or Start Round). Deleting a score offers no undo.

**Editing an earlier round.** Each Live standings card has a one-row table of rounds R1..Rn (its own labelled, focusable, horizontally scrolling region). In TAL-36 every round cell of the table is itself an input, so a correction is typed in place and saves like any other cell; an ended game shows plain values. Earlier behaviour: cells linked to `/games/:id/score?player=…&round=N` and Score Entry accepted `?round=` for a whole number from 1 to the current round (anything else falls back to the current round), shows 'Edit Round N score' / "This replaces <player>'s Round N score", and re-confirms through the overwrite panel before returning to the Scoreboard with a fresh undo notice.

**Focus after Undo.** The Undo button disappears once the undo is done, so focus moves to the notice itself (`tabIndex=-1`) and the 'Undone. …' text is announced; keyboard users keep their place. Covered by `ScoreboardScreen.undoFocus.test.tsx`.

**Live browser check.** Headless Chromium (Python Playwright, scratch script outside the repo, against `vite preview`) at 1440x900, 768x1024, 375x812 and 375x500, a four-player game with Ann and Ben scored in Round 1. At every size: confirming Cy's 7 shows 'Saved Cy's Round 1 score: 7. Total 7.' with Undo (focus stays on the page body, as designed); **Undo** removes the score and focus is on the notice ('Undone. …'); a second confirm whose window runs out (10.6 s) leaves no notice and the score stays; editing Ann's Round 1 from her table cell ('Edit Ann's Round 1 score, 5'), setting 9 and 'Yes, overwrite' returns to the Scoreboard with a fresh notice and the cell reads 9; scoring the last player shows the notice and the 'Start Round 2' prompt together with focus on the prompt and the notice still present. Page horizontal overflow (scrollWidth minus clientWidth) was 0 in every step. With one round the tables do not overflow; with 8 rounds all four per-card table regions scroll on their own at every size while the page overflow stays 0.

Automated coverage: unit and flow tests, jest-axe on the notice and table, and computed contrast in `web/tests/undoAndTableContrast.test.ts`.

## Live layout check: save status line and Saved Games (TAL-19)

Headless Chromium (driven over CDP) against `vite preview` of a production build with `VITE_SYNC_API_URL=http://127.0.0.1:9` (a port that refuses connections), a seeded game and its key left in the pending ledger, at 1440x900, 768x1024, 375x812 and 375x500. On `/games/:id` the sync warning ('Saved on this device, but the backup copy could not be updated.' with **Retry**) sits directly under the h1: top/bottom 153/197 at 1440x900 and 768x1024, 153/257 at 375x812 and at 375x500 (the page scrolls there; nothing is clipped). A game not saved in this page session shows no 'Saved HH:mm', since that time is unknown. `/games` shows the h1 'Saved Games' and the seeded game's link at every size. There was no horizontal overflow at any width. Not run live: confirming a score, and the Retry cycle against a running API (needs a database); both are covered by the automated tests.

## Five saved games cap (TAL-21)

Tallyboard keeps up to five saved games. Create New Game checks storage on submit: with fewer than five stored it saves with no warning; with five or more it opens a warning naming the oldest game (in progress, ended, or "an unreadable saved game") and focuses Proceed. Proceed saves the new session first, then removes the oldest game and its pending-sync entry, so a failed save never loses data. Cancel writes nothing and returns focus to Create. Saved Games shows at most the newest five.

Decisions: "oldest" is the earliest `createdAt`, with unreadable games counted as oldest; an in-progress game can be overwritten; the backend copy is kept (the records contract has no DELETE), so a removed game opened by its link can come back through the TAL-19 restore; games beyond five (saved before the cap, or restored) are hidden from Saved Games, and a create removes only the one game the warning names, so such games are not deleted without being named. If removing a game fails after the new game was saved, the create screen says so and offers to continue to Add Players.

Browser check (headless Chromium from `/opt/ms-playwright` against `vite preview` of the production build, five seeded games, create a sixth): at 1440x900, 768x1024, 375x812 and 375x500 there was no horizontal overflow. When the warning opens, focus is on its Cancel button (not Proceed, so a repeated Enter cannot overwrite a game unread). Cancel wrote nothing (five keys stayed) and focus returned to 'Create & add players'; creating again and choosing Proceed left five stored games, and Saved Games listed five rows. The warning spans 292-492px at 1440 and 768 wide (buttons 430-474px), and 284-508px at 375 wide (buttons 446-490px); at 375x500 its bottom edge is 8px below the fold, with the buttons still inside the viewport. After a failed Proceed, focus moves to 'Continue to add players' (failed removal, with Create hidden) or to the Create button (failed save).

## Round Summary (TAL-17)

`/games/:gameId/rounds/:round` shows, for one round, each player's points (a "Round N scores" card) and a "Cumulative standings" table (R1..RN plus Total through round N, the viewed round marked on accent-lilac) in a labelled, focusable, horizontally scrolling region. Players stay in roster order; nothing is ranked. `:round` must be a whole number from 1 to the current round, otherwise a notice is shown.

- **Entry:** the Scoreboard's Round card shows **View Round Summary** once every player has a score for the current round of an active game. Next Round and the Start-Round prompt are unchanged.
- **Edit:** (TAL-36) each entry links to the Scoreboard with `?player=&round=`, which focuses that cell; earlier, each entry linked to Score Entry with `return=summary`; an unscored player gets **Enter score**. Saving or deleting there returns to the summary (exactly `return=summary`; any other value returns to the Scoreboard with the undo notice). Score Entry's overwrite confirmation still applies. An ended game shows plain values.
- **Confirm:** **Confirm & start Round N+1** appears only for an active game, the current round and a fully scored round; otherwise a notice says why. A failed save shows an alert and leaves the round unchanged. Success opens the Scoreboard.
- **Passive safety:** the summary has no inputs, and rendering, focus, blur, scrolling or leaving never save. Only Confirm writes.

Risks: the summary is optional (Next Round on the Scoreboard still advances without it); edits made from the summary return without the undo notice; "updated cumulative total" is the total through the viewed round. Out of scope: the mockup's Round stats card and Score breakdown bars.

Live-browser layout check: headless Chromium (Playwright) against `vite preview`, a seeded 4-player game on Round 5, `/games/:id/rounds/5`, at 1440x900, 768x1024, 375x812 and 375x500. The h1 is 'Round Summary' at every size. The first run found a real defect: at 375px the single-column grid let the table's minimum width stretch the page (horizontal overflow 80px, scroll region not scrolling). The grid now uses `grid-cols-[minmax(0,1fr)]` below md; after the fix page overflow is 0 at all four sizes and the standings region scrolls on its own (scrollWidth 403 vs clientWidth 307 at 375px, 324 at 768px; no overflow at 1440px). The Confirm & start Round 6 button (44px high) is reachable by scrolling to the bottom at 375x812 and 375x500 (page height 1021px, so it scrolls rather than clips). Focus after Confirm: headless Chromium (Playwright for Python, `vite preview` of the production build), a seeded two-player game fully scored on Round 2, confirming from `/games/g1/rounds/2` at 1440x900, 768x1024, 375x812 and 375x500: the Scoreboard opened at `/games/g1` with focus on the Round card's `h2` 'Round 3' at all four sizes.

The table's border (`--color-border`) and focus ring are checked by computed contrast in `web/tests/roundSummaryContrast.test.ts`.

## Game Summary (TAL-18)

End Game on the Scoreboard now asks "End this game?" (focus on Cancel). Confirming saves the game as ended through the auto-saving store and opens the Game Summary: final standings in rank order (ties share a rank, roster order within a tie, "Winner" badge for everyone tied for first once any score exists), a "Results saved" confirmation, a Done link to Home, and the round-by-round table. The screen is read-only. A game that has not ended shows "This game has not ended yet." with a link back to the Scoreboard.

Out of scope from the mockup: statistics cards, spotlight artwork, dismiss button, "View game history" and "Start new game". The copy says "saved on this device ... under Saved Games" because the app has no history feature.

Live Chromium layout check: headless Chromium (Playwright) against `vite preview` of the production build, a seeded 6-player, 5-round ended game (one very long name) at `/games/sample/summary`, at 1440x900, 768x1024, 375x812 and 375x500. At every size the h1 is 'Game Summary', focus lands on the 'Final standings' heading, page horizontal overflow is 0, and the Done link is 44px high and the page bottom is reachable by scrolling (page height 1183px at 1440 and 768, 1247px at 375, so the short 375x500 viewport scrolls rather than clips). At 1440 and 768 both tables fit their scroll regions; at 375 the Final standings region scrolls on its own (scrollWidth 361 vs clientWidth 307) and so does the Cumulative standings region (604 vs 307). No layout defect was found.

## Reset scores (TAL-20)

The Scoreboard shows a "Reset scores" button next to End Game while a game is active and has started (past Round 1 or holding a score). It opens "Reset all scores?" with focus on Cancel, stating how many scores are removed, that the game returns to Round 1, that the players stay and that it cannot be undone. Only one confirmation (End Game or Reset) is open at a time. The panel is inline: tapping outside it does not dismiss it; Escape cancels it. Cancel changes and saves nothing. Confirming saves the reset game through the auto-saving store (so the backend copy is replaced too), closes any undo notice, offers no undo and moves focus to the Round heading. A failed save shows an alert and leaves the game unchanged. An ended game has no reset.

Live Chromium layout check: headless Chromium (Playwright for Python) against `vite preview` of the production build, a seeded 3-player game on Round 2 with scores (one very long name) at `/games/g1`, at 1440x900, 768x1024, 375x812 and 375x500. At every size Reset scores opens "Reset all scores?" with focus on Cancel; a click outside and Escape leave it open; page horizontal overflow is 0; Yes, reset scores and Cancel are 44px high; the page scrolls (height 1225px at 1440, 1273px at 768, 1849px at 375) so End Game, below the open panel, is reachable at 375x812 and the short 375x500 viewport. Confirming resets, hides Reset scores and moves focus to the 'Round 1' heading at all four sizes. No layout defect was found.
## Leader highlight (TAL-26)

The Scoreboard's Live standings mark every player at rank 1 (same tie rule as TAL-18) with a "Leader" badge, a primary-colour inset border on the leader's name cell in the score table and ", leader" in the row header's accessible name. It is derived from the session on each render, so it moves as scores change or are undone. With no score entered (including straight after Reset scores) nobody is highlighted; if everyone is level after a score, everyone is a leader. Score Entry shows no highlight.

Live Chromium layout check: headless Chromium (Playwright for Python) against `vite preview` of the production build, a seeded 3-player game (one very long name) at `/games/g1`, at 1440x900, 768x1024, 375x812 and 375x500. The game was re-seeded in browser storage and reloaded for each state (no scores, one score, a higher score for another player, a tie for first, and the single-score state again as the state Undo returns to). With no scores there is no Leader badge. With one score only that player's link is named ", leader"; with a higher score for another player the highlight is on that player only; with a tie both tied players have it. Page horizontal overflow is 0 in every state at every size. The first Leader badge sits at 710-730px from the viewport top at 1440x900 and 768x1024 (after scrolling it into view), 396-416px at 375x812 and 240-260px at 375x500, so it is fully visible at all four sizes. Undo itself was covered by the jsdom tests, not driven in the browser. No layout defect was found.

## Saved Games list (TAL-22)

The Saved Games screen lists up to five stored sessions (the TAL-21 cap and intro are kept), newest first by creation date, with an unreadable game last. Each entry shows the game name, creation date, "N players", "N rounds" (rounds that hold at least one score, so a fresh game reads "0 rounds") and the Active (Round N) / Ended state. Pressing the name opens "Resume" (the Scoreboard) and "View History" (the Game Summary of an ended game, the Round Summary of the current round for an active one); pressing it again closes them, and only one entry is open at a time. An unreadable game keeps its Scoreboard link and has no options. With nothing stored, the screen shows "No saved games yet." and a "Create New Game" link to `/games/new`.

Out of scope from the mockup: the In progress / Completed sections, count chips, badges, auto-save banner, Replay setup and the header New game button.

Live Chromium layout check (re-run against the current build, with the 44px name button): headless Chromium (Playwright for Python) against `vite preview` of the production build, three seeded games (one with a very long name, opened) at `/games`, and an empty store, at 1440x900, 768x1024, 375x812 and 375x500. Page horizontal overflow is 0 at every size in both states. The name button is 44px high at 1440x900, 48px at 768x1024 and 72px at 375 (the long name wraps onto three lines instead of overflowing). With the long-named entry open, the Resume and View History buttons (44px high, side by side) sit at 286-330px from the top at 1440x900, 290-334px at 768x1024, and 326-370px at 375x812 and 375x500, so they are fully inside the viewport at every size except that at 375x500 the page is 635px tall and scrolls rather than clips. The empty-state Create New Game link is 44px high at 221-265px at every size. No layout defect was found. jest-axe checks roles and names only, not geometry.

## Resume Game (TAL-23)

Resume on the Saved Games screen opens `/games/:gameId/resume`, which shows the normal Scoreboard for the stored game. The local copy is read first; the backend copy is used only when the local one is missing or unreadable, so with both present the local copy is shown and the backend is not read. A "Session restored." notice (polite live region, Dismiss button) says whether the current round is complete, which players are still to score, or that Round 1 has not started. The resume notice itself moves no focus and opening the screen writes nothing; from TAL-36, the notice's actions focus the first unscored cell, or the **+** when the round is fully scored. The notice closes as soon as the session changes on the screen (Next Round, Reset scores, undo or any other change), leaving focus where that action puts it. An ended game opens as before, with no notice and no score entry links. Scoring after resuming uses the existing auto-saving store (local write, then background sync).

Closing the page: the sync retry also runs on `pagehide`, and the backend PUT is sent with `keepalive: true` so it can outlive the page. Limits: keepalive bodies are capped at 64KB, and some mobile browsers kill a tab without firing `pagehide`; a pending sync is then retried at the next app start, when the browser is back online, or at the next save.

Live Chromium check (headless Chromium via Playwright for Python, production build with `VITE_SYNC_API_URL` pointing at a CORS-enabled request-recording stub on another port, a seeded 3-player game with one very long name and one score): the cross-origin, preflighted `keepalive: true` PUT succeeded. Scoring a player after resuming reached the stub with the PUT, so `keepalive` stays. Note the stub was not the real FastAPI service. Layout at `/games/g1/resume`: page horizontal overflow is 0 at 1440x900, 768x1024, 375x812 and 375x500. The notice sits at 181-205px from the top at 1440x900, 171-219px at 768x1024 and 171-243px at both 375x812 and 375x500, so it is fully visible at every size.

Re-check after the notice-closing change (headless Chromium via Playwright for Python against `vite preview` of the production build, seeded 2-player game, local storage only, no backend): at 1440x900, 768x1024, 375x812 and 375x500, resuming a fully scored game and pressing Start Round 2 removed the "Session restored" notice and showed the Round 2 heading. For a mid-round game the notice sits at 153-233px from the top at 1440x900 and 768x1024 and 153-293px at 375x812 and 375x500, with page horizontal overflow 0 at every size.

## Game History Detail (TAL-24)

`/games/:gameId/history` is a read-only, round-by-round breakdown of any saved game, reached from **View History** on Saved Games. It shows one column per player (roster order), a row per round (`Round 1`..`Round N`, ascending), and a `Final total` row for an ended game or `Total so far` plus a visible "not completed" status for a game in progress. It has no inputs, no edit links, no focus move and never saves; a game missing locally may be restored from the backup through the shared restore path.

Out of scope (the approved mockup shows them): podium, charts, summary cards, print, previous/next game.

Live Chromium check: headless Chromium (Playwright for Python) against `vite preview` of the production build, with games seeded into browser storage at `/games/<id>/history`: an ended 8-player, 12-round game (one very long name), an in-progress 4-player, 5-round game, and a 3-player game with no scores, each at 1440x900, 768x1024, 375x812 and 375x500. At every size the h1 is 'Game History' and page horizontal overflow is 0. The 8-player table fits its scroll region at 1440 (1100px) and 768 (668px) and scrolls inside the region at 375 (scrollWidth 607 vs clientWidth 307); the in-progress table does the same at 375 (362 vs 307). The sticky round-label column stays at the same x position (34px) after the region is scrolled fully right and has an opaque white `bg-surface` background, so scrolled cells do not show through. The 'Back to Saved Games' link is 44px high and inside the viewport after scrolling to the bottom at all four sizes (page heights 1094px for the 8-player game at 375, so the short 375x500 viewport scrolls instead of clipping). The no-scores game shows 'No scores were entered.' at every size. No layout defect was found. Dark-palette rendering was not driven in the browser; it is covered by the computed contrast test.

## Game History list (TAL-25)

`/history` (Home → **Game History**) lists the newest completed games, up to five, newest first by creation date (a game created earlier but finished later sorts below newer ones). Each entry shows the game name, its date and every player's final total in roster order (no rank or winner), plus **View details**, which opens `/games/:gameId/history?from=history`; there its Back link reads "Back to Game History" and returns to `/history`. Opened directly, the detail view still says "Back to Saved Games". In-progress and unreadable games are skipped and never take one of the five slots; with none completed the screen says "No completed games yet." The list and detail view are read-only: no inputs, Resume, score entry or delete, and opening them writes nothing.

Out of scope: podium, charts, summary cards, previous/next game.

Live Chromium check: headless Chromium (Playwright for Python) against `vite preview` of the production build, at 1440x900, 768x1024, 375x812 and 375x500. Seeded storage: seven stored games (four completed, one with a very long name; two in progress; one unreadable), then two completed games, then none completed. Home shows the Game History button at every size. With seven stored games `/history` lists the four completed ones newest first with names and totals ("Sofia: 5", "Jane Doe: 3") and none of the in-progress or unreadable ones; with two it lists two; with none it shows the empty notice. Page horizontal overflow is 0 in every case. The first entry's View details link is 44px high, at 334-378px from the top at 1440x900 and 768x1024 and 350-394px at 375x812 and 375x500, so it is inside the viewport at every size. View details opens the detail view, whose "Back to Game History" link (44px high) returns to `/history`. Browser storage is unchanged after browsing and opening a detail view. No layout defect was found.

## Responsive layout (TAL-27)

- The Scoreboard grid uses `Grid columns="fill"`: `repeat(auto-fill, minmax(min(100%, 15rem), 1fr))`, so cards are never narrower than 15rem and a single column never overflows at 320px.
- The header row wraps (`flex-wrap gap-3`); the content well stays capped at `max-w-content` and centred.
- Score Entry actions wrap and keep their labels on one line; the "Restored from the backup copy." notice sits directly under the page heading.
- Round Summary: a player name is `min-w-0 break-words` so a very long unbreakable name wraps instead of pushing the page wider (found by the live check: 62px of horizontal overflow at 320px).

Live Chromium check: headless Chromium (Playwright for Python, `/opt/ms-playwright`) against `vite preview` of the production build with a request stub for the backup copy. Seeded: a 12-player game with 3 scored rounds and one 69-character name, a completed game, and a completed game that exists only in the backup (restored). 15 routes (Home, Create Game, Saved Games, Game History, Player Registry, Scoreboard, Resume, Add Players, Score Entry, Round Summary, Game Summary, Game History detail, restored detail, restored Game Summary, not found) at 320x568, 480x800, 375x812, 375x500, 768x1024, 1024x768, 1280x800, 1440x900, 667x375 and 844x390.

- Page horizontal overflow is 0 and no link or button lies outside the viewport (the off-screen skip link is excluded by design) on every screen at every size, after the Round Summary fix above.
- Page height equals the viewport height on every short-content screen (Home, Create Game, not found) at every size: the extra 24px is gone, so removing `pb-8` was its source. Longer screens scroll.
- Scoreboard card grid (columns / narrowest card): 320x568 1 / 288px; 480x800 1 / 448px; 375x812 and 375x500 1 / 343px; 768x1024 2 / 352px; 1024x768 3 / 315px; 1280x800 and 1440x900 4 / 276px; 667x375 2 / 302px; 844x390 3 / 255px. Every card is at least 15rem (240px).
- Score Entry "Delete Round 3 score" button is 44px high (one line) at every size.
- The "Restored from the backup copy." notice starts 181px from the top on the Game History detail and Game Summary at every size, inside the first viewport (shortest is 375px high).

## Scoreboard performance (TAL-29)

The Scoreboard updates from local state only. Confirming a score writes the game to localStorage synchronously, then the backend sync and retry run in the background without being awaited. No route uses `lazy()` or `<Suspense>`, so no screen transition shows a loading gate.

- **AC4 (the write does not block the UI thread):** the synchronous local write is kept on purpose. It keeps "Saved" truthful, lets a failed write be refused inline, and loses nothing if the tab is killed. Its cost is tested: a 12-player, 20-round game writes in under one 16 ms frame at the median over five runs. Everything slow (network, retry, pending-sync ledger) is asynchronous.
- **ScoreboardScreen:** the standings are computed once per render and shared by the standings grid and the undo-notice total.
- **Tests:** timing budgets are named in `web/src/testing/performanceBudget.ts` (`SCOREBOARD_UPDATE_BUDGET_MS = 200`). Wall-clock timing is not asserted in the suite, because it measures machine load when many test files run in parallel; the suite instead asserts that a confirm runs the standings calculation exactly once for the Scoreboard render and that the new total is in the DOM straight away. The 200 ms budget is checked in the live run below.
- **AC1 timing evidence (live, throttled):** headless Chromium (chrome-headless-shell from `/opt/ms-playwright`, driven over the Chrome DevTools Protocol from a temporary script that is not committed) against `vite preview` of the production build, with `Emulation.setCPUThrottlingRate` = 4. A 12-player game with 19 scored rounds was seeded in localStorage; on each of five rounds-20 score entries the script clicked Confirm and measured `performance.now()` from the click to the new total link being in the DOM. Times are in ms; the budget is 200 ms.

  | Viewport | Five confirm-to-total times | Median |
  | --- | --- | --- |
  | 1440x900 | 51.1 / 60.9 / 71.2 / 47.6 / 56.2 | 56.2 |
  | 768x1024 | 68.2 / 45.3 / 57.9 / 53.7 / 60.9 | 57.9 |
  | 375x812 | 55.6 / 58.5 / 61.0 / 49.6 / 76.1 | 58.5 |
  | 375x500 | 54.6 / 60.2 / 57.8 / 50.2 / 98.2 | 57.8 |

  Every median and every single run is under 200 ms. At every viewport the stored game already held the new score straight after each confirm click, no loading indicator (progressbar, `aria-busy`, "Loading" text) appeared at any step of Scoreboard to Score Entry to Scoreboard, and page horizontal overflow was 0. The page scrolls vertically at every size, including 375x500. The measurement includes up to one animation frame of polling granularity.
- **Not measured:** no real mobile device was measured. AC1's timing evidence is this 4x CPU-throttled desktop browser run, a proxy for a mid-range phone.
- **Out of scope:** when no local copy of a game exists, a brief notice shows while the backend restore runs. That is recovery, not normal play.

## Keyboard and screen-reader accessibility (TAL-28)

- Escape cancels every confirmation panel (End Game, Reset, Overwrite, Delete, Oldest-game overwrite) and returns focus to the control that opened it; outside clicks and timers never dismiss. Escape on the focused undo notice dismisses it and moves focus to the round heading.
- Focus after a failure stays on the control that was used: a failed End Game focuses End Game, a failed score delete or overwrite focuses Delete or Confirm score. Roster Remove buttons carry the shared focus ring.
- Announcements go through one persistent region. `AnnouncerProvider` (`web/src/layout/Announcer.tsx`, mounted by `AppLayout`) owns a screen-reader-only `role=status aria-live=polite aria-atomic` paragraph (`LiveRegion`) that stays in the page across route changes, so it is already there and empty when Score Entry navigates to the Scoreboard and the saved text is written. Screens speak through `<Announce message>` (score saved and undone, the resume notice, the results-saved notice); the region is emptied when the message goes away. Rendered without a provider, `Announce` falls back to its own region. On the very first page load the region and a notice that announces at once (a direct open of `/resume`) still mount in the same commit; that case relies on the screen reader treating the later text write as a change. The visible boxes have no live role, so nothing is read twice. Cross-route tests: `web/tests/keyboardReachability.test.tsx` (every enabled control takes focus, skip link first, region mounted in the layout) and `web/src/layout/Announcer.test.tsx`; each was mutation-checked (removing the provider, the clear-on-dismiss, the fallback or the skip link target turns it red).
- In read-only mode each player card is a group named "Player, total N", plus ", leader" for every tied leader, so the leader is not shown by colour alone. Entry mode keeps its "Enter score for ..., leader" link name.
- `web/tests/keyboardAndLabels.test.tsx` checks every route: named controls, none removed from the tab order, no empty alert, zero axe violations.
- Live check, re-run against the final build (the one with the layout-level `AnnouncerProvider` region, commit 527c16a; headless Chromium from `/opt/ms-playwright`, `vite preview` of the production build, seeded game, at 1440x900, 768x1024, 375x812 and 375x500; same result at all four sizes): Enter on End Game opens the panel with focus on Cancel, Escape closes it and focus returns to End Game; confirming a score by keyboard on Score Entry navigates to the Scoreboard and fills the layout's polite region with "Saved Marco's Round 1 score: 7. Total 7."; Escape on the focused Undo dismisses the notice and focus lands on the round heading; horizontal overflow is 0 at all four sizes. Real screen-reader speech was not tested.

## CSV export of game history (TAL-31)

The Game History Detail screen has an **Export CSV** button, directly under the status label, for completed, in-progress and no-score games. It downloads the game's results as a file without opening a print dialog.

- **Format:** UTF-8 with a byte order mark and CRLF line ends. The header is `Round` followed by each player's name in roster order, then one `Round N` row per round (unscored cells are empty), then a `Final total` row for an ended game or `Total so far` otherwise.
- **File name:** `<game-name-slug>-<date>.csv`, using `game` when the slug is empty and no date part when the date is unknown.
- **Client-side only:** the file is built in the browser from the game already on screen. There is no request, no storage write and no new dependency.
- **Formula guard:** a name starting with `=`, `+`, `-`, `@`, tab or carriage return gets a leading apostrophe so spreadsheets do not run it, so such a name differs from the screen. Numbers, including negatives, are written unchanged.
- **Failure:** if the browser cannot download, an alert is shown and focus stays on the button.
- **Testing:** wrap the app in `FileDownloadProvider` (`web/src/downloads/FileDownloadContext.tsx`) with a fake `FileDownload` (the port in `web/src/downloads/FileDownload.ts`). The CSV text comes from the pure `gameResultsCsv` builder in `web/src/games/gameResultsCsv.ts`.
- **Live check:** headless Chromium from `/opt/ms-playwright` against `vite preview` of the production build, with a seeded completed game whose players include `Jane, Doe` and `-Marco`, at 1440x900, 768x1024, 375x812 and 375x500 (same result at all four): the button is visible without scrolling, 44px tall (123px wide from 768 up, 343px wide at 375), at y=233, with no horizontal overflow. Tab reaches it, Enter and Space each download `friday-rummy-2026-01-05.csv`, whose text is the BOM, `Round,Sofia,"Jane, Doe",'-Marco`, `Round 1,3,-5,7`, `Round 2,11,,` and `Final total,14,-5,7` with CRLF line ends. No dialog opened and no request left the page. Enter and Space cannot be simulated in happy-dom, so that part is covered only by this live run. Real iOS Safari was not tested.

## End-to-end journeys (TAL-30)

Three journeys drive the real `App` (real router, real `window.localStorage` in happy-dom) from `web/tests/e2e/`. Run them with `npx vitest run web/tests/e2e`.

- **Marco (AC1):** create a game, add players, score three rounds, check Scoreboard totals, cancel End Game once, confirm the local save, close the browser, resume from Saved Games, end the game and read the Game Summary.
- **Sofia (AC2):** open a completed game from Saved Games, check the history detail is read-only, and Export CSV through a fake `FileDownload` (file name and full text asserted).
- **Derek (AC3):** add a player inline, confirm a case and whitespace variant reuses the stored spelling with one registry entry, and confirm the registry survives a browser close.
- **Browser close:** `closeBrowser` unmounts and clears `sessionStorage` but keeps `localStorage`; `openApp` resets modules and re-imports the app, so no in-memory state survives. It cannot catch real layout, real downloads or real storage limits.
- **CI (AC4):** `.github/workflows/ci.yml` runs the root `npm test`, the type check and the web build on pull requests and pushes to main; `release-build` needs `test` and uploads `web/dist`. There is no deploy step and no secrets. `web/tests/ciPipeline.test.ts` asserts this; the workflow itself has not been run outside GitHub.
- **Live Chromium check:** headless Chromium from `/opt/ms-playwright` driven over the Chrome DevTools Protocol from a temporary script outside the repository (not committed), against `vite preview` of the production build, at 1440x900 and 375x812 (same result at both). AC1 walked by the UI: create game, add Marco and Sofia, score three rounds (totals Marco 20, Sofia 16), one `tallyboard.game:` key stored, page reloaded, resumed from Saved Games with every round intact, End Game confirmed, Game Summary shown. AC2: the same game opened from Saved Games via View History had no input, textarea or select, and Export CSV downloaded `live-rummy-<date>.csv` with the text BOM, `Round,Marco,Sofia`, `Round 1,7,3`, `Round 2,4,8`, `Round 3,9,5` and `Final total,20,16` with CRLF line ends. Horizontal overflow was 0 on every screen. AC3 (inline add and deduplication) was not walked live; it is covered only by the happy-dom journey. Real iOS Safari was not tested.
- **Mutation checks (each reverted afterwards):** making `createAutoSavingGameSessionStore().find` return null failed both Marco journeys; removing `.toLowerCase()` from `playerNameKey` failed Derek's deduplication journey; renaming `FINAL_TOTAL_LABEL` failed Sofia's CSV journey; deleting `needs: test` from the workflow failed the release-build pipeline test.

## Score table (TAL-36)

Live standings on the Scoreboard is one table: a row per player in roster order, a column per round (Round 1, Round 2, ...) and a Total column. There is no Score Entry screen, no Begin Game button and no "Start Round N?" prompt.

- **Typing a score.** On an active game every round cell is a text input named "Player, Round N". A whole number (negative allowed) saves when the host leaves the cell or presses Enter; Enter then moves to the next player in the same round. The Total updates at once and the undo notice appears. Text that is not a whole number shows an error next to the cell and is not saved. An empty cell that was never scored stays "not scored".
- **Clearing a score.** Emptying a cell that holds a score removes it ("Cleared Sofia's Round 1 score (was 12). Total 0.") and Undo puts it back, unless the cell was scored again meanwhile.
- **Earlier rounds** are corrected the same way. Each round header links to that round's Round Summary, whose edit links open the Scoreboard with that cell focused (`?player=&round=`).
- **Next round.** Once the current round has a score, a "+" named "Start round N" in the last round header adds the next column and focuses its first cell.
- **Ended games** show the same table read-only: no inputs, no "+".
- **Confirmed players** (and renaming) show only until the first score exists, also after reload or resume. Read literally, Reset scores brings it back because no scores remain. The game name and player count always show.
- **Header** holds only the Tallyboard logo (Home); Create New Game stays on Home.
- **Layout.** The player column is sticky inside a keyboard-focusable, labelled horizontal scroll region. Inputs and the "+" are 44px tall (`min-h-11`).

Pure rule: `web/src/games/applyCellEntry.ts` (parse, record or remove, return a `ScoreChange`; `recorded` is null for a cleared cell).

Live check (headless Chromium against `vite preview` of the build; script run from a temp directory, not committed). At 1440x900, 768x1024, 375x812 and 375x500 it created a game with three players, scored two rounds with Tab/Enter and the "+", corrected a Round 1 cell, cleared a cell and undid it, reloaded (scores identical), and ended the game. Measured: input and "+" height 44px at every size; no page-level horizontal overflow; at 375px the round columns scrolled sideways (scrollLeft 92) while the player name stayed at the left edge; Confirmed players hidden after the first score; one header link.
