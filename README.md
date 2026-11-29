# Fortify

**A private, local-first desktop companion for quitting porn and masturbation compulsions.**

Fortify is for teenagers and adults. It tracks streaks, gives you tools to ride out urges, keeps an
encrypted journal, teaches the actual science, and stays entirely on your machine. No accounts, no
analytics, no network calls, no shame.

> Fortify is not a medical device. If you feel distressed, please talk to a trusted adult or a
> mental-health professional.

---

## Contents

- [What it does](#what-it-does)
- [Screens](#screens)
- [Tech stack and why](#tech-stack-and-why)
- [Project layout](#project-layout)
- [Getting started](#getting-started)
- [Building the Windows installer](#building-the-windows-installer)
- [Data model](#data-model)
- [Privacy and security model](#privacy-and-security-model)
- [Tests](#tests)
- [Design principles](#design-principles)
- [Known limitations and next steps](#known-limitations-and-next-steps)

---

## What it does

| Area | Feature |
| --- | --- |
| Streak tracker | Live counter (days / hours / minutes / seconds), best streak, total clean days, reset count, GitHub-style calendar heatmap |
| Relapse flow | Multi-select triggers + optional note, then an immediate non-judgemental reflection screen and an instant restart |
| Urge mode | Full-screen overlay: 60-second box breathing, 5/10/15-minute delay timer, focus tap game, generated calming soundscape, quick journal, your "why" note, rotating science-backed quotes |
| Journal | Mood (1-5), tags, search and filters, **encrypted at rest** |
| Gamification | XP, 10 themed levels (Spark → Legend), 20 badges, 3 rotating daily quests. No leaderboards, no social features |
| Education | 10 short science-based modules with quizzes. Teen mode gets 3 age-appropriate ones |
| Accountability partner | Offline, expiring progress code containing only numbers - never journal text |
| Statistics | Streak history, trigger breakdown, mood trend, urges survived per week, risk window, JSON/CSV export |
| Settings | PIN lock, dark/light/auto theme, daily reminder, global panic hotkey, start-with-Windows, window disguise, backup/restore, panic wipe |

## Screens

| Screen | Description |
| --- | --- |
| Home | Streak, heatmap, quests, badges, why-note, one-tap access to Urge mode |
| Journal | Editor with mood + tags, searchable history, encrypted at rest |
| Urges | Survival rate, tactic breakdown, full urge log |
| Learn | Module library, long-form reader, two-question check with explanations |
| Stats | Charts, insights, data export |
| Settings | Privacy, reminders, mode, partner sharing, data management |

---

## Tech stack and why

The brief recommended **Tauri 2 + React + SQLite**. This build uses **Electron + React + TypeScript**,
which the brief explicitly allows as a fallback ("If Tauri is too complex, fall back to Electron +
React + TypeScript with the same architecture").

**Why the fallback was used here:** the machine this was built on has no Rust toolchain and no MSVC
build tools (and no admin rights to install them), so a Tauri binary could not be compiled or
verified. Electron could be built, launched, and packaged end-to-end, so the deliverable is a
*working* Windows app rather than an unverified Rust skeleton.

The architecture is deliberately layered so a Tauri backend can be dropped in later:

```
renderer (React)  ──IPC──▶  electron main (services → repositories → SQLite)
                                  │
                                  └── electron/shared/*  ← contracts used by BOTH sides
```

Everything below `electron/shared/` (types, gamification rules, education content, copy) is renderer-
agnostic, so it can be moved verbatim into a Tauri `src-tauri` crate.

| Concern | Choice | Notes |
| --- | --- | --- |
| Shell | Electron 45 | `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` |
| UI | React 18 + TypeScript + Vite 6 | Strict mode, typed IPC surface |
| Styling | TailwindCSS 3 + Radix primitives | shadcn-style components hand-written in `src/components/ui` |
| State | Zustand (UI) + TanStack Query (data) | No global server state |
| Animation | Framer Motion | Page transitions, breathing circle, toasts |
| Charts | Recharts | Streak/mood/urge charts |
| Database | SQLite via `better-sqlite3` | Node-API prebuilt binary - no compiler needed on the target machine |
| Packaging | electron-builder 26 | NSIS `.exe` + `.msi` for Windows x64 |
| Tests | Vitest | 20 tests, including a full engine integration test |

---

## Project layout

```
fortify/
├─ electron/                     # main process
│  ├─ main.ts                    # app lifecycle, window, tray, hotkey, single-instance
│  ├─ preload.ts                 # contextBridge API (the only renderer ↔ main surface)
│  ├─ ipc.ts                     # every IPC handler
│  ├─ db/
│  │  ├─ connection.ts           # open + WAL + migration runner
│  │  ├─ migrations.ts           # ordered, append-only schema migrations
│  │  ├─ streaks.repo.ts         # users, streaks, resets, calendar
│  │  ├─ journal.repo.ts         # journal entries
│  │  ├─ urges.repo.ts           # urge events
│  │  ├─ education.repo.ts       # module progress
│  │  └─ settings.repo.ts        # key/value settings
│  ├─ services/
│  │  ├─ crypto.service.ts       # AES-256-GCM, scrypt, DPAPI key store
│  │  ├─ session.service.ts      # vault lifecycle (PIN / DPAPI), encrypt + decrypt
│  │  ├─ activity.service.ts     # every XP-awarding mutation lives here
│  │  ├─ gamification.service.ts # XP, levels, badges, daily quests
│  │  ├─ stats.service.ts        # chart + insight queries
│  │  ├─ export.service.ts       # JSON/CSV export, backup, restore, wipe
│  │  ├─ partner.service.ts      # progress codes + HTML report
│  │  ├─ notifications.service.ts# daily check-in reminder
│  │  ├─ hotkey.service.ts       # global panic shortcut
│  │  ├─ tray.service.ts         # system tray
│  │  └─ date.util.ts            # day/week helpers
│  └─ shared/                    # used by main AND renderer
│     ├─ types.ts                # the IPC contract
│     ├─ gamification.ts         # levels, badges, quests, XP values
│     ├─ education.ts            # the full course content
│     └─ copy.ts                 # quotes, trigger labels, disclaimer
├─ src/                          # renderer
│  ├─ App.tsx  main.tsx  index.css
│  ├─ components/
│  │  ├─ ui/                     # button, card, inputs, overlays, misc
│  │  ├─ layout/                 # AppShell, Sidebar, Topbar, PanicButton
│  │  └─ common/                 # empty/loading/error states, toaster
│  ├─ features/
│  │  ├─ streak/                 # heatmap, relapse dialog, reflection screen
│  │  └─ urges/                  # overlay, breathing, delay timer, game, soundscape
│  ├─ pages/                     # Home, Journal, Urges, Learn, Stats, Settings, Onboarding, LockScreen
│  ├─ hooks/queries.ts           # typed React Query hooks
│  ├─ lib/                       # cn/format helpers, icon map
│  └─ store/app.store.ts         # Zustand UI state
├─ scripts/
│  ├─ dev.mjs                    # vite dev server + electron
│  ├─ build-electron.mjs         # esbuild bundle of main + preload
│  ├─ generate-icons.mjs         # draws the PNG/ICO icons from code
│  ├─ ensure-electron.mjs        # postinstall: fetch the electron runtime
│  └─ capture-screen.ps1         # developer aid: screenshot the app window
├─ tests/                        # vitest suites
├─ docs/why-electron.md          # Tauri-parity notes and port checklist
├─ build/                        # generated icons (icon.ico, icon.png, tray.png)
├─ package.json                  # incl. electron-builder config
└─ README.md
```

---

## Getting started

Requirements: **Node.js 20+** (developed on Node 24) and Windows 10/11.

```bash
npm install          # installs deps and downloads the electron runtime
npm run dev          # vite dev server + electron with hot reload
```

Other scripts:

```bash
npm run build        # production renderer + electron bundles
npm start            # build, then run the production app
npm run typecheck    # tsc --noEmit (strict)
npm test             # vitest run
npm run package      # build + electron-builder -> release/*.exe and release/*.msi
```

### Windows installer

```bash
npm run package
```

Produces:

- `release/Fortify-1.0.0-x64.exe` - NSIS installer (per-user, optional install path, desktop +
  Start Menu shortcuts)
- `release/Fortify-1.0.0-x64.msi` - MSI installer
- `release/win-unpacked/` - the unpacked app, handy for testing

The installers are **unsigned** (no code-signing certificate is configured), so Windows SmartScreen
will warn on first run. Add a certificate to `build.win` / `CSC_LINK` to sign them.

> **Network note:** `electron-builder` downloads NSIS and the WiX toolset on first run. On locked-down
> networks you can pre-seed the cache at `%ELECTRON_BUILDER_CACHE%/<release>/<file>`.

---

## Data model

SQLite file: `%APPDATA%/Fortify/fortify.db` (WAL mode).

```sql
users(id, mode, pin_hash, pin_salt, wrapped_dek, why_note, why_updated_at, created_at, onboarded)
settings(key, value)

streaks(id, start_ts, end_ts, status, end_reason)
relapses(id, ts, triggers, note, streak_id, created_at)
journal_entries(id, ts, mood, tags, body, created_at)
urge_events(id, ts, survived, tactic, duration_sec, note)

achievements(id, unlocked_at)
education_progress(module_id, completed_at, quiz_score)
xp_events(id, ts, amount, reason, ref_id)
quests(id, quest_id, day, completed_at)
partner_shares(id, code, payload, created_at, expires_at)
schema_migrations(version, applied_at)
```

Migrations are ordered and append-only (`electron/db/migrations.ts`); never edit an applied migration,
add a new one.

---

## Privacy and security model

- **100% local.** No accounts, no analytics, no telemetry, no outbound requests. The renderer has no
  network access at all (a CSP is set on the document) and the app works with the network unplugged.
- **Encrypted at rest.** Journal bodies, reset notes and the "why" note are encrypted with
  **AES-256-GCM** before they are written. A random per-install data-encryption key (DEK) is what
  actually encrypts the data; the DEK itself is protected by either:
  - the user's **PIN** (scrypt, N=16384 → AES-GCM wrap) - the key is unrecoverable without it, or
  - **Windows DPAPI** via Electron's `safeStorage` (no PIN set) - readable only by your Windows
    account.
  Setting or removing a PIN re-wraps the same DEK, so no data is lost and nothing has to be
  re-encrypted.
- **PINs are hashed** with scrypt and verified in constant time. The PIN is never stored.
- **Window disguise.** Settings can rename the window (e.g. to "Notes") for shared computers.
- **Panic wipe.** One confirmation step deletes the database, the key file and every local backup.
- **Your data is yours.** Full JSON/CSV export from Stats or Settings; the export contains readable
  journal text because *you* asked for it.

Threat model caveats, stated honestly: this protects data at rest against someone with the file but
not your Windows session. It does not protect against malware running as you, a screen recorder, or a
compromised OS. There is no cloud copy of anything.

---

## Tests

```bash
npm test
```

- `tests/date.util.test.ts` - day/week maths
- `tests/gamification.test.ts` - level curve, quest rotation, badge integrity
- `tests/education.test.ts` - module integrity, valid quiz answers, mode filtering
- `tests/integration.test.ts` - the whole engine against a real temporary SQLite file: schema
  creation, streak maths, reset handling, **ciphertext-at-rest verification**, XP + badge awards,
  statistics, progress-code round trip, and PIN lock/unlock.

---

## Design principles

1. **Never shame the user.** A reset is data. The copy says "reset", "restart", "you are still in the
   fight" - never "failed", "dirty" or "sin". Logging a reset is framed as the most useful thing you
   can do that day.
2. **Privacy first.** Offline by default. Sharing is opt-in, minimal and expiring.
3. **Honest science.** The education content names real concepts and real researchers (Berridge's
   wanting/liking distinction, reward prediction error, habit loops, James Brown's urge surfing,
   sleep-deprivation effects on the prefrontal cortex) and explicitly labels the 90-day "reboot" as a
   community-reported pattern rather than an established clinical timeline. Brain-imaging findings are
   described as correlational, not causal.
4. **Teen mode is a different voice.** Simpler language, age-appropriate lessons, no explicit content,
   and a gentle prompt to involve a parent, teacher or counsellor.
5. **Accessible and complete.** Keyboard navigable, focus rings, ARIA labels, WCAG AA contrast,
   loading and empty states on every screen.

---

## Known limitations and next steps

- **Tauri parity.** The architecture is ready for it, but there is no `src-tauri` crate in this repo.
  Porting means: `electron/db/*` → Rust SQL layer, `electron/services/crypto.service.ts` →
  `keyring`/`argon2`, `electron/ipc.ts` → Tauri commands, and `electron/shared/*` → a shared crate.
  Everything else (the entire `src/` renderer) is reusable as-is.
- **Windows Hello** unlock is not implemented; it needs a native module. The PIN plus DPAPI covers the
  same ground.
- **Optional cloud sync** (Supabase) is not implemented. The offline progress code is the shipped
  equivalent; an opt-in cloud mode would be a separate, explicitly-enabled feature.
- **Auto-updater** is not wired up (`electron-updater` is not installed). The `blockMap` artifact is
  already produced, so adding it later is straightforward.
- **Search** in the journal filters in memory over the loaded set, which is fine for thousands of
  entries but would want FTS5 for very large journals.
- **The "90-day reboot"** is presented honestly as an anecdotal community pattern. Fortify does not
  promise a timeline.
