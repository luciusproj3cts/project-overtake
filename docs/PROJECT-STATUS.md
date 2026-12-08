# OVERTAKE — project status and handoff

_Last updated: 2026-12-08. Written so the work can continue in a new place (Claude Projects, a new
Claude Code session, or another person) without the earlier chat history._

## 1. What OVERTAKE is

An Android app that tracks car trips in the background with GPS — "Strava for car drivers". Users
record trips, see stats, share trip cards, compare on leaderboards and talk in a community feed.
Malaysia first (English, km, km/h, `Asia/Kuala_Lumpur`). Free tiers only until launch.

The founder has no coding background; Claude builds, explains at a medium technical level, and asks
decisions as multiple-choice cards.

## 2. Key documents (upload these to the Claude Project's knowledge)

| File | What it holds |
|---|---|
| `CLAUDE.md` | How Claude must work with the founder (plan first, ask with cards, response format, never delete data without asking, 3 fix attempts then offer an alternative, sub-agent review) |
| `docs/design/v1-design.md` | Product design: features, decisions, tech stack, milestones, risks |
| `docs/design/design-system.md` | Visual design (brutalist: paper/ink/lime, 0 radius, hard shadows, uppercase display) |
| `docs/superpowers/plans/2026-11-21-part1-foundations.md` | Part 1 plan: Tasks 0–12 with tests and acceptance checks |
| `.superpowers/sdd/2026-11-21-part1-foundations/progress.md` | Task-by-task ledger: every ruling, decision and verification (git-ignored, local only — copy it in by hand) |
| `docs/PROJECT-STATUS.md` | This file |

## 3. How the work is done

- Code lives in GitHub `luciusproj3cts/project-overtake`, cloned on the founder's Windows PC at
  `%USERPROFILE%\dev\project-overtake`. App code is in `mobile/`, database in `supabase/`.
- Branch: **`feature/part1-foundations`** (all Part 1 work). `main` only has Task 0.
- Each task: Claude plans → founder approves → tests written first → code → checks
  (`npm test`, `npm run test:db`, `npm run typecheck`, `npm run lint`) → phone check by the founder
  → commit and push. One whole-branch sub-agent code review is planned at Task 12.
- Phone: Google Pixel 9a, connected by USB (`adb`). The app runs as an Expo **development build**
  (installed APK) that loads code from the PC's dev server (`npx expo start --dev-client`; when the
  phone has no Wi-Fi, `adb reverse tcp:8081 tcp:8081`). Adding a library with native code needs a
  new cloud build (`eas build -p android --profile development`, ~15–20 min + queue).
- **Important for Claude Projects:** a Claude Project (claude.ai chat) can plan, review and answer
  questions, but it cannot run commands on the PC, build the app or talk to the phone. Building and
  testing still need Claude Code (desktop app) opened in the `project-overtake` folder.

## 4. Tech stack and accounts (no secrets here)

- Expo SDK 58 (React Native 0.88, React 19.3, TypeScript), Expo Router, EAS Build, Jest + React
  Native Testing Library, ESLint + Prettier.
- Supabase project **`overtake-dev`** (ref `npklhwnolrenmkwmlowe`, Singapore, Free plan; pauses
  after ~7 days idle — restore it from the dashboard). Tables `profiles`, `cars`; storage buckets
  `car-photos`, `avatars`; Row Level Security everywhere. Auth settings are kept in
  `supabase/config.jsonc` and pushed with `supabase config push` (live = repo).
- Expo/EAS project `@lucius.proj3cts/overtake` (id `5e56553c-398c-4c0c-8f52-463f27f16260`),
  Android package `com.overtake.dev` (temporary).
- Google Cloud project `overtake`: consent screen in **Testing** mode; OAuth clients "OVERTAKE (dev)
  Pixel 9a" (Android, dev keystore SHA-1 `2F:A0:50:0B:8B:19:A3:D4:9F:F5:CE:8A:77:3A:B3:F8:FA:52:7B:5E`)
  and "OVERTAKE Supabase (web)". Client IDs are public and are in `supabase/config.jsonc`.
- Sentry and PostHog accounts exist (US region), not wired in yet (Task 11).
- **Secrets stay on the PC, never in chat or git:** database password in
  `%USERPROFILE%\overtake-secrets\supabase-db-password.txt`; app keys in `mobile/.env`; database-test
  keys (incl. the Supabase secret key) in `mobile/.env.test.local`. Both `.env` files are git-ignored.

## 5. Progress — Part 1 (Foundations)

| Task | Status | Commit(s) |
|---|---|---|
| 0 Founder setup (tools, accounts, Supabase, Google Cloud) | Done | `0134815` (main) |
| 1 App skeleton, tooling, first dev build | Done | `ece09c2`, `91d04f3` |
| 2 Design tokens, fonts, core UI components | Done | … `ffd49ec` |
| 3 Four-tab shell: DRIVE · RANKS · SOCIAL · PROFILE | Done | … `2b72a25` |
| 4 Database schema, security rules, database tests | Done | `84c9b7e` |
| 5 Supabase client, saved sign-in, routing gate (works offline) | Done | `63ddee1` |
| 6 Email sign-up / sign-in / password reset (email links) | Done* | `4cfbb55` |
| 7 Google sign-in | Done | `16eddf9` |
| 8 Photo pipeline (pick, shrink, upload, replace) | **Code done; phone check pending** | `975666a` |
| 9 Profile setup and profile tab | Not started | |
| 10 Cars (add/edit/delete, default, max 3, one photo) | Not started | |
| 11 Crash reporting (Sentry) and analytics (PostHog) | Not started | |
| 12 Part 1 acceptance + whole-branch code review | Not started | |

\* Task 6: password reset works in tests but has not been confirmed on the phone (the reset link was
opened on a laptop, which used it up). Retest by opening the reset email **on the phone**.

Latest checks (2026-12-01): 158 unit tests and 31 database tests pass; type check and lint clean;
`expo-doctor` 20/20.

### Where Task 8 stopped (resume here)

1. The Task 8 dev build **finished**: build `b3778fea-676b-46eb-9049-27ab9caf7e7d` on expo.dev
   (the local "waiting" helper lost its connection; the build itself is fine).
2. Next: install that APK on the Pixel (`adb install -r`), start the dev server, sign in, and on
   PROFILE SETUP tap the temporary **TEST PHOTO UPLOAD** button (development builds only). Pick a
   portrait photo taken with the Pixel.
3. Check in Supabase storage (`car-photos/<user id>/…jpg`): **upright**, longest side ≤ 1280 px,
   ≤ 400 KB. Also check the app's Android permissions (no microphone, no "all photos" access).
   If the photo is sideways: rotate using the picker's EXIF data (planned fallback).
4. Delete the test photo from storage (founder already approved this), then push
   `feature/part1-foundations` and record Task 8 as complete in the ledger.

## 6. Decisions made along the way (founder)

- Four tabs: DRIVE · RANKS · SOCIAL · PROFILE. Trip history is listed under START on DRIVE;
  COMMUNITY renamed SOCIAL.
- Display font: Archivo Black for now (DX Brutalist later, licence check open). Loading buttons show
  a spinner **and** the label.
- Sign-in data stored on the phone with `expo-sqlite`; Android backup of app data disabled.
- Email confirmation and reset use **links** (8-digit codes need a custom email service, not allowed
  on Supabase's free built-in email). Server password rule: 8+ characters with letters and digits.
- Google sign-in: free `@react-native-google-signin/google-signin` (uses Google's older, deprecated
  but working sign-in system; swapping later is one file). Button: our brutalist style with Google's
  official unmodified "G" tile (Google's review may require their own button style before launch).
- Photos: one per car; longest side 1280 px, ≤ 400 KB JPEG; replacing a photo deletes the old file.
- Sentry/PostHog in the US region. Old Tokyo Supabase project deleted.

## 7. Open items and things to decide later

- **Email service (custom SMTP)** before the closed test: Supabase's built-in email sends only 2
  emails/hour and only to team addresses. Also enables code-based emails (templates ready in
  `supabase/templates/`).
- **Final Android app ID** before the first Play upload (then a new Google Android OAuth client with
  the Play signing SHA-1).
- **Google consent screen** is in Testing mode: add closed testers as test users, or publish it.
- **Logo:** four draft directions on the canvas "OVERTAKE Logo Concepts"
  (claude.ai artifact `YErFEbazqa1gRbNgQnXvwe`): A Pass, B Lane change, C Ghost O, D OT block.
  Founder to pick 1–2. Needed before the closed test (512×512 Play icon, 1024×500 feature graphic,
  Android adaptive icon layers; keep the master as SVG). Trademark check before locking in.
- DX Brutalist font licence; Archivo Black fonts LICENSES.md has a Prettier formatting warning
  (cosmetic).
- Old `my.bamboo.overtake` app on the phone: founder's call whether to uninstall.
- Google Cloud free trial: do not upgrade until Maps is needed.
- Part 1 code review by a sub-agent at Task 12 (decided instead of per-task reviews).

## 8. After Part 1

Parts 2+ follow `docs/design/v1-design.md` §9 (≈12-week plan): background GPS trip tracking (the core
feature: accuracy and battery are top priorities), trip history and stats, trip cards for sharing,
leaderboards (RANKS), community feed (SOCIAL), account deletion (required by Google Play), then the
closed test and Play Store launch. Each part gets its own plan file like the Part 1 plan.
