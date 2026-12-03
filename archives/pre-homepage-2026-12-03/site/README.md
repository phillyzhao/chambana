# Chambana

Chambana is a web app for local challenges in Urbana–Champaign, like “Hit the Griddy at Alma.”
Members submit a private photo or video and earn points called nuts when the owner approves it.
The waitlist is public. To join, you need an access code and a verified `@illinois.edu` email address. [Open Chambana](https://playchambana.com)

## App routes

- `/app` opens the member app. Use `/app?view=desktop` for the desktop layout. Both show the same submissions, decisions, and balance.
- `/mission-admin` lets the owner edit, schedule, and publish challenges. `/mission-admin/submissions` is where the owner reviews photos and videos. Both require the private owner key.
- `/design-preview` and `/design-preview?view=desktop` open the interactive demos with sample data.

The [project handoff](handoff.md) covers current limitations. A [native iOS app](docs/ios-launch-handoff.md) is planned.

Old beta routes redirect to the previews; their auth/actions, avatar endpoint, automatic verification, and email worker remain retired.
The new member flow uses `/account/callback`, not the retired `/auth/callback`.
Legacy database/storage contents have not been deleted.
`/api/health` reports application liveness, not authenticated-flow readiness.

## Local development and checks

Use only `/Volumes/Crucial X10/Chambana` on the mounted Crucial X10 SSD; `/Users/zphil0/Chambana` is a compatibility symlink. Keep `.env.local` on the SSD and out of Git. Use Node 24 or newer.

```sh
npm run dev
npm run check
```

On the SSD, use `TURBOPACK_FILESYSTEM_CACHE=false` if ExFAT metadata interferes with caching.
Use the current sections of [hosting configuration](docs/hostinger.md) and [member configuration](docs/member-missions.md) for the real account flow, alongside the established preview gate.
Remote migrations through `202611120012` were applied at the November 12 release.
Do not rerun legacy setup, catalog replacement, or verification/import scripts to resume current work.

GitHub `main` auto-deploys to [playchambana.com](https://playchambana.com). Verify actual content after deployment propagation; a successful build alone does not establish that the hosted revision is live.

## Design and archive

- [Current preview documentation](docs/design-preview.md)
- [Design review evidence](design-qa.md)
- [Legacy beta archive and restore reference](docs/legacy-beta-archive.md)

The source archive contains no private environment files, user uploads, or database backup. Existing backend libraries, migrations, and isolated tests remain available for future product work; they do not restore the retired routes or actions.

## Shared mission library

The `/mission-admin` page adds, edits, schedules, and explicitly approves a shared Supabase catalog for the real app and both design previews. It uses a separate private owner key, never the public preview code. Delivery requires `CHAMBANA_MISSION_LIBRARY_ENABLED=true`; only approved, unarchived missions in their saved availability window appear. The 25 Urbana–Champaign starter missions are stored in the separate `mission_library` table. They do not change legacy missions or assignments. The owner approved releasing the current 25 on November 4, 2026.

See [setup, approval, scheduling, and placement](docs/mission-library.md) and [the original starter mission review](docs/mission-library-seed-review.md).
The owner-edited database catalog is the live content source; a historical seed review does not override later edits.
Migrations 0010–0012 provide the current library/member/placement flow and are already applied remotely.
