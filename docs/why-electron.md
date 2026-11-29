# Why this repo uses Electron instead of Tauri

The product brief recommended Tauri 2 and allowed an Electron fallback with the same architecture.
This codebase was built on the Electron fallback because the build machine had:

- no Rust toolchain (`cargo` / `rustup` not installed),
- no MSVC build tools (required to link a Tauri binary on Windows),
- no administrator rights to install either.

Without those, a Tauri build cannot be compiled or verified on this machine, and the deliverable
required a *working* Windows build. Electron could be built, launched, screenshotted and packaged
end-to-end, so that is what shipped.

## How close is this to Tauri?

The layering is deliberately Tauri-shaped:

| Tauri | This repo |
| --- | --- |
| `tauri::command` | `electron/ipc.ts` handlers, exposed through `electron/preload.ts` |
| `tauri::State` | `electron/services/session.service.ts` (vault + encryption) |
| `sqlx` / `rusqlite` | `electron/db/*.repo.ts` (`better-sqlite3`) |
| `serde` structs | `electron/shared/types.ts` |
| `tauri-plugin-sql` | `electron/db/connection.ts` + `migrations.ts` |
| `tauri-plugin-store` | `electron/db/settings.repo.ts` |
| `tauri-plugin-notification` | `electron/services/notifications.service.ts` |
| `tauri-plugin-global-shortcut` | `electron/services/hotkey.service.ts` |
| `tauri-plugin-autostart` | `app.setLoginItemSettings` in `electron/ipc.ts` |
| `tauri-plugin-window-*` | `BrowserWindow` options in `electron/main.ts` |

Everything in `electron/shared/` is pure TypeScript with no Node or Electron imports, so it can be
moved into a shared Rust crate (or re-exported as JSON) unchanged. The whole `src/` renderer is
platform-agnostic apart from the `window.fortify` bridge, which would become `invoke()` calls.

## Port checklist

1. `cargo new src-tauri` and add `tauri`, `tauri-plugin-sql`, `tauri-plugin-store`,
   `tauri-plugin-notification`, `tauri-plugin-global-shortcut`.
2. Move `electron/shared/types.ts` to `src-tauri/src/commands.rs` (or generate it with `ts-rs`).
3. Port the SQL in `electron/db/migrations.ts` verbatim - the schema is plain SQLite.
4. Port `electron/services/crypto.service.ts`:
   - PIN hashing: `argon2` (or keep `scrypt` via `rust-crypto`).
   - DEK protection: `keyring` crate (Windows Credential Manager) instead of DPAPI via `safeStorage`.
   - Field encryption: `aes-gcm` crate.
5. Replace `electron/preload.ts` with typed `invoke` wrappers in `src/lib/bridge.ts`.
6. Reuse the entire `src/` renderer, `tailwind.config.ts` and `vite.config.ts` unchanged.

Nothing in the product design, copy, education content or gamification rules has to change.
