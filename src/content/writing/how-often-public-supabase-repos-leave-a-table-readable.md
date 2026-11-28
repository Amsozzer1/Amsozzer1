---
title: 'How often public Supabase repos leave a table readable'
displayTitle: 'How often public Supabase repos leave a table readable by the anon key'
description: 'I sampled 1,000 public Supabase repos and replayed their migrations. Of the 777 that replayed, 18.8% had a table the anon key could read at some point.'
pubDate: 2026-10-16
tags: ['supabase', 'postgres', 'security', 'rls', 'lintel']
---

Of the 777 public Supabase repos whose migrations I could replay, 146 (18.8%) had a table anyone with the anon key could read at some point in their history. Of the 393 whose latest commit replays, 43 (10.9%) still have one. Counting the exposures still open, the median one lasted 47 days.

It started with my own code. Going through some of my older projects, I found a Supabase table with row level security off. It came in with a PR I'd mostly vibe coded, and I'd never turned RLS on for it. Anyone holding the anon key could read it, and the anon key ships in the frontend bundle. I fixed it as soon as I saw it.

To see how common that is, I replayed the migration history of 1,000 public Supabase repos into throwaway local databases and checked every table, commit by commit.

## Why this happens

A Supabase frontend talks to Postgres through PostgREST, using the anon key. Supabase's default privileges grant `anon` `SELECT`, `INSERT`, `UPDATE` and `DELETE` on new tables in `public`. Row level security is all that sits between those grants and your rows.

The dashboard's table editor turns RLS on for new tables by default. A `create table` in a migration file doesn't:

```sql
create table public.messages (
  id bigint generated always as identity primary key,
  body text not null
);
-- no "alter table public.messages enable row level security;"
-- anon can now read and write every row
```

So the same table is safe or open depending on whether you made it in the UI or in SQL.

## What I measured

**Sample.** GitHub code search for `.sql` files under `supabase/migrations/`, sliced into 8 file-size bands to get past the API's 1,000-result cap. Every band hit the cap, so the frame is the first 1,000 hits in each band: 5,865 repos. I screened them in seeded random order and kept the first 1,000 that weren't forks, templates, tutorials or Supabase's own examples, and that had at least 3 migration files and 2 commits touching them.

**Replay.** For each repo, every commit that touched the migrations or `seed.sql`, capped at 30 (first, last and evenly spaced in between). Each commit was replayed into a fresh `supabase/postgres` container with no outbound network, using the same rules `supabase db push` uses. Nothing touched a live project, and no URL was visited.

**Exposure.** A table in `public` with RLS off, on which `anon` has table-level `SELECT`. That means every row and every column is readable with the public key.

## Results

<figure class="post-figure">
<figcaption><span class="fig-label">fig. 1</span> Repos with a table the anon key could read, with 95% confidence intervals</figcaption>

|                                    | Repos      | Share | 95% CI        |
| ---------------------------------- | ---------- | ----- | ------------- |
| Exposed at any sampled commit      | 146 of 777 | 18.8% | 16.2 to 21.7% |
| Still exposed at the latest commit | 43 of 393  | 10.9% | 8.2 to 14.4%  |

</figure>

The denominators differ because not every commit replays (more on that below). 777 repos had at least one commit that replays, and 393 had a latest commit that does.

When an exposure ended, it usually wasn't a quick fix in the next commit. 67% of the ones that ended lasted more than a day and 37% more than a week. Counting exposures that are still open, the median was 47 days (Kaplan-Meier, since open ones haven't finished yet). 22 of the 75 that ended did so at the very next migration commit.

<figure class="post-figure wide duration">
<figcaption><span class="fig-label">fig. 2</span> How long exposures lasted, per repo. “Still open” is the time so far at the last commit that replays. 161 exposures in 146 repos.</figcaption>
<p class="duration-key" aria-hidden="true"><span><span class="duration-swatch duration-swatch-ended"></span>ended, 75 in all</span> <span><span class="duration-swatch"></span>still open, 86 in all</span></p>
<svg class="duration-scale" aria-hidden="true"><defs><path id="duration-tick" d="M -3 3 L 3 -3"></path></defs><line x1="0" y1="4" x2="0" y2="16"></line><line x1="33.33%" y1="4" x2="33.33%" y2="16"></line><line x1="0" y1="10" x2="33.33%" y2="10"></line><use href="#duration-tick" x="0" y="10"></use><use href="#duration-tick" x="33.33%" y="10"></use><text x="33.33%" dx="9" y="10">10 exposures</text></svg>
<ol class="duration-rows">
<li class="duration-row"><span class="duration-bin">Under 1 hour</span><span class="vh">: 8 ended, 17 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="26.67%" height="8"></rect><text x="26.67%" dx="8" y="6">8</text><rect class="duration-open" x="0.5" y="14.5" width="56.67%" height="7"></rect><text x="56.67%" dx="8" y="18">17</text></svg></li>
<li class="duration-row"><span class="duration-bin">1 hour to 1 day</span><span class="vh">: 17 ended, 11 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="56.67%" height="8"></rect><text x="56.67%" dx="8" y="6">17</text><rect class="duration-open" x="0.5" y="14.5" width="36.67%" height="7"></rect><text x="36.67%" dx="8" y="18">11</text></svg></li>
<li class="duration-row"><span class="duration-bin">1 to 7 days</span><span class="vh">: 22 ended, 8 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="73.33%" height="8"></rect><text x="73.33%" dx="8" y="6">22</text><rect class="duration-open" x="0.5" y="14.5" width="26.67%" height="7"></rect><text x="26.67%" dx="8" y="18">8</text></svg></li>
<li class="duration-row"><span class="duration-bin">7 to 30 days</span><span class="vh">: 9 ended, 12 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="30.00%" height="8"></rect><text x="30.00%" dx="8" y="6">9</text><rect class="duration-open" x="0.5" y="14.5" width="40.00%" height="7"></rect><text x="40.00%" dx="8" y="18">12</text></svg></li>
<li class="duration-row"><span class="duration-bin">30 to 90 days</span><span class="callout duration-callout" aria-hidden="true">1</span><span class="vh">: 13 ended, 17 still open. The median exposure, 47 days, falls in this bin.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="43.33%" height="8"></rect><text x="43.33%" dx="8" y="6">13</text><rect class="duration-open" x="0.5" y="14.5" width="56.67%" height="7"></rect><text x="56.67%" dx="8" y="18">17</text></svg></li>
<li class="duration-row"><span class="duration-bin">90 to 365 days</span><span class="vh">: 5 ended, 20 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="16.67%" height="8"></rect><text x="16.67%" dx="8" y="6">5</text><rect class="duration-open" x="0.5" y="14.5" width="66.67%" height="7"></rect><text x="66.67%" dx="8" y="18">20</text></svg></li>
<li class="duration-row"><span class="duration-bin">Over 1 year</span><span class="vh">: 1 ended, 1 still open.</span><svg class="duration-bars" aria-hidden="true"><rect class="duration-ended" x="0" y="2" width="3.33%" height="8"></rect><text x="3.33%" dx="8" y="6">1</text><rect class="duration-open" x="0.5" y="14.5" width="3.33%" height="7"></rect><text x="3.33%" dx="8" y="18">1</text></svg></li>
</ol>
<p class="duration-note" aria-hidden="true"><span class="callout">1</span> The median exposure, 47 days, falls in this bin.</p>
</figure>

## A few results worth a closer look

Starred repos did worse. Repos with 1 to 9 stars were exposed at their latest commit 20.3% of the time, against 8.3% for repos with no stars, and the intervals don't overlap. I wouldn't read that as cause. Starred repos tend to have longer histories, and every extra commit is another chance to add a table.

Older repos weren't safer. Repos created before 2026 were at 16.7% at their latest commit and 2026 repos at 9.5%, and that difference is within the intervals. If you wanted to pin this on AI coding tools, this data doesn't support it.

Most latest commits don't replay at all. Only 39% of repos had a latest commit that applies cleanly on a fresh database. Of the ones that fail, 69% fail because a migration refers to a table, column or function that doesn't exist yet, almost always because it was made in the dashboard.

Public reads are everywhere, and that's mostly fine. 48.6% of repos had a `SELECT` policy for `anon` with `using (true)` on a table that does have RLS on. That's how a public profile page or a blog works. Supabase's own linter skips that pattern on purpose and only flags always-true write policies, which showed up in 9.3% of repos.

## Limits

- Migrations aren't the live database. A project can turn RLS on in the dashboard without a migration. Then it looks exposed here when it isn't. The reverse happens too.
- The sample is young and small. 72% of the repos were created in 2026 and 79% have no stars. Public repos lean toward hobby, demo and portfolio projects even after filtering.
- The frame is whatever order GitHub search returns. Repos outside those 8 size bands, or past the first 1,000 hits in a band, had no chance of being picked.
- The 30-commit cap can catch an exposure's start late. I replayed 25 capped repos again with no cap (3,026 commits). No repo changed classification, and start times moved by at most about a day.

## The 43

42 of the 43 repos still exposed at their latest commit got a private note, by email, GitHub's private vulnerability reporting, or an issue asking for a security contact (with no details in it). The last one has no private contact channel and doesn't look deployed, so I left it alone. The published data replaces repo names with `repo-NNN` and table names with salted hashes, because a distinctive table name can be searched back to its repo. As of October 15, one owner has confirmed a fix.

## Checking your own project

In the dashboard, Advisors > Security flags these as "RLS disabled in public". The fix is one line per table, plus policies for whatever access the app actually needs:

```sql
alter table public.messages enable row level security;
```

To catch it before it merges, I built [Lintel](https://github.com/Amsozzer1/lintel), which replays a PR's migrations and fails the check when the PR adds a table `anon` can read:

```sh
npx @amsozzer/lintel migrations check
```

There's also a [playground](/lintel) that runs the same checks in your browser.

The method, the scripts and the anonymized data (one row per sampled commit and per exposure) are in the repo: [study/results.md](https://github.com/Amsozzer1/lintel/blob/main/study/results.md).
