---
name: update-new-cars
description: Refresh the car list in modules/data/newCars.ts against the sellers' current price lists — prices, new and discontinued variants, expected deliveries, seat counts — and check what ev-database has added since the last run, and which links it has replaced. Use when asked to update, sweep, or check prices or seats for one make or all of them, or what is new on ev-database and whether it is sold here.
---

# Updating the car list

The list is `modules/data/newCars.ts`: hand-written `NewCar` literals, one per
variant. Updating it means reading each importer's current price list, comparing
it with what is there, and editing the difference. `AGENTS.md` covers the
repo's conventions; the rules about a car field are comments in the module that
owns it. This file is the process, end to end.

Where each make's price list lives, and how to get at it, is in
[sources.md](sources.md). Fix that file when a URL rots or you learn a better
way in; the next run depends on it.

## What counts as one entry

- **One entry per battery/drive variant, priced at its cheapest trim.** The Kia
  EV2 has two batteries and three trims each; the list carries one entry per
  battery, at the entry trim's price. Trim ladders (Light/Air/Earth) are not
  entries. Look at how the make's existing entries are split and follow that.
  Two things fold into an existing entry instead of making a new one: a variant
  with the same battery and drive that differs only in wheel size (the Mazda
  CX-6e has a 484 km and a 468 km row for 19" and 21" wheels), and a trim that is
  only a step up in equipment.
- **A variant sold as an option package is the base plus the package.** The
  Polestar 2 "Long Range Performance" is the Long Range Dual Motor plus a
  900.000 kr. Performance package, and its price is derived that way, so when the
  base moves the variant moves with it.
- **Only 100% electric cars.** The importers' lists are full of hybrids, plug-in
  hybrids and diesel siblings of the EV. Skip them.
- **Only passenger cars, EU category M1.** Lists also mix in light commercial
  vehicles, category N1, and those are not in the list however many seats they
  have: cargo vans (Kia PV5 Cargo, Proace), crew vans with a bench behind a
  partition (VW e-Transporter L-shape, Proace Crew Cab L) and pickups, double
  cab or not (Toyota Hilux, KGM Musso EV, JAC T9 EV, Isuzu D-Max EV, Maxus
  eTerron 9). The people-carrier version of a van is M1 and is in (PV5
  Passenger, Proace Verso, eVito Tourer). The owner settled this on
  2026-11-12. A price list rarely names the category, so look it up: a van's
  people-carrier version is usually M1, a pickup is N1 unless the maker says
  otherwise, and a list that prints a price without VAT ("Verð án vsk") is
  usually selling an N1 to businesses that can reclaim it.
- **`price` is always the price before the grant, with VAT.** The site
  subtracts the grant itself, so a figure that already has it deducted gets it
  deducted twice. Lists differ in what they print, and nearly all of them label
  it:
  - **Both, labelled.** The usual case: "Verð" and "Verð með rafbílastyrk" (or
    "Verð með styrk", "Verð með 500.000 kr. styrk frá Orkusjóði"), as rows in
    Kia's lists and as columns in Audi's, Mazda's and Polestar's. Take the
    unlabelled one; the fine print sometimes says so outright ("verð án
    sérstaks styrks … er fullt verð").
  - **Only the price with the grant.** Add the grant back. Read the amount from
    `grantAmount` in `modules/data/globals.ts` rather than typing it, and check the
    sum is still under `grantPriceCeiling` beside it; a car over it gets no
    grant, so a figure labelled "með styrk" cannot belong to one.
  - **Only one figure and no label.** Toyota's and Lexus's lists print a single
    "VERÐ", and it is the pre-grant price: it equals what the list already has.
    When a list is unlabelled, compare it with the existing entry before
    deciding.
  - Van rows add a "Verð án vsk", without VAT. That is not the price either.
  - **A change of exactly the grant amount is a red flag.** It is what a row read
    from the wrong column looks like. Re-read the label before applying it.
- Price digits are real. Askja lists end in `…777`; keep them (`4_490_777`).

## The process

### 1. Scope and a baseline

Work per make. If the user named makes, do those; otherwise sweep all of them,
in alphabetical order so the diff stays readable.

Before opening a price list, pull up what the list currently says for that make
(`grep -n "make: 'Kia'" modules/data/newCars.ts`, then read the entries). You are
looking for a difference, so know the starting point. Then read the make's
cars under "Watch list" in [sources.md](sources.md).

To see which makes are worth a look first, read the "Last read" table at the
top of [sources.md](sources.md): when each make's list was last read, and the
date of the list it was read from. A make whose importer has uploaded a list
since then is worth reading; one whose newest list is the one in the table can
be skipped, and it is worth saying so in the report. The upload date of an
issuu document comes from `scripts/issuu-pages.sh`, a Hekla PDF's from its
`Last-Modified` header, and dated filenames (Polestar, Volvo) carry their own.

Git history cannot stand in for the table. `git log -S"make: 'Kia'"` moves
only when a car of the make is added or removed, never on a price edit, and
no commit at all records a list read that changed nothing.

**Update the table for every make you read, changed or not**, in the same
commit as the data. A row left behind makes the next sweep read that list
again, or worse, skip one that has moved.

### 2. Get the current price list

Follow [sources.md](sources.md) for the make. Prefer text to images wherever
the source has any: digits come out exactly, where a page image can be misread.
The shapes you will meet, best first:

- **An iPaper flipbook** (Toyota and Lexus). The page's HTML carries the text of
  every page. `scripts/ipaper-text.py <url>` prints it, one line per page. No
  browser is needed, and the `?page=N` in the URL changes nothing.
- **A PDF at a URL.** Download it into the scratchpad. On a Mac,
  `scripts/pdf.swift` reads it without installing anything; compile it once
  with `swiftc -O scripts/pdf.swift -o <scratchpad>/pdf` (running the source
  directly recompiles every time and takes half a minute).
  - `pdf text <pdf>` prints the text layer. Audi's and Polestar's price tables
    are in it as one line per model.
  - Some PDFs keep the price table as an image, so it is missing from the text
    (Mazda's). Use `pdf pages <pdf> <dir> [scale]` to render JPEGs for the Read
    tool. Where the content is small on a large sheet, render at scale 5 and
    crop the table with `sips` to read the digits.
  - Without a Mac, `pdftotext` and `pdftoppm` from poppler do the same.
- **An issuu flipbook.** Issuu has no text layer, only page images.
  `scripts/issuu-pages.sh <doc url> <dir>` downloads every page as a JPEG; read
  those with the Read tool. A price list is one or two pages, and page 1 carries
  the price table with the headline specs. Read page 2 only for the figures
  page 1 lacks.
  The script also prints the upload date taken from the document id. **That
  date, not the date on the publisher's listing, says how fresh the list is.**
  Importers re-upload over the same document, and the listing keeps the date of
  the first publish (an EV2 list listed in April was uploaded in September).
- **A JS-rendered page or a blocked one** (Audi and Tesla answer 403 to WebFetch
  and curl). Use the built-in browser: `get_page_text` for prices printed on
  the page, `javascript_exec` to pull link `href`s. The browser pane must be
  showing for screenshots to work. Look for what the page links to before
  reading the page itself; Audi's page is a shell around PDFs that plain curl
  can fetch.

Read the price table and the spec page of a brochure, not the equipment lists.
`seats` is the exception: a third row is usually an option, so the options and
equipment rows are where its figure lives. See "Seats" under Compare.

### 3. Compare

Read a list for what it sells now, not only for the entries it confirms. A
list newer than the last read may describe cars the entries no longer quite
match: a facelift with new figures, or a body style, battery or trim that
was not sold before. A sweep that sets out to tick off each entry will match
a row to the nearest one and move on. So hold the matching loosely. Where a
row's name, trims or figures don't sit quite right against the entry, or a
price on the list belongs to no entry (the Q4 Sportback was a second column
beside the SUV's for weeks), weigh a new version or a new variant before
calling it a match or a rounding. Say in the report what you weighed, even
when the answer was no.

For each electric variant in the list, sort it into one of:

| Finding                       | Action                                                       |
| ----------------------------- | ------------------------------------------------------------ |
| Price changed                 | Edit `price`                                                 |
| Variant in the list, not here | Add it (see below)                                           |
| Announced here, but no price  | Add it as expected, at an estimate (see below)               |
| Variant here, not in the list | Investigate before removing                                  |
| Now shipping                  | Delete `expectedDelivery`                                    |
| Delivery date changed         | Edit `expectedDelivery`                                      |
| Spec really changed           | Edit — new model year, bigger battery, not a rounding change |
| A new version on sale         | Edit its figures and set `version` (see below)               |
| Seat option added or dropped  | Edit `seats` (see below)                                     |
| Estimated price now listed    | Replace the estimate with the list price                     |

**An expected car's price may be an estimate.** The site calls every expected
car's price an estimate (the card, the advisor, `/api/cars` and `llms.txt`), but
nothing in the data says whether it is the importer's figure or one worked out
under "Estimating a price". So read the price of every car with
`expectedDelivery` off the list rather than assuming it is current, and say in
the report which estimates were replaced.

**Removing a car.** A car missing from a price list is not proof it is gone —
lists get split, renamed and sometimes just not uploaded. A car already marked
`deprecated` is gone on purpose, so its absence is not a finding. Remove one
only when the importer's own site or list says it is discontinued; otherwise
leave it and flag it in the report. Removing a car also means deleting its photo in
`public/images/`: a test fails on photos no car uses.

**Specs on existing cars.** The brochures round differently from ev-database,
which the existing numbers appear to follow (the EV2 entry has 8.5 s and 30 min
where the brochure says 8.6 s and 29 min). Do not overwrite a spec because the
brochure differs in the last digit. Change it when the car itself changed,
and where the list is ahead of the entry, see "A list that beats the car"
below before calling it rounding.

**A new version of a car is news, and `version` says so.** When the seller
starts selling a facelift or a new version of a car already in the list — a
new battery, a new ev-database page that calls the old one its predecessor, a
list that says "endurhlaðinn" or "ný útgáfa" — keep the entry, its slug and
its price history, update its figures and photo, and set `version` to its
model year, as `'2026'`, or change the one it has. The change log then tells
it as "Ný útgáfa" on `/uppfaerslur` and on the car's page. Set it in the same
branch as the new figures, and only then: a correction, a range the lower-of-two
rule moved, a seat count confirmed, or a link moved to a newer ev-database
page for what the seller already sold (see "New on ev-database") is not a new
version, and setting `version` on a car that has not changed announces one.
Never set it on cars to fill it in, and never take it off unless it was set
in error, as on the three Teslas of 2026-12-11, along with its entry in the
change log. The XPENG G6 facelift of 2026-12 is the
first.

Where the seller has both for a while, the new version can go in as an entry
of its own beside the old one. Once the old one is gone, merge them rather than
marking it `deprecated`: delete its entry and photos, set `version` on the new
one, and point the old slug at the new in `movedSlugs.ts`. The change log then
gives the new one the old one's history, and keeps what was told of it in the
meantime to the news. The Volvo EX40 and EC40 P8 AWD went this way.

**A list that beats the car is a lead, not rounding.** Where a list prints
more range or more power than the entry has, look for a newer ev-database
page for the car before putting it down to the lower-of-two rule under
"Range" below, or to a brochure rounding differently.
`node --import ./scripts/resolve.ts scripts/ev-database-list.ts "<make> <model>"`
prints each page on ev-database's front page with the dates it was sold,
though not its power or range, so read those on the page itself. The front
page can lag a car just on sale, so where it shows only the old page, search
too, as under "Specs come from ev-database" below. The lower-of-two rule holds
only against the page for the same version. Set against the old car's page, a facelift's figures look
like a brochure rounding high. The Q4 kept the pre-facelift 210 kW and
488 km until 2026-12-06, though Hekla's list of 2026-11-19 printed 220 kW
and 543 km, because the sweep of 2026-11-26 read the gap as the rule.

**Seats are the field a brochure will mislead you on.** `seats` is the most the
model can be ordered with in Iceland, paid options included — the AGENTS.md rule
says why. Two things follow from that, and both cut against the habits above:

- **The options list is the source, not the spec page.** A spec page prints the
  seat count of the trim it describes, which is the five-seat one whenever the
  third row costs extra. The figure you want is in the options, the equipment
  rows, or a "7 sæti" line item with a price beside it. This is the only field
  worth opening those rows for.
- **ev-database is European, and the rule is Icelandic.** Its Seats field
  describes the configuration sold somewhere, not the one this importer will
  order. Use it to learn that an option exists, then confirm from the Icelandic
  list that it is offered here. A car that is a seven-seater abroad and a
  five-seater here is a `5`, and getting that backwards is the bug the
  assistant's system prompt used to carry a hand-written line about.

When the list neither confirms nor denies a third row, leave the number alone
and put the car under **Doubtful** in the report. The seat counts now in the
data were taken from model knowledge rather than from price lists — the sweep
that reads a make's list is the first chance to check them, so say in the report
which ones you confirmed, not only which ones you changed.

**Range is the exception, and it follows a rule.** `range` is the lower of the
two WLTP figures, the brochure's and ev-database's. Expect it to move often: the
first sweep changed eleven, by 1 to 31 km (Polestar 3 610 → 628, Toyota bZ4X
Touring 591 → 560). Read ev-database's headline figure (TEL, the one listed
first) for its side; its page shows a second, lower rating (TEH), which is not
what the rule refers to. Say in the report which range changes you made, so the
owner can look them over.

Tesla is the one make that takes its own figure instead: each trim's
"Vottuð drægni (WLTP)" on its design page, at the default wheels, in place of
the lower of the two. The owner asked for it on 2026-11-10.

ev-database answers 429 after some 200 page reads in a row, and stays
blocked for a while. Read only the pages of cars whose list you read, one at
a time. If a 429 comes back, stop reading pages: keep the ranges those cars
already have and list them under **Not checked**. Its front page,
`https://ev-database.org/`, still loads under the block, but the range it
prints is the site's real-world estimate, not WLTP, so it cannot stand in. The
rest of what it lists still helps add a car, as "Adding a car" below says.

The brochure side only exists for a make whose list you read this run. A car you
did not read a list for keeps the range it has.

### 4. Adding a car

A `NewCar` literal goes in with its make — the list is roughly alphabetical by
make, then model. The fields that are easy to get wrong:

- **`price`** in ISK with numeric separators, `9_990_000`. The list price,
  before the grant, per "What counts as one entry" above.
- **`seats` is the most the model can be ordered with here, paid options
  included.** A third row that costs extra still counts, so a Mercedes GLB sold
  with an optional third row is a `7`. This is the one field that does not
  describe the trim the entry is priced at: someone filtering for seven seats
  wants every car that _can_ carry seven. A configuration Iceland never gets
  does not count, so read the Icelandic list, not the international brochure.
- **`towing` is the maker's braked-trailer figure in kg**, for that variant:
  it often differs by motor, so a sibling's figure is no source. `0` is for a
  car the maker approves to tow nothing — its spec sheet says "no towing", or
  the towbar it offers is for a bike carrier only. `null` is for a car whose
  figure you could not find, and the page then says "Óþekkt" rather than "Enginn
  krókur". ev-database's front-page list reads `0` for "no data" as well as for
  "no towbar", so confirm a `0` on the car's page or the maker's spec sheet
  (the UK, German or French sites usually give towing; Icelandic importers
  rarely do), and when ev-database and the maker disagree, take the maker's.
- **`groundClearance` is in mm, from the maker, and `null` where you could
  not find it**, which the car's page shows as „Veghæð óþekkt“ rather than
  guess. Nothing but the car's page reads it yet. Take the highest the car
  can be raised, options included, and add `adjustable: true` when that is
  an air-suspension level rather than its fixed height. ev-database has no
  figure. Prefer the unladen one where a sheet gives both, and a variant on
  different springs or wheels may differ from its siblings. Where it has been
  found:
  - Most makers' spec tables are drawn by script and are not in the page's
    HTML. Look for the PDF instead: a brochure or a technical data sheet.
  - Skoda: the "Technical data" page of each model's press kit on
    `www.skoda-storyboard.com` links a PDF on its CDN. The same path under
    `www.skoda-storyboard.com/direct-download/` serves it too. Its
    "Clearance (at kerb weight)" row spans the columns it is shared by, so
    read a figure against the version headings by position. A figure in
    `{braces}` is the other body, such as the 7-seat Peaq. The sheet can be
    older than the newest versions: the 85x was missing from the Elroq's.
    Škoda Germany's press site has a sheet per version, with „Bodenfreiheit
    (bei Leergewicht)“, at `www.skoda-media.de/model_motor/genpdf/<id>/full`.
    The ids run in sequence within a model year, so step through the
    neighbours of one you know (the 2027 Elroq is 27714–27723, the 85x 27719).
  - Leapmotor: the brochure PDF linked from each model's page on
    `www.leapmotor.net`, under "Ground Clearance (mm)". It names its own
    trims, not the ones sold here, but each sheet so far has one figure for
    every trim, AWD and range extender included, so that figure is the
    body's and goes on every version.
  - Start with the Icelandic importer's page for the car, its `sellerUrl`,
    and the PDFs it links. Search the text for "veghæð", "hæð frá jörðu" and
    "hæð undir lægsta punkt" as well as "ground clearance". Some put it in a
    spec table (byd.is, "Veghæð (mm)"), some in prose ("21 cm" on
    subaru.is, "18,1 cm" on renault.is, "16 cm" on peugeot.is), and
    toyota.is in its brochure PDF ("Lágmarkshæð frá jörðu"). Take any of
    these as the maker's figure. The price sheets and brochures byd.is links
    on `cdn.sanity.io` and `vatt.is` give no clearance for the cars without
    a table, the Dolphin, Atto 3 Evo and Sealion 7. BYD's Thai distributor
    does, as "Ground Clearance Unladen (mm)", on
    `reverautomotive.com/en/model/<model>/tech-spec`. Its Atto 3 is the
    older front-wheel-drive car, not the Evo.
  - The importers' pages for Mercedes-Benz, Lexus, Hyundai, Nissan, Mini,
    Land Rover, Fiat, GWM and Suzuki gave no figure.
  - Volkswagen: Hekla's price lists, `hekla.is/static/files/efni/verdlistar/vw/<model>.pdf`,
    give „Veghæð (mm)“ for the ID.3 only. Of the press kits on
    `volkswagen-newsroom.com` (the „Publikationen“, under `/download`),
    only the ID. Cross's technical data has „Bodenfreiheit“ (the ID.3 GTI
    media workshop's has none). Search there in German; the English search
    finds nothing.
  - Mercedes-Benz gives none in Europe or the US: not in the "All technical data" panel on
    mercedes-benz.co.uk, nor in its press releases, nor on mbusa.com, which
    says only that the air suspension raises the car "up to an inch". Mercedes Japan's spec
    PDFs do give it; see the Japanese bullet below.
  - Kia publishes no clearance in Europe: not in the UK digital brochures,
    the Belgian brochure PDFs or the kia.com/sk spec pages, and its press
    site offers only zip packages. Kia Australia's brochures do, as "Minimum
    Ground Clearance (mm)", per version:
    `kia.com/content/dam/kwcms/au/en/images/pdf/<model>/kia-<model>-brochure.pdf`.
    Match the version by battery and drive. Its EV4 is the Fastback (4,730
    mm long) and its PV5 the Cargo, and it sells no EV2, so those have none.
    Nissan, Toyota and BYD give no clearance in the HTML of their UK or EU
    spec pages either.
  - Nissan: the UK brochures linked from `nissan.co.uk/vehicles/brochures.html`
    do, under technical specifications. They are on
    `www-europe.nissan-cdn.net`, which refuses reads from other sites, so
    open a page there first and fetch the PDF from it. The UK sells only
    the 2WD Ariya, and no other market's brochure turned up for the
    e-4ORCE. nissan.is links only an old issuu price list.
  - MG publishes no clearance in Europe: not in the UK or Dutch brochures
    and price lists on `media.mgmotor.eu` (behind Cloudflare, which blocks
    the browser but lets curl through). MG Australia's brochures give
    "Running Clearance (mm)", linked from `mgmotor.com.au/vehicles/<model>`
    as `/brochures/<MODEL>_<year>.pdf`. Match the version by battery.
  - XPENG gives none for the G6 anywhere found: not the Australian model
    pages, XPENG Malaysia's spec PDFs, the configuration tables on
    `xiaopeng.com/<model>/configuration.html` in China, or the dimension
    tables of the European and Hong Kong owner's manuals. See below for
    where the L03, X9 and G9L have one.
  - Tesla, Volvo, BMW, Porsche and Audi refuse automated requests, so they
    need a person or a real browser. Do not work around that. In a browser:
    - Tesla: the spec table on `tesla.com/is_is/modely` and `/model3`
      („Veghæð“), one tab per trim, also in the page's JSON.
    - Volvo: the Icelandic price list of each model gives „Veghæð“, and
      „hækkanleg í“ for air suspension; use it. Each model's "Car
      dimensions" support article is the fallback, but it measures at kerb
      weight plus one person, 6 mm lower on the EX30, EX40 and EC40:
      `volvocars.com/uk/support/car/<model>/article/0ed816eed33d98cac0a8cc377bc12bc7-e6a7973b2bf222b2c0a8b09757c97ec8-8664b2fa77a7e089c0a8296870d1a409/`.
    - BMW: the specifications PDF attached to each model's article on
      `newsroom.bmwgroup.com`, "Ground clearance, empty" or "(unladen)".
      Its search is poor; list a model's articles by tag instead,
      `newsroom.bmwgroup.com/global/?h=1&t=<model>` (`t=iX3`, `t=i4`), and
      `/emea/?h=1&t=<model>` for BMW UK's. It rate-limits quick requests.
      The PDFs under `/download/` are plain files that curl fetches; some,
      like the i4's, are text drawn as images and need rendering to read.
      The i4's sheet, "valid as of July 2024", gives 125 mm for the xDrive40
      and the M50, the M60's predecessor. No sheet was found for the new i3,
      the iX1 eDrive20 or the iX3 40, globally or on BMW UK's; the 3 Series
      technical data of October 2026, which covers both i3s, has no
      clearance row. MINI has its
      sheets there too: search for "Technical specifications of the MINI"
      and read "Ground clearance (curb weight)".
    - Porsche: each model page on `porsche.com/international/models/` gives
      every suspension level; the highest is the one to use.
    - Audi's technical data sheets on `uploads.audi.com` have no clearance.
      Nor does Audi Australia's e-tron GT specification guide, which covers
      only the S and RS; it sells no A6 e-tron.
  - Polestar: `polestar.com/is-is/<model>/specifications/` gives front and
    rear; take the lower.
  - renault.co.uk's specifications pages have a "Ground clearance" row, but
    its Scenic page gives the wrong length, so check a row against renault.is.
  - Peugeot's price list PDF on peugeot.is gives „Veghæð“.
    For the e-Traveller, Peugeot Norway's price list does („Bakkeklaring“),
    linked from `peugeot.no/nyttige-lenker/last-ned-prislister.html`.
    peugeot.no refuses curl, so fetch it from a page there in a browser.
    Citroën Norway's price lists, on the same path at citroen.no, give
    „Bakkeklaring“ in cm, with the values printed apart from their labels.
    Fiat Norway's do for the 600e, not the 500e. Its links under
    `fiat.no/modeller/<model>/…prisliste…` serve the PDF as a download, so
    fetch them from a page there rather than opening them.
    Jeep Norway's Avenger price list, linked from
    `jeep.com/no/modeller/jeep-avenger/elektrisk.html`, gives it in mm.
  - Other Norwegian importers' price lists give „Bakkeklaring“ too:
    - Volkswagen: the „tekniske data“ PDFs linked from
      `volkswagen.no/no/kjope-bil/prisliste.html`. The ID. Polo's gives one
      figure, 147, for every version but the GTI, 37 kWh and 52 kWh alike,
      and its towing per battery. The ID.3 Neo's row reads
      „Bakkeklaring, mm 15“, most likely centimetres under a mm label (the
      ID.4's sheet gives „cm 15,6“); the ID.3 GTI is not sold there.
    - Kia: `kia.no/prislister`, PDFs on `media.crystallize.com`. Some rows
      give more than one figure, such as the PV5's lowest point and the
      battery's; take the first.
    - Nissan: `nissan.no/biler/brosjyrer.html`, PDFs on
      `www-europe.nissan-cdn.net`, per version.
    - Toyota and Lexus: `forhandler.toyota.no/pdf/<model>` and
      `forhandler.lexus.no/pdf/<model>`, named as on `toyota.no/brosjyrer`.
      None for the Proace or the Lexus ES and TZ.
    - None from Skoda, Hyundai (only the STARIA's manual), Mercedes or
      Renault Norway.
  - Mazda Europe's press kits on mynewsdesk (Word files) give it under
    technical specifications. Suzuki UK's model page has it in its spec data.
  - jac.is gives „Veghæð (mm)“. byd.is lists „Minimum ground clearance at
    full load“ among the Atto 3 Evo's equipment, the only figure for it.
    GWM Germany's ORA 03 price list gives it unladen for both batteries.
  - Hongqi publishes none.
  - Ford: the price list PDF linked from each car's page on ford.is gives
    „Veghæð mm“ under „Helstu mál“. The PDFs are on `assets.mango.is` and
    `skjol.ford.is`.
  - Hyundai: the IONIQ 9's page on `hyundai.com/eu/en/models/` gives one
    ("Minimum ground clearance"), and so does the IONIQ 3's EU brochure,
    linked from its technical data page on `dmassets.hyundai.com`. Open
    those brochures with `fetch`, not by navigating: the server sends them
    as downloads. The other EU brochures have none, but Hyundai Australia's
    specification sheets do, under `hyundai.com/content/dam/hyundai/au/`
    (INSTER, IONIQ 5, Kona Electric). No sheet was found for the STARIA
    Electric.
  - Lexus: the technical specifications PDFs on `media.lexus.co.uk`
    ("Min. ground clearance"), found by searching the site's PDFs by name,
    such as `251017-RZ-tech-specs.pdf`. Its brochure on
    `kynningarefni.toyota.is` gives none, and no sheet had been published
    for the new ES or the TZ by November 2026. Nor do the ES and TZ
    releases on `newsroom.lexus.eu`, or the 2027 ES 350e/500e
    specifications PDF on `pressroom.lexus.com` (inches, no clearance row).
    That site's TZ PDF link returned 403. Its PDFs on
    `lexus-cms-media.s3…amazonaws.com` refuse curl and come only as
    browser downloads, so a person has to save them.
  - Range Rover: the PDF the UK configurator makes of a build gives „Ground
    clearance – standard“ and „– off road“ ride heights. curl fetches it from
    `pdfgen.config.rangerover.com/lr/en_gb/<model>_<year>/4d785/<build>/landrover.pdf`,
    with the model, year and build codes from the configurator's URL once a
    version is picked on `rangerover.com/en-gb/build-your-own/`: `l460_k27`
    is the Range Rover and `l461_k27` the Sport, and builds such as
    `a-ab_a-ev-550_a-swb_e` or `a-se_a-ev-450_a-swb_e`. The Range Rover
    Electric gives 201 and 262 for the EV450 and EV550, the Sport Electric
    202 and 263; the UK sells the Sport only as the 550, which the 450 takes
    too. The landrover.is pages and price lists, and Land Rover UK's
    technical specification PDFs on `landrover.co.uk/content/dam/lrdx/`,
    give no raised height.
  - Hyundai Germany's price lists give „Bodenfreiheit (mm)“:
    `hyundai.com/de/de/preislisten/<model>.html` serves the PDF itself, which
    curl fetches (the STARIA Elektro's gives 186).
  - renault.fr's `comparateur-specifications.html` page for each model gives
    „garde au sol en charge“ in its page JSON, and it matches the figures
    used for the R4 and R5. Its Scenic gives 121 with the right length,
    4,470 mm, unlike renault.co.uk's.
  - Danish Stellantis price lists give „Bakkeklaring mm“ (the Fiat 600e's
    „Kundeprisliste“), but none was found for the 500e or the
    e-Rifter. Fiat's UK price and specification guide gives none.
  - Toyota UK's media site has Word spec sheets on `cdn.uc.assets.prezly.com`
    ("Specification Sheet_Proace_TP_DPL"). The Proace and Verso's gives
    "150 / 175" without and with the rough road option for every powertrain,
    electric included; the Proace Verso takes the standard 150, by
    choice, not the option's 175. The Proace City's lists five powertrains but four
    clearance figures, so the electric's cannot be told apart.
  - The Proace City Verso and the e-Rifter take the 155 mm of their
    Stellantis twin, from Citroën Norway's ë-Berlingo price list
    („Bakkeklaring 15,5 cm“, one figure for both lengths). citroen.no's
    PDFs, unlike its pages, answer curl. Peugeot Norway sells no Rifter.
  - XPENG France's G9 price sheet on `s-cdn.xpeng.com` gives „Garde au sol
    en pleine charge 145 (±50 mm avec suspension pneumatique)“.
  - Audi's media centre gives the Q4 e-tron "approximately 18 centimeters",
    but Audi Japan measures it at 165 mm (150 with S line); we use 165.
  - Audi Norway's price lists describe the suspensions in „Understell og
    bremser“, under „bakkeklaring“. audi.no refuses curl, but the same files
    are on `media.audi.com/is/content/audi/country/no/assets/prislister/Prisliste-Audi-<model>.pdf`
    (`Q6-etron`, `A6-etron`, `e-tron-GT`, `A2-etron`). The Q6's gives 184 mm
    on the standard comfort suspension, and the air suspension's normal
    level 28 mm lower with a raised mode of +45, so 201 adjustable for the
    Q6, the Sportback and the SQ6. The A6 and e-tron GT lists give only the
    offsets (+20 raised) without a base, and the A2's nothing.
  - The Lexus TZ takes evkx.net's 203 mm, for every version, as an
    exception: no Lexus sheet had it by November 2026 (cars-data.com says
    200). Replace it once `lexus.jp` or `media.lexus.co.uk` publishes one.
  - Estimates stand in, as exceptions, where no maker figure was found by
    November 2026: evkx.net's 114 for the Fiat 500e, 155 for the Hongqi
    EHS5 and 255 adjustable for the EHS7 Premium
    (its air suspension's highest; 168 on coil springs). Replace each with
    the maker's once found.
  - Japanese spec tables always have „最低地上高“ (minimum ground clearance),
    unladen, often as „社内測定値“ (the maker's own measurement). Where Japan
    sells the car, look there first. Most of these PDFs are images or have
    undecodable fonts, so OCR them (macOS Vision does Japanese) and read the
    row against the column headings:
    - Mercedes-Benz: the „DI“ (Data Information) PDF per model, listed on
      `mercedes-benz.co.jp/passengercars/cars-guide/catalogues.html` under
      `/content/dam/japan/passengercars/Model/catalog/`. Gives the EQE SUV,
      EQS SUV, EQS, electric GLC, CLA and CLA Shooting Brake, and G 580. A
      figure in brackets is with the option its footnote names (the CLA's
      135 is with the AMG Line package). The dealer Yanase
      (`yanase.co.jp/mercedes-benz/<model>/`) mirrors older ones.
      Japan rarely sells our exact versions. Where every listed version of
      a model shares one figure, we used it for ours too (EQS 580, EQS SUV
      580, GLC 400, CLA 350, EQA 300). Where Japan's version has AIRMATIC
      as standard, its figure is the normal level, so add the raise and
      mark it adjustable. The EQS and EQS SUV raise up to 25 mm, below
      about 80 km/h, giving 165 and 200. The sources are auto motor und
      sport quoting the EQS press kit
      (`auto-motor-und-sport.de/news/mercedes-eqs-2020-infos-elektrische-s-klasse/`)
      and the EQS SUV release
      (`automotiveworld.com/news-releases/the-eqs-suv-redefined-suv-luxury/`).
      Both are our sums, not figures Mercedes prints, so check them if a
      sheet ever gives the raised level. The EQE SUV's AIRMATIC is optional
      and raises up to 30 mm, but the DI does not say whether its 160 is on
      air or steel springs, so it keeps 160; if it is on air, it is 190 and
      adjustable. The electric GLC's press kit gives no raise, so it keeps
      the DI figure. BMW's iX1 eDrive20 likewise takes the xDrive30's 170,
      and the iX3 40 the 50 xDrive's 176. In November 2026 Japan sold no
      electric C, GLA, GLB, AMG GT 4-door, VLE, EQV, EQT or eVito, and of
      the electric CLA only the 200 and 250+, not the AMG 45, so those have
      none. The site answers curl with 403; read its pages in a browser.
    - BMW: the „主要諸元“ price lists on
      `bmw.co.jp/content/dam/bmw/marketJP/bmw_co_jp/pdf/all-models/`, e.g.
      `iX3_EPL_202603V2`, listed on `bmw.co.jp/ja/footer/contact/brochure.html`.
      Their iX3 50 figure matches the newsroom's. The November 2026 list
      still sells only the 50, and no new i3 yet.
    - Audi: the „Product Information“ PDF linked from each model's
      `productinfo.audi.co.jp/models/<model>/specifications/` page. Only the
      Q4's has the row („社内参考値“), and only for the rear-drive 45.
    - Lexus: `lexus.jp/models/<model>/pdf/specificationslist.pdf`. The ES
      500e and 350e share 145; the TZ had no sheet in November 2026.
    - Fiat Japan's 500e catalogue has no row.
  - Web search finds aggregators such as evkx.net first. Their figures are
    estimates or unsourced; use them only to know what to look for.
  - XPENG's model and spec pages give none in any market checked (is, se,
    ae and Australia's shop). Its pressroom on `xpeng.com/pressroom/news/`
    does in places: the Danish G9L release gives „Maksimal frihøjde: 216
    mm“ on its standard air suspension, and the Norwegian X9 launch release
    (June 2025) „Bakkeklaringen kan justeres helt opp til 22 cm“. The G6,
    G9 and L03 releases give none.
  - XPENG's Dutch configurator, `store.xpeng.com/nl/configurator/<model>`,
    gives „Bodemvrijheid, beladen (mm)“ in the spec text in its page HTML:
    143 for every L03, and 176 for the G9L, whose raised 216 is used. Its
    G6 and X9 pages, and the other markets' configurators, have none.
  - smart: the specifications pages on `uk.smart.com/en/models/hashtag-<one|three|five>/specifications/`
    give "Ground Clearance curb 0/5" per trim; take the first, the unladen
    one. The UK sells no Pulse #1 or #3, but every other trim there shares
    one figure, so the Pulse takes it. smart.askja.is links only an issuu
    price list.
  - Hongqi and MG publish no clearance on their own sites.
- **`expectedDelivery`** is a lowercase-able Icelandic phrase (`sumar 2026`),
  and having one at all is what makes a car count as expected rather than
  available — it drives both the availability filter and the badge on the card.
  Leave it out for a car that is on the road here.
- **`heroImageName`** names the photo under "Hero photos" below. A test fails
  while the file is missing.
- **Make, model and `subModel` are a car's identity.** `getCarId()` builds the
  card's anchor, the target the chat scrolls to and the React key out of them,
  so two entries differing only in price collide and a test fails.
- **A car's slug is in shared links to its page and to comparisons, which
  have to keep working.**
  The slug is its id less `car-`, so renaming a car (its make, model or
  `subModel`) changes it, and nothing else notices. When you rename one, point
  the old slug at the new one in `modules/data/movedSlugs.ts`, which redirects
  it.
- **A car no longer sold new is marked, not taken out.** Set `deprecated` to
  the day it stopped being sold (`'2026-10-11'`). It leaves the list, the
  advisor and `/api/cars`, but keeps its page, which says it is no longer
  sold and offers the similar cars that are. A car that was only ever
  expected is taken out instead, photo and all, since its page would say it
  had been sold here; the ë-C5 Aircross went that way. Either way, delete
  its entry in `carReviews.ts`, as its page shows no review once it leaves
  the list and the review script stops at an entry for a car not on it. Then
  follow the similar-cars and review steps below, so other cars that offered
  it as similar get another. Its page shows no seller link, but the weekly link
  check still reads `sellerUrl`, so when the seller takes its page down,
  point it at the page's latest copy on the Wayback Machine
  (`archive.org/wayback/available?url=<url>`) rather than at another car.
- **Each car's page offers similar cars from `modules/data/similarCars.ts`,
  picked by hand.** After adding, renaming or dropping a car, run
  `node --import ./scripts/resolve.ts scripts/similar-cars.ts`: it fills in an entry for each new car from
  price and range alone, works out again any entry naming a car that is gone,
  and keeps the rest. Then look the new entry over, so it offers cars of the
  same kind and seats, and offer the new car in the entry of a car or two near
  it, in place of one offered often. Never run it with `--all`, which drops
  every hand-picked entry. A test fails until every car has an entry and is
  offered on another car's page.
- **Each car's page has a review in `modules/data/carReviews.ts`, which you
  write.** After any change to a car's figures, and after the similar-cars
  run above, follow the `write-car-reviews` skill. It names the cars to
  write, finds a new car's boot and body when ev-database is blocking, and
  says what to read for in what you wrote. A test fails until they are
  written.
- **What changed is news, logged in `modules/data/carChanges.ts`.** It is
  what `/uppfaerslur` and the history on each car's page are told from. Once the
  edits to `newCars.ts` are done, run `node --import ./scripts/resolve.ts scripts/car-changes.ts`. It
  works out what the branch changed since it left main, so run it again after
  any later edit rather than editing the log; it dates every entry today. A
  test fails until it is run. Read the new lines at the end of the file: a
  rename it did not recognise shows as one car taken out and another added, so
  add the old slug to `movedSlugs.ts` (which a rename needs anyway) and run it
  again. Every branch adds to the end of the file, so two open at once conflict
  there: take main's version of the file and run the script again, which
  writes this branch's entries afresh on top of it.

And, for a car that is genuinely new to the list:

- **Specs come from ev-database.** Find the variant with
  `node --import ./scripts/resolve.ts scripts/ev-database-list.ts "Kia EV2"`, which reads the site's front
  page and prints every matching car with its page's URL, then read the page
  with `WebFetch`. Guessing the URL does not work: the path needs the exact slug
  (`/car/3490/Kia-EV2-422-kWh`), and a wrong slug is a 404 even for a real id.
  A car too new for the front page is found with `WebSearch` limited to
  `ev-database.org` (`"ev-database Kia EV2 61 kWh"`). Every `evDatabaseUrl`
  must be unique to one entry; a test fails otherwise. `acceleration`, `power` and `timeToCharge10To80` come from that
  page, cross-checked against the brochure's spec page, and `range` is the lower
  of the two, as under "Range" above, taken from the page for the version
  the list sells. `capacity`
  is the nominal figure, as the existing entries have it (EV2: 42.2 in the list,
  where ev-database's usable figure is 41.0). Where the two disagree on any
  other spec by more than rounding, say so in the report instead of choosing
  silently. **`seats` is not one of these** — ev-database gives a European
  configuration and the field wants the Icelandic maximum, so take it from the
  importer's own list per "Seats" above.
- **If its page answers 429**, the car still goes in. ev-database has blocked
  its pages for weeks at a time, while the front page kept answering, so the
  list script above still gives `evDatabaseUrl`, `acceleration` and the German
  price. It has no WLTP range, power, nominal battery or 10–80% time, so take
  those, in this order, from: `WebSearch` limited to `ev-database.org` and
  asking for the figure (`"Kia EV2 61 kWh WLTP"`, `"nominal capacity"`,
  `"10-80%"`), whose snippets quote the blocked page; fleetnews.co.uk, which
  republishes ev-database's data under the same reference number; and the
  maker's own spec sheet. The list's usable battery and average 10–80% kW
  are a rough check on a charge time (minutes ≈ usable kWh × 0.7 ÷ kW × 60),
  never a source for one. With no ev-database WLTP figure, `range` is the
  brochure's alone. Say in the report which figures came from where, so the
  next sweep checks them against the page.
- **If ev-database has no entry yet**, leave `evDatabaseUrl` out and use the
  brochure's figures, and say so in the report.
- **`sellerUrl` is the car's own model page**, not the importer's front page.
  Seven cars once pointed at a site root and had to be fixed.
- **`subModel`** names the variant, and per the identity rule above two entries
  must not share one. Front- and all-wheel-drive siblings must not share a name.
  When a second variant joins a model that had none, name the existing one as
  well (the EV2 became "Standard Range" beside a new "Long Range", as the EV3
  already is).
- **Each variant gets a front photo of its own.** Variants sit side by side in
  the list and in comparisons, where the same photo twice reads as a duplicate,
  and a test fails when two cars on sale share one. Only the dashboard and rear
  may be shared, as under "Dashboard and rear photos" below. Makers often shoot
  each variant in its own colour and setting (the AMG GT 53, 55 and 63 each have
  one), so look in that variant's own press release before the model's. When no
  other usable shot of the model exists, name the photo in that test's
  `sharedPhotos` and say so in the report.
- **A new body style needs its own photo.** A test fails until the file exists,
  and a car with the wrong photo is worse than a missing car. Do not add the
  entry with a photo that does not exist: leave the tree passing, and put the
  finished entry, with every field filled in, in the report along with what is
  waiting on (the photo, per "Hero photos" below). The Polestar 4 SUV was found
  this way.

#### Estimating a price

An importer often announces a model before it prices it ("Væntanlegt" in the
price column, or a model page with no price on it). Add it anyway, with an
`expectedDelivery` and an estimated `price`, rather than leaving it out until
the price is published: otherwise a car the importer is already selling is
missing from the list, and the sweep that finds the price replaces the
estimate. The owner settled this on 2026-11-26. Give the delivery the importer
names, or the year it says the car arrives (`2027`) when it names nothing
narrower.

First make sure there really is no price. A model page that prints none can
still link a price list that does: the Peugeot e-308 and e-308 SW pages showed
no price for three weeks while the `E-308.pdf` they linked had it. Read every
price list or brochure the page links before estimating.

The estimate is worked out the same way every time:

1. **Start from the German price on ev-database.** Every model has one, and it
   is the one base that is there for every make.
   `node --import ./scripts/resolve.ts scripts/ev-database-list.ts "<make>"` prints the make's German
   prices in one request, while its pages are blocked or not; a price marked
   archive is the last one asked before it was discontinued there.
2. **Work out the make's kr/€ ratio.** For each car of that make already in the
   list, divide its `price` (before the grant) by its own ev-database German
   price.
3. **Interpolate between the two nearest cars.** The ratio falls as the price
   rises (Hyundai in 2026: INSTER 182, IONIQ 9 153, IONIQ 5 140), so the nearest
   car alone is biased. Take the cars whose German price is just below and just
   above the new one, and weight their ratios by how close it is to each. With
   nothing close on one side, use the nearest car alone. Compare like with
   like when a make prices a line apart: Mercedes' people carriers (EQV,
   eVito Tourer) sell at about 210 kr/€ where its cars sit near 175, so the
   VLE was estimated from the vans.
4. **No car of the make in the list?** Use the same importer's other makes,
   which tend to price alike. Another importer is the last resort.
5. **Round to the nearest 100.000 kr. and add 500.000 kr.** An estimate that
   errs high lets the real price come in cheaper, and the round figure reads as
   an estimate (the IONIQ 3 Standard Range: €28,950 × 177 ≈ 5.130.000 →
   5.600.000).
6. **Show the working in the report and the PR**: the German price, the cars
   and ratios used, and the result, so the next sweep knows the price is one to
   replace.

#### Hero photos

The photo is `public/images/<heroImageName>.jpg`, 1920×1280 (3:2), like every
other one there.

1. **Find a press photo.** Search for `<make> <model> press photos`; the
   manufacturer's media site or a press-photo gallery is the source. Pick a
   clean shot of the car at about 45 degrees, front three-quarter, without text,
   people or a cluttered background. Take the highest resolution offered: the
   crop below throws most of the frame away, so a small source ends up soft.
2. **Ask before downloading.** Give the user the photo's URL, the filename and
   the size, and wait for a yes. If a candidate is doubtful, offer two.
3. **Crop so the car fills about half the frame.** The crop box must be 3:2, so
   the width is 1.5 times the height. `sips` does this on macOS; the offset is
   the box's top-left corner, `Y` then `X`, in source pixels:

   ```bash
   sips --cropToHeightWidth <H> <W> --cropOffset <Y> <X> source.jpg --out crop.jpg
   ```

   Then resize and compress with sharp's mozjpeg encoder, which `next`
   already installs. The target is 200–300 KB: under it gives away detail for
   no gain, over it costs every visitor. `sips` needs a visibly worse quality
   to get there. The quality that lands in it depends on the photo, so try a few
   and take one inside the range (77 did for the EQS, 90 for the plain sky
   behind the JAC T9 EV, 70 for the greenhouse behind the Toyota Hilux):

   ```bash
   node -e "require('sharp')('crop.jpg').resize(1920,1280)
     .jpeg({quality:77,mozjpeg:true}).toFile('public/images/<heroImageName>.jpg')
     .then(i=>console.log(i.size))"
   ```

4. **Look at the result** with the Read tool and compare it with a neighbour
   (`audi-q6.jpg` is a good reference for framing). Check the dimensions with
   `sips -g pixelWidth -g pixelHeight`, and that nothing is cut off or blurry.
   Check the brightness too: a moody press shot looks fine on its own and
   dark in the list. The photos' mean grey sits around 95–135 of 255, and
   `(await sharp(f).greyscale().stats()).channels[0].mean` reads it. The
   Mazda CX-6e came in at 83, a stop under. Lift a dark photo in linear light
   (multiply by 2^EV, with a soft roll-off near white) rather than with
   sharp's `modulate`, which flattens the sky.

#### Dashboard and rear photos

`dashboardImageName` and `rearImageName` are optional, and with either the
car's page shows its photos in a carousel. They are made like a hero photo,
from the same press set, and asked for the same way. What differs:

- **The dashboard is left-hand drive.** UK press sites, and the UK albums on a
  shared one, are mostly right-hand drive. Take a shot from the middle of the
  car with the screen on and the whole dashboard in view.
- **The rear matches the colour of the front photo**, or the two read as
  different cars. Where no such shot exists, changing the front photo to a
  colour that has both is better than a mismatch.
- **Variants may share both**, unlike the front, as long as the colour and what
  the dashboard shows are right for each. A rear may even show a sibling's badge
  when none of the variant's own can be found: the front-wheel-drive Ariya has
  the e-4ORCE's, and the Taycan 4 Cross Turismo the 4S's. A sportier trim often
  has its own steering wheel and seats: the EV3 dashboard is the GT-Line's,
  which is sold here only with the bigger battery, so the Standard Range goes
  without. Screens differ too, so read the equipment in the seller's list:
  Askja's puts the smart #5's passenger screen on the Pulse, not the Pro.
- **Check it is the electric car, and the current one.** Look for the badge: a
  petrol version can share the body and the press set, and a make's own page
  can keep the photos of the car before a facelift.
- **A dashboard can be darker than a car**: a mean grey from about 50 looked
  right with a black cabin, where a car's photo is 95–135.
- **Paint shows compression first.** A rear at quality 60 came out blotchy, so
  go up to 400 KB rather than below about 75.

Work in the scratchpad and only the final JPEG goes into `public/images/`.

### 5. Verify

`npm test`, `npm run typecheck` and `npm run lint`. The data tests catch the
usual mistakes: a hero image that does not resolve, a photo left behind, a
duplicate React key, a duplicate ev-database URL, an implausible number. A lint
run should show the warnings a clean checkout shows and no more.

### 6. Commit

Leave the changes uncommitted unless asked. When asked, one commit per make,
with a short plain message in the repo's style: `Update Skoda lineup`,
`Update Tesla Model Y prices`, `Add Mazda CX-6e`.

## New on ev-database

A sweep starts from the importers' lists, so it never sees a car an importer
has not listed yet, nor a link left on a page ev-database has replaced. This
run starts from ev-database instead, and is the one to follow when asked what
is new there, whether anything announced is sold here yet, or to check the
links.

Work in a worktree off `origin/main`, not in whatever branch is checked out:
a run once redid a whole update that had merged days before. Then:

```bash
node --import ./scripts/resolve.ts scripts/ev-database-new.ts
```

It reads the front page once and prints every car added since the cursor in
[sources.md](sources.md), then every car on sale whose link the site marks
discontinued or no longer lists. The survey takes no car page: read one only
to settle a figure, a few seconds apart, as the rate limit above says.

**Each new car** comes tagged with what the list has of it:

- **linked**: nothing to do.
- **make not listed**: look for an importer here (the table in sources.md, a
  search for the make with "Ísland" or "umboð"). Nearly always there is none;
  say so in one line of the report.
- **make listed** or **same model**: read the importer's model menu and price
  list for it, as sources.md says. Sold here: add it, as "Adding a car" says.
  Announced but not offered: put it on the watch list. A new page for a model
  already on the list is the next rule.

**A link moves to a newer page only when the Icelandic seller's figures are
that page's.** The newest page is often a version not sold here yet: on
2026-12-11 the Elroq 85x moved, but the Enyaq 85X, Leapmotor C10 Design AWD,
B10 Design and Renault 4 matched their older pages and stayed. Find the
figures where the two pages differ — the list rows show 0-100, usable battery,
boot and towing; read the pages for WLTP and power when those agree — and
compare them with the seller's list or spec page. Then:

- A car marked `deprecated` keeps its link: it points at what was sold.
- A link that moves takes its figures from the new page, but it is not news
  and gets no `version`: ev-database adding a page for what the seller was
  already selling is the list catching up, not a new car on sale. The owner
  settled this on 2026-12-12, and took `version` back off the three Teslas
  relinked on 2026-12-11. Run
  `scripts/car-reviews.ts --details` for its details, and rewrite the reviews
  it puts out of date as the `write-car-reviews` skill says: a changed link
  dates every review that compares against the car, often a dozen or more,
  and a model run for them is paid, so ask first or rewrite them by hand.
- A stale link with no newer page of the same name stays, under **Doubtful**
  in the report: the site may have renamed the car.

**Move the cursor** by replacing its line in sources.md with the one the
script prints, in the same commit as what the run found. Besides the newest
id, the line keeps the ids under it that the site had not published yet, so a
car published late is still caught. Go through every car the script lists
before moving it, or leave it where it was and say how far the run got.

## Out of production

A price list can go on naming a car for weeks after the factory stops: BL's
list still priced the BMW i4 and iX when BMW had ended both in December 2026.
So a sweep also looks for cars on their way out, in three steps:

1. **ev-database, every sweep.** Run `scripts/ev-database-new.ts` and take
   the cars whose link is marked discontinued this month or last. Leave out
   any with a "same name, still sold" page, which is a link to move instead,
   and any already under "Out of production" in [sources.md](sources.md).
   Older ones are the known backlog, not a finding. It misses some, the i4
   among them, hence the next step.
2. **The news, once a week.** Search each make on the list for models whose
   production or European orders have ended. Drop a story about the US alone,
   and look for the maker's own word behind it. The date of the last search is
   under "Out of production"; search again when it is a week old.
3. **The seller's stock, only for a car the first two turned up.** Stock on
   its own says nothing: a car sold to order, like the new i3, has none either.
   Read the seller's stock as sources.md says, then add the car to "Out of
   production" with what was found and where its stock is read.

Every sweep then reads the stock of each car listed there. When none is left,
report it as **Likely gone** and ask the owner, who decides whether to mark it.
A stock page that did not load is not an empty one: say it was not checked.
Take the car off that list once it is marked.

## The report

End with what the user needs to act on, not with the diff:

- **Changed**, grouped by make: old price → new price, old range → new range,
  old seats → new seats, added, removed, and each new version, with what
  about it changed.
- **Confirmed**: seat counts the list bore out, since they went in unverified.
- **Weighed**: rows you considered as a new version or variant and did not
  take, and why, so the owner can see what the list was checked for.
- **Not finished**: cars found but held back for want of a photo, with the
  entry ready to paste; cars with no ev-database entry.
- **Doubtful**: cars missing from a list but not confirmed gone, a price whose
  label you could not read, a seat count the list neither confirmed nor denied,
  and spec disagreements other than range, which the lower-of-two rule already
  settles.
- **Not checked**: makes whose source was blocked, unreadable, or not in
  `sources.md`, so the user knows what the sweep did not cover.

Never write "prices are up to date" for a make you did not read a list for.
