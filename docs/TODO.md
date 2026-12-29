# To do

## 1. Colour coverage

Done: the database of 3 Dec 2026 has a colour on 95.9% of its rows, old years included.
The `castings-from` setting only decides which yearly pages are followed for links.

## 1b. How the wiki is read (open question, 29 Dec 2026)

The text is CC BY-SA, but Fandom's Terms of Use are quoted as forbidding automated access without written
permission. Fandom publishes a database dump of the whole wiki on `Special:Statistics`. The robot should move
to that dump. See the project plan.

## 2. Speed up repeat runs

Each monthly run re-reads every casting page. The MediaWiki API can return revision ids in
batches of 50 titles (`action=query&prop=revisions`), so a committed `page → revid` cache would
let a run skip pages that have not changed, turning 30 minutes into a few. Not built yet.

## 3. Collections the yearly lists do not cover

Done, and no longer a hand-kept list: the pipeline reads every page in
`Category:Hot Wheels by Series` (about 2,240 pages — Car Culture, Boulevard, Team Transport,
Pop Culture, RLC, Forza, Fast & Furious, Formula One and the rest). Pages with a year in the
title are parsed for their own rows; pages without one are treated as index pages and only
their links are followed, so undated rows do not flood the dataset.
`data-pipeline/extra-pages.json` is now only a safety net for anything that category misses.

Worth checking after a run: the category also holds non-car product lines (1:18 scale,
"100% Hot Wheels"), which cost requests and add rows that may not belong in a die-cast
collection. If they turn out to be noise, filter them by title.

## 4. Casting codes (the code stamped under the car)

Correction to an earlier note here: the code **is** on the wiki. `insource:` search is disabled on
this wiki, which made it look absent. A plain search for `GRX20` finds `'20 Toyota GR Supra`, where
it is the **Toy #** of the car's first release — the row the wiki marks "New Model". The base tooling
keeps that code for every later release, which is why one code can cover many cars.

The pipeline now reads it that way: for each casting page, the debut row's toy number is written to
the `base` field of every row of that casting. So typing the code off the base of a car should find
it in the catalogue, not only among hand-added cars.

Still worth checking after the next run: how often the "New Model" note is actually present, and
whether the fallback (earliest year in the versions table) picks the right row. The short codes the
wiki writes as "Base code(s): T01, T03" are the small date/production codes, not this one, and are
not stored.

## Series names cut by the splitter (29 Dec 2026)

`splitSeries` in `data-pipeline/castings.mjs` keeps one digit too few when the position has two ("HW Exotics 10/10" became
"HW Exotics 1" + "0/10", about 1,600 rows). The app repairs this on load (`shared/series.js`). The robot should be fixed when it
moves to the dump; the repair can stay, it does nothing on correct rows.
