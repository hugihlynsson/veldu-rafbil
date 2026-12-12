---
name: write-car-reviews
description: Write or refresh the reviews on each car's page in modules/data/carReviews.ts, and the details they are written from in scripts/carDetails.json — including finding a car's boot and body when ev-database is blocked. Use after a car is added or its figures change, when carReviews.test.ts fails, or when asked to write, rewrite or fix a review.
---

# Writing the car reviews

Each car's page has a short review in `modules/data/carReviews.ts`, with the
questions its chat offers to start on. You write them yourself: no script
calls a model, so they cost nothing. `scripts/car-reviews.ts` gives you what
to write from — the rules in `scripts/reviewPrompt.ts`, and for each car its
figures, the gaps to its similar cars and where it stands on the list, all
worked out in code — and this skill is everything around it.

## 1. Print the brief, naming the cars

```bash
node --import ./scripts/resolve.ts scripts/car-reviews.ts <slug>…
```

Name the cars the change put out of date: each car added or whose figures
changed, each car whose entry in `similarCars.ts` was edited, and each car that
offers a changed car as similar. `npx vitest run modules/data/carReviews.test.ts`
lists the ones that are missing or stale, and a bare run prints the brief of
all of them. Past a few it only lists them; then something other than this
change put them out of date (a change to the grant does it to nearly all of
them), so say so and ask before writing them all with `--due`.

The brief prints the rules for a review and for its questions, then for each
car its figures, the review it has now and its entry with the `facts` key
filled in.

## 2. Write each review, then its questions

Read the rules in the brief and follow them: they are in Icelandic because
the review is, and they were tuned over many runs, so they win over anything
here. Write the review into the car's entry, in place of the old one or as a
new entry, then its questions from the review you wrote. Write each afresh
from its brief rather than patching the old text: the old review is there to
show what changed, and it may quote figures that no longer hold. Keep the
`facts` key exactly as printed.

The reviews are read side by side, so keep them alike in shape: some 150
words in three or four short paragraphs, the car first, then its strengths,
then what it gives up and which similar car is the better pick when, and a
short closing line. Read two or three current reviews of cars near it before
writing, for the register.

To rewrite only the questions of a review that stands, print their brief
with `--questions <slug>…`.

When they are written, run the script again with no arguments. It puts the
file in the list's order, formats it, and prints `No review is due` once
every review matches its figures and has its questions. Any run stops,
changing nothing, at an entry whose slug no car on the list has: fix a
mistyped slug, and delete the entry of a car taken off the list or renamed,
moving a renamed car's entry in `carDetails.json` to its new slug. The file
is written afresh from its entries, so a comment put in it is not kept.

## 3. If it stops for a car's details

A review is written from every car's details in `scripts/carDetails.json`:
body, segment, length, boot, frunk and battery warranty, by slug. Most were
read off ev-database. Towing is not among them: a review takes the list's own
`towing` from `newCars.ts`, which the `update-new-cars` skill sources. A car
with no entry is looked up when the script runs: first its ev-database page,
then, if that fails (ev-database answers 429 for weeks at a time), the site's
front page, which lists every car and has kept answering through the blocks.
The front page has no length or warranty, and gives boot and frunk as one
figure, kept as `cargoWithFrunk`; the prompt compares every car on the two
together. A car whose `evDatabaseUrl` changes is looked up again, as is one
that gains a link. To do that without writing any review, as when only a link
changed, run `node --import ./scripts/resolve.ts scripts/car-reviews.ts --details`.

A link that answers 404 stops the run, rather than taking the car off the list
by its id and shipping the broken link: find the right page with
`scripts/ev-database-list.ts` and fix `evDatabaseUrl` in `newCars.ts`.

A car on neither, usually one with no `evDatabaseUrl`, stops the run with
`No details for <slug>`. Write its entry by hand, then run the script again:

```json
"hongqi-ehs5-base": {
  "source": "https://electricvehicleweb.com/hongqi-ehs5/",
  "read": "2026-11-14",
  "body": "SUV",
  "segment": "D - Large",
  "length": 4750,
  "cargo": 462,
  "cargoMax": 1601,
  "frunk": 48
}
```

- **Units:** mm for length, litres for `cargo` (seats up), `cargoMax` (seats
  folded) and `frunk`. Leave out a field you could not find, rather than
  guessing or writing 0.
- **`body`** is one of ev-database's names, the keys of `bodyNames` in
  `scripts/reviewPrompt.ts` (`SUV`, `Hatchback`, `Liftback Sedan`, …), which the
  prompt puts into Icelandic. **`segment`** is the European letter and its name:
  `B - Compact`, `C - Medium`, `D - Large`, `E - Executive`.
- **`source`** is the one page you read the figures on, and `read` is today.
  A car that has an `evDatabaseUrl` gets the same in its entry, or the next
  run takes the entry for one read off another page and looks the car up
  again. `carDetails.test.ts` checks every entry's bounds, body and link.

Where to look, in order:

1. **The car's ev-database page, if there is one.** Look for it even when the
   car has no `evDatabaseUrl`, as the site may have added it since:
   `node --import ./scripts/resolve.ts scripts/ev-database-list.ts "<make> <model>"` searches the front
   page, which gives its URL. If you find one, add it to the car in
   `newCars.ts`, and the next run reads its details itself.
   While the pages answer 429 to curl, WebFetch and the browser alike,
   `WebSearch` with `allowed_domains: ["ev-database.org"]` still returns their
   figures in its snippets.
2. **fleetnews.co.uk**, which republishes ev-database's data under the same
   reference number.
3. **The maker's own specifications**: a spec-sheet PDF, the press site, or a
   country site's technical data. Iceland's importer rarely lists the boot;
   the UK, German or French sites usually do.
4. **A specialist review** (electrifying.com, carsguide, Auto Express) for
   what the maker does not give.

A variant shares the body, segment, length and boot of its siblings.

## 4. Read what you wrote

Read each new review in the diff before committing, as you would the figures:

- **Body and size.** With details missing or thin, it is easy to guess a body
  wrong ("fólksbíll eða hlaðbakur" for an SUV): say the body the brief gives.
- **Only the brief's figures.** Every number comes from the brief, never from
  memory; general knowledge of the make and the car is welcome.
- **Rewritten, not re-keyed.** Each review that was due has new paragraphs.
  Moving the new `facts` key onto the old text passes the tests, and leaves a
  review quoting prices and gaps that no longer hold.
- **No grant.** A review never mentions the rafbílastyrkur, not even that a
  car does not get it: the price is what the buyer pays.
- **Tone.** Like a knowledgeable friend, not a salesman: everyday words
  ("krókur", not "dráttargeta"), short closing lines. Never "þú" or "ég": a
  review speaks of "fólk sem vill…" or "þá sem þurfa…", never "fyrir þig sem
  vilt…" or "færðu". `carReviews.test.ts` fails on either.
- **Typos and grammar.** Read it once more for declension and agreement.
  `carReviews.test.ts` also checks each review's length, and each question's
  length and question mark.

## Keeping the details current

The details change with a model year, not between runs, so a run reads no
page for a car that has an entry. To bring the front-page entries up to their
pages (which add length, frunk and warranty), and to reread pages over a year
old:

```bash
node --import ./scripts/resolve.ts scripts/car-reviews.ts --refresh-details
```

It reads one page every 9 seconds and stops at the first 429, saving as it
goes, so it can be cut short or run again. Check with a single `curl -sI` on a
car page first, and don't run it while ev-database is blocking.
