---
title: 'Lintel playground'
description: 'Paste a Supabase migration and see what the public anon key could read. Runs entirely in your browser.'
url: 'https://amsozzer.com/lintel'
---

# Lintel playground

The page at this address is an app, not prose: a browser playground for [Lintel](https://github.com/Amsozzer1/lintel), the check that fails a pull request when it adds a Supabase table the anon key can read.

## What it does

Paste a Supabase migration and a few seed rows. The playground applies them to Postgres, runs Supabase’s linter, then reads every table as the public anon key and lists what it could read. It runs entirely in the browser tab; nothing pasted is sent anywhere.

## What it runs

- Postgres as [PGlite](https://pglite.dev), compiled to WebAssembly, in the page.
- Extensions like `pg_cron` are stubs that do nothing here.

## The CLI does more

It compares a branch against main, replays into Supabase’s real Postgres image instead of PGlite, and runs extensions for real. On a repo:

```sh
npx @amsozzer/lintel migrations check
```

Source, MIT: https://github.com/Amsozzer1/lintel. Built after the study in https://amsozzer.com/writing/how-often-public-supabase-repos-leave-a-table-readable.
