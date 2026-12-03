# Chambana

Chambana is an online puzzle hunt set in Champaign–Urbana. It starts with the wordmark on the homepage. You can follow the whole trail on a phone or a laptop, without an account. If you tap Back, you can reopen the wordmark and pick up where you left off. Reloading the page starts a fresh hunt.

## Run it locally

Use Node 24 or newer and run `npm ci` to install the dependencies. For a fresh checkout, get the opening answer from the project owner and set `CHAMBANA_OPENING_WORD` in a local `.env.local` file. The server uses it to unlock the recording. Git ignores this file, and the hunt runs without Supabase.

Run `npm run dev` and open the address printed in the terminal. Run `npm run check` to build the site, check the types and run the tests.

## The previous site

The [pre-cleanup archive](archives/pre-homepage-2026-12-03/README.md) holds the old campus activities app, including the iOS web preview and the database migrations. It includes recovery instructions. Supabase accounts, database records and user uploads are outside the snapshot.

Old page bookmarks redirect to `/`. The old API endpoints are retired.

Hostinger deploys GitHub `main` to playchambana.com.

## Photo credit

The homepage photograph is [A large lobby with a lot of chairs and tables](https://unsplash.com/photos/a-large-lobby-with-a-lot-of-chairs-and-tables-KlfJRzjaywY) by Kokia & Sawyer, used under the [Unsplash License](https://unsplash.com/license).
