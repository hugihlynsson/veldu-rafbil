# Where the price lists live

Entry points supplied by the owner, with how each one behaved when checked on
2026-09-19. Importer sites move things around; when a link or a method stops
working, fix this file as part of the run.

"Read" below means a price list was opened and compared with the car list, not
just that its page loaded. Where a make says "listing only", the page was
fetched and its links seen, but no list was read yet.

A make that appears in the car list but not here has no known price-list page.
Start from the `sellerUrl` of its existing entries, and say in the report that
it was a guess.

## Last read

When each make's price list was last read and compared with the car list,
and the date of the list it was read from (its upload date, or the date it
prints). Update a make's row whenever you read its list, whether or not
anything changed. The dates before 2026-11-10 were pieced together from the
commits and the notes below, so a "—" means nothing recorded, not never.

| Make          | Last read  | List dated | Note                                           |
| ------------- | ---------- | ---------- | ---------------------------------------------- |
| Audi          | 2026-12-06 | 2026-11-19 | Q4 and Q4 Sportback; Q6 11-04; A6 03-18        |
| BMW           | 2026-12-31 | 2026-12-30 | Main list, the i7 in it too; i7 at 725 km      |
| BYD           | 2026-11-03 | 2026-10-30 |                                                |
| Citroën       | 2026-12-09 | —          | No longer sold new; see 2026-12-10 note        |
| Fiat          | 2026-12-10 | 2026-01    | No longer sold new; 500e and 600e marked gone  |
| Ford          | 2026-12-15 | 2026-12-09 | Capri, Explorer, Puma; Mach-E no longer sold   |
| GWM           | 2026-12-15 | 2026-01-20 | ORA 03 marked gone; none in Hekla's stock      |
| Hongqi        | 2026-12-16 | 2026-12-16 | EHS7 Exclusive trim folded into the Premium    |
| Hyundai       | 2026-11-20 | 2026-11-19 | STARIA in the main list again                  |
| JAC           | 2026-11-03 | 2026-10-30 |                                                |
| Jeep          | 2026-12-11 | 2026-10-30 | 4xe hybrid only; electric Avenger marked gone  |
| KGM           | 2026-12-12 | 2026-10    | Torres EVX at 80,6 kWh; list from the PDF link |
| Kia           | 2026-12-24 | 2026-12-11 | PV5; EV2, EV3 12-01; EV9 11-12; EV5, EV6 11-10 |
| Leapmotor     | 2027-01-02 | 2027-01-01 | ÍSBAND PDF list; five of six prices moved      |
| Lexus         | 2027-01-02 | —          | TZ unpriced; estimated from NL prices          |
| Mazda         | 2026-12-10 | 2026-12-10 | CX-6e; 6e 11-25                                |
| Mercedes-Benz | 2026-12-01 | 2026-11-30 | GLC; AMG GT 11-23, unpriced; C, GLA, GLB 11-16 |
| MG            | 2026-12-04 | 2026-12-03 | MG4 Urban 54 kWh Comfort back to 4.390.000     |
| Mini          | 2026-12-29 | 2026-12-28 | Same prices as 12-22; no Aceman                |
| Nissan        | 2026-11-30 | 2026-11-30 | List has the Ariya Evolve 4WD and Leaf only    |
| Opel          | —          | —          | No longer sold new; see 2026-12-10 note        |
| Peugeot       | 2027-01-02 | 2026-12-14 | e-2008 PDF 12-14; e-308 11-09; rest 10-30      |
| Polestar      | 2026-11-12 | 2026-11-05 | Polestar 5; 2, 3 and 4 from 2026-10-29         |
| Porsche       | 2026-12-15 | 2026-10-30 | Site back after the 12-14 404s; lists 102906   |
| Range Rover   | 2026-11-06 | 2026-10-14 |                                                |
| Renault       | 2026-12-17 | 2026-12-17 | R5, R4 and Scenic                              |
| Škoda         | 2026-12-06 | 2026-11-24 | Elroq; Peaq and Enyaq 12-01; Epiq 11-09        |
| Smart         | 2026-11-10 | 2026-11-02 |                                                |
| Subaru        | 2026-11-23 | 2026-11-23 |                                                |
| Suzuki        | 2026-11-10 | 2026-10-30 |                                                |
| Tesla         | 2027-01-02 | —          | Design pages; no dated list                    |
| Toyota        | 2027-01-02 | 2026-12-14 | Dated on its accessory pages                   |
| Volkswagen    | 2026-12-13 | 2026-12-09 | ID. Cross; Polo 12-01; ID.4, Neo 11-10         |
| Volvo         | 2026-12-29 | 2026-12-18 | EX40 and EC40 12-18; EX90 11-03; rest 10-28    |
| XPENG         | 2026-12-03 | 2026-12-03 | No G9L in the December list                    |

## New on ev-database

Where `scripts/ev-database-new.ts` starts, as "New on ev-database" in SKILL.md
says. The script prints the line to put here.

Checked up to id 3914 on 2027-01-02; not yet listed: 3743–3782, 3828–3829, 3833–3837, 3849–3851, 3858–3859, 3862–3865, 3871–3874, 3883–3899, 3902–3904, 3908–3909.

## Out of production

Cars still on the list whose maker has stopped building them, each kept only
until the seller's stock runs out. What to do with it is in the skill, under
the same heading. News last searched on 2026-12-30, every make, several to a
search, which found nothing newly ended in Europe; the endings reported were
for the US alone or already below. Two leads were
not added. The electric BYD Seal U left
BYD's German and Polish line-ups by October 2026, but ev-database still has
the 87 kWh on sale, byd.is still offers it, and Vatt has no stock page. Ford
stops building the Capri and Explorer in June 2028.

Askja's stock pages print each car twice, so count the links to a car, not the
"Til á lager" badges.

The older Volvo EX40 and EC40 (Twin Motor) were merged into the P8 AWD, their
facelift, on 2026-12-30, when Brimborg had no 325 kW car left. Its list shuffles
between loads, so read it a few times over before calling a car gone.

| Car                               | Ended                | Stock read at                                                                                                         | Last seen                                                                         |
| --------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| BMW iX xDrive 45 Sport            | 2026-12              | `bmw.is/is-is/sl/nyir-bmw-bilar/results`, model filter "BMW iX", in the browser; `bl.overcast.is/api/cars/?limit=500` | 2027-01-02: 3 on bmw.is, 1 in the feed                                            |
| Mercedes-Benz EQS SUV 580 4MATIC  | 2027-06, says Askja  | `syningarsalur.askja.is/mercedes-benz/eqs-suv`; the price list, issuu `eqs_suv_verdlisti`, uploaded 2026-08-21        | 2027-01-02: 0, but Askja takes orders until about spring 2027; ask again in April |
| Mercedes-Benz EQE SUV 350 4MATIC  | 2026-11, orders      | `syningarsalur.askja.is/mercedes-benz/eqe-suv`                                                                        | 2027-01-02: 1, the last; Askja no longer offers it                                |
| Mercedes-Benz EQA SUV 300 4MATIC  | 2026-06, reported    | `syningarsalur.askja.is/mercedes-benz/eqa`                                                                            | 2027-01-02: 3, the last; Askja no longer offers it, the GLA replaces it           |
| Polestar 2 Long Range Dual Motor  | 2026-09, reported    | `nyirbilar.brimborg.is/is/nyir-bilar?fueltype=2&page=N`                                                               | 2027-01-02: 4                                                                     |
| Polestar 2 Long Range Performance | 2026-09, reported    | `nyirbilar.brimborg.is/is/nyir-bilar?fueltype=2&page=N`; the price list, `polestar2_my26_verdlisti_20261029.pdf`      | 2027-01-02: 0, kept by the owner while the price list has the Performance pack    |
| Volkswagen ID.4 GTX               | 2026-11, reported    | `hekla.is/is/bilar/nyir-bilar-syningasalur?page=N`                                                                    | 2027-01-02: 7                                                                     |
| Volkswagen ID.4 Pro 4MOTION       | 2026-11, reported    | `hekla.is/is/bilar/nyir-bilar-syningasalur?page=N`                                                                    | 2027-01-02: 7                                                                     |
| Volkswagen ID.3 Pro               | 2026-04, ev-database | `hekla.is/is/bilar/nyir-bilar-syningasalur?page=N`                                                                    | 2027-01-02: 2                                                                     |

## Importers with one page for several makes

Two importers publish nearly everything on issuu. Their profile pages list the
newest price lists first. Fetch the listing with WebFetch, then run
`scripts/issuu-pages.sh` on each document worth reading.

| Importer | Makes                                                             | Listing                        |
| -------- | ----------------------------------------------------------------- | ------------------------------ |
| Askja    | Kia, Honda, Mercedes-Benz, smart, XPENG                           | https://issuu.com/askja?ps=24  |
| BL       | BMW, Renault, Nissan, MG, Mini, Hyundai, Hongqi, Subaru, and more | https://issuu.com/hallih?ps=24 |

- **`ps=24` is a page size, and 24 is not everything.** `ps=100` returns 48
  documents. There is no second page (`&page=2` returns the same 48), so a model
  can be missing from every listing. The Kia EV9 has no price list of its own in
  it, only the EV9 GT. When one is missing, look for it from the make's own page,
  or guess the slug (`kia_ev6_ver_listi` was found that way; `kia_ev6_verdlisti`
  was not a document). Say in the report which lists could not be found.
- **The listing date is the first publish.** The date the script prints is the
  latest upload; use that one. A document can also keep a years-old slug over
  current content: Kia's EV3 list is `ev3_20240910` and was uploaded on
  2026-07-23. Trust the upload date over the name.
- Askja publishes one document per model, BL one per make, so a single BL
  document can hold several EVs. BL's slugs are years old too
  (`subaru_ver__listi_sept2015lr`).
- A price list is one or two pages. Page 1 has the price table and the headline
  specs (drive, power, kWh, range, 0-100); page 2 has dimensions and a fuller
  spec table with charging times.

Askja documents read so far, as slugs under `issuu.com/askja/docs/`:
`kia_ev2_ver_listi`, `ev3_20240910`, `kia_ev4_verdlisti`, `kia_ev5_verdlisti`,
`kia_ev6_ver_listi`, `kia_ev9_gt_verdlisti`, `kia_pv5_verdlisti`,
`eqs_ver_listi`, `smart_verdlisti_140723` (#1), `smart_3_verdlisti_290424`,
`smart_5_ver_listi`, `xpeng_ver_listar` (every XPENG, one model per two
pages), `c-class_verdlisti`, `cla_ver_listi`, `eqa_eqb_verdlisti`,
`eqe_suv_verdlisti`, `eqs_suv_verdlisti`, `g-class_verdlisti`, `glb_ver_listi`,
`n_r_glc_ver_listi`, `vito_tourer_verdlisti`, `vle_ver_listi`. `glc_verdlisti` and
`amg_verdlisti` are combustion and hybrid only.

BL documents read so far, under `issuu.com/hallih/docs/`:
`subaru_ver__listi_sept2015lr` (all three Subaru EVs), `mg_ver_listi`,
`nissan_ver__listi_febr__ar_2016lr`, `renault_ver__listi___g__st_2015lr`
(the R5, R4 since November 2026 and Scenic; its Rafale is a plug-in hybrid),
`nm70462_hyundai_ver__b__klingur___g` (every Hyundai EV, the IONIQ 3 and
STARIA Electric included since October 2026; the IONIQ 9 rows carry no grant
column, being over the ceiling), `bmw_ver_listi_xdrive_26.02.2019_lr` (iX5,
i3, iX3, iX, iX1 and i4 since November 2026; no i5; 28 pages since
2026-11-23, every model's price table on an even page) and `hongqi_-_verdlisti` (EHS5 and EHS7).
`dacia_ver__listi_16.01_2018_lr` has no EVs. Since October 2026 the MG list
holds the MGS5, MGS6 and Cyberster as well as the MG4 Urban, and the Nissan list
holds one Ariya row (Evolve 4WD) beside the Leaf; the Ariya's other trims are
on its model page on nissan.is, readable with curl, unlabelled and before the
grant. The BMW list's iX1 table is on page 10; the stale "Sérverð" page that
followed it was dropped in the upload of 2026-11-23.

BMW's press photos moved from PressClub to newsroom.bmwgroup.com, whose model
pages embed every photo as a `content.presspage.com` URL. Each one has `500_`
and `800_` variants for picking, and the bare name is the full-resolution
original.

Mazda's European press photos are on `uk.mazda-press.com`, and curl reads
them. A gallery's page embeds its first page of assets. A POST with a JSON
body (`{"pageIndex":N,"tab":"Image"}`, sent with `Content-Type:
application/json`) to the `/api/assets/filter/?galleryRef=<id>` path that
page names returns the next page. Each asset has a `cardsized` thumbnail for
picking and an `_Original` download at full resolution. Search results for
Mazda show Chinese-market renders (the CX-6e's twin, the EZ-60, has camera
mirrors and an "EZ-60" plate). Take the European location shoots instead,
such as the CX-6e press kit's `01-germany-slp` folder.

Kia's are on `press-eu.kia.com/document/1126#/passenger-cars/<model>`, which
only a browser reads. Each photo is `media.ffycdn.net/eu/kia/<id>.jpg`, with
`?width=300` for picking, and more of them arrive as the page is scrolled.
On 2026-12-29 its certificate named another host and the browser refused it;
`kia.com/eu/new-cars/<model>` embeds 1920-pixel photos that curl reads.
Leapmotor's are on `media.stellantis.com/em-en/leapmotor/<model>`: a link ending
in `?dl=true&fileName=` is a photo's download, and the same address without that
shows it. The `uk-en` pages of the same site have UK albums. An album can hold
others by colour, listed only in its filter. MG's are on
`mgmotor-next.imgix.net`, named by scene and side, as `Night Rear LHD.jpg`.
Tesla's are in the ZIPs of 118–284 MB per version at `tesla.com/tesla-gallery`;
ask the user before downloading one. The Standard cars have their own ZIPs, and
some cabins in the Performance ones are right-hand drive.
Volvo's are on `volvocars.com/uk/media/models/<model>/<year>/images/`, read in a
browser: the page's own `images/search` request returns each photo's title and
download address. smart's are on `media.smart.com`, in each release: `-large-` in
an address becomes `-original-` for the full size. The electric GLC's are in
the "Press Test Drive in Portugal" article on `media.mercedes-benz.com`, whose
image API gives at most 1800 pixels across.

More of them, read on 2026-12-30. JLR's are on `media.jlr.com/news/<year>/<month>/`,
where each photo has a full-size link; the Range Rover's cabin shots are right-hand
drive, the Sport's left-hand. The same release under `range-rover/en-us/news/` has
the Range Rover's left-hand one, a close view of the screen.
Ford's are in the articles on `fromtheroad.ford.com/eur/en/articles/`: the
pages open only in a browser, and curl fetches the photos they name. Polestar's
gallery at `media.polestar.com` lists its photos only to a browser, and curl
fetches each from `/assets/images/original/<name>`. BYD's and JAC's Icelandic
pages, `byd.is/typur/<model>` and `jac.is`, embed `cdn.sanity.io` photos that
take `?w=2880&fm=jpg`.

Mercedes' newer cars are full size on `media.mercedes-benz.it`, which lists the
files in the page. Toyota's and Lexus's are in the articles on
`newsroom.toyota.eu`, their versions in the file names; `media.toyota.co.uk` is
right-hand drive. The electric Proace vans are in the "raise their game"
article. Volvo's `volvocars.com/intl/media/models/<model>/<year>/images/` and
the albums under `media.stellantis.com/em-en/peugeot/media-library` open only
in a browser. The Cyberster's are on `mgmotor.is/model/cyberster`, where the
file names do not say which side the wheel is on. Ford's site began refusing
curl on 2026-12-30.

Read on 2027-01-02, for the last gaps. Ford's rears are in the Capri and Explorer
releases at `ford-no.mynewsdesk.com`, where curl reads `fl_attachment/<id>`. The
smart #5's cabin with one screen is in the "Black Collection" release on
`media.smart.com`, on a Pro+. Tesla's model pages embed square photos from
`digitalassets.tesla.com`, 1491 pixels wide. The Lexus TZ 450e is in the TZ release
on `pressroom.lexus.com`, under "Related Images": a download asks the user to agree
to terms first, and curl then needs the release as its referer. No rear with its own
badge was found for the front-wheel-drive Ariya, where all read e-4ORCE, or the
Taycan 4 Cross Turismo, where the facelifted ones read 4S and its own are from 2021.
The Model Y Performance has no dashboard photo: its gallery shows only the seats. The
white GLC 400 is in the release of 2026-06-09 on `media.mercedes-benz.com`, where
`/1920` after an image's address gives the largest size.

KGM's are in the Torres EVX press folder on `newsroom.kgm.de`: `-medium-` in an
address becomes `-original-`. Hongqi's EHS7 is in the Danish importer's
releases at `mynewsdesk.com/dk/wismogroup`, where `fl_attachment/<id>` is the
full size, and so is the EHS5; its photos on `hongqi.no` are 900 pixels wide. Subaru's are on
`mynewsdesk.com/se/subaru`. Volkswagen's are in the albums on
`volkswagen-newsroom.com`. The facelifted EC40 is only in Volvo's "The new 40
series" kit under `volvocars.com/us/media/media-kits/`. The G9 photos in XPENG's
Danish leasing release are the car from before the facelift. The 2026 Ariya on
`europe.nissannews.com` downloads at full size only in a browser, behind an
agreement: ask the user before accepting it, and to save the files.

Porsche's model pages, `newsroom.porsche.com/en_US/model-range/<model>/`, name
their galleries in `data-gallery-url`; each returns JSON with a
`highResDownloadLink` per photo, sorted by version. The white electric Cayenne
Coupé there is an S and the grey one (S-GO 428E) the plain car. Peugeot's whole
album opens from "OTHER IMAGES" on `media.stellantis.com/em-en/peugeot/<model>`,
with the electric versions named E2008 and E5008.

Audi's A2 e-tron photos have a page each, `audi.com/en/images/detail/<slug>-<number>`,
whose caption names the power and colour: IN-AE 218E is the 125 kW, 225E the
140 kW and 232E the 240 kW. Go by the plate, since two captions swap the colours.
XPENG's Danish releases on `mynewsdesk.com/dk/xpeng` have the G9L and L03, and
its model pages the G9, no wider than 1500 pixels. The Kia EV3's base car,
KSV 0523, is under `press.kia.com/content/dam/kiapress/PL/`, the front only
1280 wide.

Read the badge at full size, because several press sets mix versions: the
e-2008's three-quarter rear has tailpipes, most of Audi's blue Q6 Sportbacks are SQ6s
(the one with the plate IN-F 6454E is not), the grey EQA is a 250+,
the white electric GLB is a 250+, not the 350 sold here, Audi's blue A6s are
S6s, the red Mini Aceman is an SE, the white BMW iX1 an xDrive30 and the 2026
Ariya's rear an e-4ORCE. The body too:
the ID.7 GTX sold here is the Tourer, and Volkswagen's album holds the saloon.

The listing's HTML embeds each document as JSON with its `documentId` (the
upload timestamp), `title` and `uri`, so one curl of `?ps=100` maps every
recent upload to its slug without opening the documents.

## Whether an expected car has arrived

A price list says what a car costs, not whether it is in the country. The
importers' stock showrooms do, per car, and are what to read before taking an
`expectedDelivery` off. Checked on 2026-12-05, all in the built-in browser:

- **Hekla** (Audi, Volkswagen, Škoda): `hekla.is/is/bilar/nyir-bilar-syningasalur`,
  20 cars a page. The pages are server-rendered, so `fetch` `?page=N` from the
  page until one comes back with no cars. Each card says "Til á lager" or
  "Væntanlegur", with its configured price. A filtered URL narrows it to one
  model: `?filter-gerd=skoda&filter-tegund=<model>` worked on 2026-11-06, as
  did `filter-gerd=volkswagen-folksbilar` for VW, but `?filter-gerd=volkswagen`,
  which volkswagen.is links to, returned no cars on 2026-12-05.
- **BL** (Hyundai, Land Rover and the rest): `bl.is/nyir-bilar/<MAKE>/<MODEL>`,
  which renders only with its script, so in the built-in browser. The "Til á
  lager" badge is per model, not per variant, and the page's first variant may
  be a van (the STARIA's is the Select Van), so read "Veldu gerð" below it.
  Land Rover also lists its stock at
  `landrover.is/offers-and-finance/cars-in-stock/range-rover?models=<model>&states=new`,
  last read on 2026-11-06, when no electric Range Rover was in stock.
- **Askja** (Mercedes-Benz, Kia, smart): `syningarsalur.askja.is/<make>/<model>`
  lists stock cars, "Til á lager" per car. A model on presale also has
  `/forpontun/<model>`, whose order form states the delivery date for a new
  order ("Áætluð afhending er sumar 2027"). That date is for a variant with
  none in stock: a variant that has a car "Til á lager" is available, and
  loses its `expectedDelivery`, however far off new orders are (the owner
  settled this on 2026-12-05, for the VLE 300). XPENG is not there;
  xpeng.com/is had a teaser only.
- **Brimborg** (Volvo, Polestar and the rest): `nyirbilar.brimborg.is/is/nyir-bilar?fueltype=2`,
  each card with "Afhending" (e.g. "Til afgreiðslu strax", "Til afgreiðslu
  janúar 2027") and "Birgðastaða" ("Á lager", "Í pöntun"). Its names do not
  follow Volvo's: an EX40 is a "Recharge Plus" whether Twin Motor or P8 AWD.
  Tell them apart by "Afl mótors (kW)", in the JSON beside each card and on
  the car's own page: 325 is the Twin, 300 the P8. curl reads the pages.

## Whether the list has every model

A sweep that reads price lists finds the models that have one. It misses a
body style printed as a second column of a list already read (the Q4
Sportback sat beside the Q4 in Hekla's list for weeks), and a model on sale
or on order before its list is published (the AMG GT SUV). So now and then,
read the importers' own model menus against the car list. Every page below
was read on 2026-12-06, in the built-in browser unless it says curl:

- **Askja**: `askja.is/rafdrifnir-bilar` lists every electric Mercedes-Benz,
  smart and Kia on one page, each with "Verð frá". mercedes-benz.is also
  has a "100% rafbílar" menu that names each EV, priced or not.
- **Audi**: the grid at `audi.is/is/models/` prints "N tegundir" under each
  model, the number of body styles; a model with more than the car list has
  is the one to open. The Q4's pages moved to `/is/models/q-4-e-tron-fl/…`
  with the 2026 facelift.
- **BL**: `bl.overcast.is/api/cars/?limit=500`, a GET that curl reads as
  plain JSON, holds every trim BL has in stock or on order, with its price.
  It is stock, not a list, so a missing model is not proof. The `groups`,
  `models` and `makes` endpoints beside it are GETs too.
- **Kia**: `kia.com/is/nyir-bilar/vorulina/`, the lineup with "Frá" prices.
- **Hyundai** `hyundai.is/bilarnir/`, **BYD** `byd.is/typur`.
- `kgm.benni.is` showed a Cloudflare challenge, so KGM was not checked.

A model the menus offer and the list lacks is a car to add, unpriced if need
be, at an estimate under "Estimating a price" in SKILL.md.

## Watch list

Electric cars of makes already sold here that are on sale abroad, or shown
with a date for Europe, but that no importer here offers yet: the ones most
likely to arrive soon. A car that is only announced or shown as a concept
waits until it has a production car and a date. When a make is swept, look
for its cars below in the importer's model menu and price list. One that
shows up is added the usual way and comes off this list; one the maker drops
comes off too.

- **Mercedes-AMG C 53 4MATIC** (electric C-Class saloon), added 2026-12-11
  from Electrek's report of 2026-12-09: 500 kW peak, 94 kWh usable,
  591–666 km WLTP, 0–100 in 3,2 s, 330 kW DC with 10–80 % in 22 min,
  2.505 kg. €81.991 in Germany, €14.280 over the C 400, which puts it near
  14.500.000 at the C 400's ratio here (11.990.000). No European delivery
  date yet. Look on mercedes-benz.is's "100% rafbílar" menu and the C-Class
  list on Askja's issuu.
- **Mercedes-AMG GLC 53 4MATIC** (electric GLC), added 2026-12-16 from the
  launch reports of 2026-12-15: the C 53's running gear, about 500 kW
  (671 hp), 94 kWh, 800 V, 330 kW DC, 0–100 in 3,3 s and over 600 km WLTP,
  with a final figure still to come. Reports put German prices anywhere
  from about €73.400 to €87.346 and sales in the second half of 2027. At
  the C 53's step over the C 400 (about 20 %), it would land near
  15.000.000 above the GLC 400's 12.390.000. mercedes-benz.is and Askja
  had no page for it on 2026-12-16. Look where the C 53 is looked for, and
  in the electric GLC list, `n_r_glc_ver_listi`. ev-database (id 3914) has
  it to order in Germany from January 2027 at an expected €87.346.
- **GWM ORA 5** (compact SUV, 58 kWh), added 2026-12-24 from ev-database
  (id 3913): to order in Germany from March 2027 at an expected €32.990.
  Hekla sold the ORA 03 until December 2026 and has no ORA in its showroom;
  look there and on its price list page.
- **BMW iX4** (Neue Klasse SUV coupé, built in Debrecen), added 2026-12-11.
  On sale in Europe from March 2027 as the 40 xDrive (275 kW, up to 638 km
  WLTP) and 50 xDrive (345 kW, up to 828 km), from €70.900 in Germany; the
  M60 xDrive (450 kW) opens for orders at the end of January 2027. 800 V,
  up to 400 kW DC. It is already in BL's model registry, so look in BL's
  BMW list and `bl.overcast.is/api/cars/`.
- **Hyundai IONIQ 4** and **IONIQ 7**, added 2026-12-11. Neither is
  unveiled: Hyundai has said only that both come within 12 to 18 months of
  October 2026, likely 2027. The IONIQ 4 is a small SUV expected to share
  the IONIQ 3's 42 and 61 kWh packs; the IONIQ 7 a large 800 V SUV above
  the IONIQ 5. Nothing about either is confirmed, so wait for the reveal
  before estimating. Look on `hyundai.is/bilarnir/`.
- **MG IM6** (large SUV, 800 V), added 2026-12-11. Sold in the UK, Norway
  and Switzerland since 2025 and in Germany, France, Belgium and the
  Netherlands since July 2026: Long Range from €56.990 and Performance from
  €60.990 in Germany, both 100 kWh (96,5 usable), and ev-database lists a
  73,5 kWh Standard Range from September 2026. BL imports MG; look in its
  MG list and `bl.overcast.is/api/cars/`.
- **Nissan Micra** (the Renault 5's twin), added 2026-12-11. Sold in Europe
  since early 2026, 40 and 52 kWh, 308 and 408 km WLTP, from €27.990 in
  Germany before a €1.700 cut in October 2026. BL's Nissan list had only the
  Ariya and the Leaf on 2026-11-30; look there and in
  `bl.overcast.is/api/cars/`.
- **Nissan Juke** (electric, third generation), added 2026-12-11. Shown in
  April 2026 and on sale in Europe from spring 2027, built in Sunderland on
  the Leaf and Ariya's CMF-EV base; range and battery are not confirmed.
  Look where the Micra is looked for.
- **Renault Twingo E-Tech**, added 2026-12-11. Sold in Europe since January
  2026, from about €19.500, with UK prices out in November 2026. BL imports
  Renault and had none in `bl.overcast.is/api/cars/` on 2026-12-11; look
  there and in BL's Renault list.
- **Smart #2** (two-seater, the fortwo's successor), added 2026-12-11.
  European pre-orders opened in October 2026 at €19.990, and full sales
  start in 2027. Look on Askja's `askja.is/rafdrifnir-bilar` and smart's
  list on its issuu.
- **Toyota Corolla** (electric, next generation), added 2026-12-28 at the
  owner's request, ahead of a reveal. Toyota has shown the 2025 concept and,
  in December 2026, a mock-up; the press expects a debut in 2027 with petrol,
  hybrid, plug-in and electric versions, the electric one at 400 km or more.
  Nikkei has the electric one built in China from 2028, and Toyota has
  confirmed neither its sale in Europe nor a battery or price, so wait for
  the reveal before estimating. What looks like an electric Corolla Cross
  was photographed near Toyota's European headquarters, reported on
  2026-11-02. Look under `RAFMAGN` in Toyota's list, where the hybrid
  Corolla does not count.
- **Volkswagen ID. Up** (city car, the ID. EVERY1 concept's production
  version), added 2026-12-28 at the owner's request, ahead of a reveal.
  Volkswagen has said 2027 and about €20.000, and made the name official on
  2026-12-29. 3,88 m long with four seats, on the MEB Entry platform, and
  expected from Palmela in Portugal, with sales reported for autumn 2027.
  The concept had 70 kW and aimed for at least 250 km WLTP, but the
  production car's power, battery and range are not confirmed, so wait for
  the reveal before estimating. Look on volkswagen.is's price list page and
  in Hekla's showroom.
- **XPENG P7+, L05 and the new P7**, added 2026-12-11. The P7+ saloon is
  already sold and assembled in Europe; the L05 SUV makes its European
  debut at the Brussels Motor Show in January 2027, and the new P7 saloon
  comes to Europe in Q2 2027. Look in XPENG's Icelandic list, which had none
  of them on 2026-12-03.

## Per make

| Make          | Entry point                                              | How to read it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audi          | https://www.audi.is/is/nyr-audi/verdlistar/              | **Read.** 403 to WebFetch and curl; the built-in browser loads it. Its "Nánar" links are PDFs on `www.hekla.is/static/files/efni/verdlistar/audi/` (`q4-e-tron.pdf`, `q6-e-tron.pdf`, `a6.pdf`), which curl fetches and `pdf text` reads. The e-tron GT and SQ6 are not in Audi's list.                                                                                                                                                                                                                                                         |
| Lexus         | https://www.lexus.is/new-cars/kynningarefni              | **Read.** The combined list is an iPaper flipbook at `kynningarefni.toyota.is/verdlistilexus`; run `scripts/ipaper-text.py` on it and look for the RZ and ES pages. One unlabelled "VERÐ": the pre-grant price.                                                                                                                                                                                                                                                                                                                                 |
| Mazda         | https://mazda.is/verdlistar                              | **Read.** Direct PDFs at `skjol.mazda.is/media/19/` (`mazda6e-verd.pdf`, `cx-6e.pdf`). Since the lists of 2026-11-02 `pdf text` reads the price rows, "Verð" before "Verð með" styrk; before that the table was an image, to render with `pdf pages` at scale 5.                                                                                                                                                                                                                                                                                |
| Mercedes-Benz | https://www.mercedes-benz.is/site/verdlistar/            | **Read.** Links go to Askja's issuu documents, one per model line; the electric GLC is `n_r_glc_ver_listi`, not `glc_verdlisti`. The site menu's "100% rafbílar" list names every EV, priced or not. Vans (EQT, EQV, eVito Tourer) are on `/vans/site/verdlistar/`. A "Sérverð" row is a temporary offer, not the list price.                                                                                                                                                                                                                   |
| Polestar      | https://brimborg.polestarimporter.com/is/verdlistar      | **Read.** Direct PDFs at `…/static/files/Polestar<N>/`, the filename ending in the list's date (`…_20260910.pdf`); `pdf text` reads the price rows; the first figure is the price, the second "Verð með 500.000 kr. styrk". Polestar 2 Performance is an option package on the base car, not a row.                                                                                                                                                                                                                                             |
| Porsche       | https://dealer.porsche.com/is/island/is-IS/nyir-bilar    | **Read.** The page prints only the entry trim's price ("Verð nú"). Every trim is in one PDF per model on `vefbordar-01.benni.is/pdf/` (`<id>-Macan-vef.pdf`, `-CayenneElectric-`, `-CayenneElectricCoupe-`, `-Taycan-VEF`, `-TaycanCrossTurismo-`; the id prefix changes with each list). The links are `p-link` elements, so find them in the built-in browser by walking shadow roots for "Sækja verðlista"; curl fetches the PDFs and their text layer holds the table. All cars are over the grant ceiling, so the one "Verð" is the price. |
| Škoda         | https://www.skoda.is/nyr-skoda/verdlistar                | Listing only. PDFs on `www.hekla.is/static/files/efni/verdlistar/skoda/` (`peaq`, `epiq`, `elroq`, `enyaq`); same route as Audi.                                                                                                                                                                                                                                                                                                                                                                                                                |
| Subaru        | https://www.subaru.is/verdlisti/                         | **Read.** One combined list on BL's issuu, `hallih/docs/subaru_ver__listi_sept2015lr` (the slug's date is not the list's), run through `scripts/issuu-pages.sh`: ten pages, two per model, the electric three first. "Verð kr." is the price; "M. styrk Orkusjóðs" has the grant off.                                                                                                                                                                                                                                                           |
| Tesla         | https://www.tesla.com/is_is                              | **Read.** 403 to WebFetch. The built-in browser reads every trim's "Staðgreiðsla" on `/is_is/model3/design` and `/is_is/modely/design`; see the notes of 2026-11-03, 11-10 and 11-22 below.                                                                                                                                                                                                                                                                                                                                                     |
| Toyota        | https://www.toyota.is/new-cars/kynningarefni             | **Read.** The list is an iPaper flipbook at `kynningarefni.toyota.is/verdlisti`; run `scripts/ipaper-text.py` on it and search for `RAFMAGN`. One unlabelled "VERÐ": the pre-grant price. It also holds the vans, crew cabs and both Hilux pickups, mild-hybrid and electric; none is in the car list, being N1, but the Proace Verso and Proace City Verso are. The built-in browser refuses this domain.                                                                                                                                      |
| Volkswagen    | https://www.volkswagen.is/is/kaup-tilbod/verdlistar.html | **Read.** PDFs on `www.hekla.is/static/files/efni/verdlistar/vw/` (`id3`, `neo`, `id4`, `id7`, `id-cross`, `id-polo`), and the ID. Buzz Pro langur on `vw-atvinnubilar/idbuzz_langur.pdf`, whose equipment says "5 sæta útfærslu" with no seat option, so the Pro is a 5; the GTX's `vw-atvinnubilar/idbuzz-people.pdf` offers 6 or 7. Same route as Audi.                                                                                                                                                                                      |

Hekla is the importer behind Audi, Škoda and Volkswagen, and its static PDFs
have not needed a browser.

## Makes with no page from the owner

BYD, Fiat, Ford, GWM, JAC, Jeep, KGM, Leapmotor, Maxus, Peugeot, Range Rover,
Suzuki, Volvo. Citroën and Opel are no longer sold; see the 2026-12-10 note. Some may be on the BL or Askja issuu pages; check
those listings first. Otherwise, the importer's site as linked from the existing
entries.

**BYD** (Vatt): each model page on byd.is, readable with curl, links a
"Verðskrá" PDF on `cdn.sanity.io/files/mcx434c9/production/`. The PDF has no
text layer, so render it with `pdf pages`; page 1 prints "Verð" (before the
grant) beside "Verð m/ styrk". The Atto 3 Evo is sold here as "EVO AWD", at
`/typur/evo-awd`. The PDF's `Last-Modified` header is its upload date. Read
for every model on 2026-10-21, from lists uploaded on 2026-08-17.

**JAC** (Suzuki bílar): jac.is is built like byd.is, on the same Sanity
project, with a page per model at `/typur/<model>` (`e30x`, `t9-ev`) linking a
"Verðskrá" and a "Tækniupplýsingar" PDF. Both PDFs have a text layer, so
`pdf text` reads them; the price list prints "Verð" (before the grant) beside
"Verð m/ styrk". Trust the PDFs over the model page's spec table: on
2026-10-23 the T9 page said 212 kW and 7.5 s where both PDFs said 70 + 150 kW
and 8.5 s. The Norwegian site, jacmotors.no, uses the same images at higher
resolution and is the place to look for a photo. Read on 2026-10-23, from
lists uploaded on 2026-04-01 (E30X) and 2026-08-06 (T9 EV). BYD and JAC
reissued every list on 2026-10-30, printing the 400.000 kr. grant; read on
2026-11-03 with no price changed. A BYD PDF renders its page small in the
middle of an A4 sheet, so crop the middle third at scale 4 to read the row.

**Ford** (Brimborg): each `ford.is/bill/<model>` page, readable with curl, links
its PDF, and `pdf text` reads it. The first figure is the price. The page's
"Tilboð" rows are offers on stock cars, not the list price. Read on 2026-10-31.
Brimborg said on 2026-12-15 that the Mustang Mach-E is no longer sold new,
though its page and June 2025 list were still up.

**KGM** (Bílabúð Benna): `kgm.benni.is/musso-ev/` and `/torres-evx/` link a PDF
under `wp-content/uploads/<year>/<month>/`. Its text layer loses most digits, so
render it with `pdf pages` at scale 3 or more. Read on 2026-10-31. When the
page is stuck behind Cloudflare, ask the owner for the PDF: on 2026-12-12
`wp-content/uploads/2026/10/102906-TorresEVX-vef.pdf` opened in their
browser, while curl and the built-in browser still got the Cloudflare check.

**Suzuki**: `suzuki.is/e-vitara/` links a PDF that `pdf text` reads, "Verð - Verð
m/ styrk" on one line. Read on 2026-10-31.

**Peugeot** (Brimborg): 403 to curl, so use the built-in browser. Each model
page prints "Fullt verð frá" per trim, before the grant, and links a PDF under
`/content/dam/peugeot/iceland/verdlistar/`. Read on 2026-10-31 from the pages.
By 2026-11-03 the pages had moved to `/tegundir/<model>/e-<model>.html`; the
old URLs redirect there, except `E-Traveller.html`, which is a 404, and the
menu no longer lists the e-Traveller. The e-308 and e-308 SW
share one PDF, `E-308.pdf`, which has a text layer but downloads rather than
opens in the browser; fetch it from a page on the site and inflate its
streams in the page to read it. On 2026-11-12 neither
the e-Rifter nor the e-Traveller had a page, a PDF, a sitemap entry or a car in
Brimborg's stock, and both are deprecated. `/sitemap.xml`, fetched from inside
the site in the built-in browser, lists every model page Peugeot still has.

**Not found on 2026-10-31**: Citroën, Opel and Volvo load in the built-in browser
but print no price on the model page. Porsche's pages come back with no text.
Fiat's list link on isband.is is a file download. GWM prints no price, and
Tesla's Model 3 page shows financing amounts by default.

**Still not found on 2026-11-03**: Volvo's configurator, `/is/build/<model>`,
says "Verð fæst hjá söluráðgjafa" in place of a price. `nyirbilar.brimborg.is`
lists only the cars in stock, not a price list. jeep.com/is lists only the
Avenger 4xe hybrid, and `isband.is/nyir-bilar/fiat/` is an old review.

**Tesla**: the built-in browser reads `/is_is/model3/design` and
`/is_is/modely/design` once the prices stop animating (wait a few seconds, or
the figures read as fractions of the real ones). "Staðgreiðsla" is the price
before the grant. Premium shows its Long Range trims only after a click on
it. Read on 2026-11-03. The Model Y page says a seven-seat layout comes with
Premium AWD, but no seat option could be selected.

**Leapmotor** (ÍSBAND): leapmotor.net/is prints no price, but
`isband.is/nyir-bilar/leapmotor/`, readable with curl, lists each car it sells
under the name it advertises, with "Listaverð" before the grant. Read on
2026-11-02. Its "með rafbílastyrk" figures deduct 500.000 kr., not
`grantAmount`, so take the Listaverð. The page's "Skoða verðlista" link,
`isband.is/nyir-bilar/verdlistar-baeklingar/verdlisti-leapmotor`, answers
with a PDF dated by `Last-Modified`. Its prices and specs are images, so
render the pages with `pdf pages` rather than `pdf text`.

**Placeholders**: Askja keeps a document's slug while a list is being reissued,
with one page that says so. On 2026-10-31 `kia_ev9_gt_verdlisti`, `eqt_verdlisti`,
`eqv_verdlisti` and `t-class_verdlisti` were placeholders, and still were on
2026-11-03; kia.com's EV9 page says "Verðlisti í vinnslu". The STARIA Electric
has moved from BL's main Hyundai list to `hyundai_fyrirt_kjalausnir`.

**Gaps seen on 2026-11-06**, each a car still in the list but missing from its
importer's current list: BL's Mini list (`mini_ver__listi_09.10.2017lr`, six
pages) has only the Cooper E and Countryman SE ALL4, though mini.is still
shows the Aceman; Lexus' 2026 list has no UX, and `lexus.is/car-models/ux-300e/`
redirects to `/new-cars`, which lists none; Škoda's November Elroq list starts
at the 85x; VW's November ID.3 list has only the ID.3 Pro; and Hyundai's
November list prices only the IONIQ 3's 61 kWh, though its page still offers
the 42,2 kWh. Hekla's PDFs carry a `Last-Modified` header worth checking
before reading them.

**Kia EV9**, read on 2026-11-06: the current list is `askja/docs/ev9_verdlisti` (Air, Earth and
GT-Line), linked from kia.com's EV9 page; `kia_ev9_gt_verdlisti` is the GT's
and was still a placeholder. kia.com's menu "Frá" figures can lag the lists:
it said 8.590.777 for the PV5 Passenger, which the list prices at 7.790.777.

**Found on 2026-11-06**, for makes that had no list here:

- **Volvo**: the site's "Kaupa" menu links a PDF per model on
  `azure-eu-assets.contentstack.com`, dated in the filename
  (`VOLVO_EX30_Verdlisti_20261028.pdf`). The menu sits in a shadow root, so
  open it in the built-in browser and walk shadow roots for "Verðlisti"; the
  links change with each upload. EX30, EX30 Cross Country, EX60, EX90 and ES90
  have one, and since November the EX40 and EC40 too. `pdf text` reads them;
  the one figure is the price before the grant. Brimborg's stock (`nyirbilar.brimborg.is/is/nyir-bilar?fueltype=2`,
  pages 1-7) shows what is on order and when, not the list price.
- **Range Rover** (BL): `landrover.is/range-rover/<model>/electric` links its
  model's list under `landrover.is/uploads/` (`RangeRover-verðlisti-14.10.2026.pdf`,
  `RRSport-Verðlisti-14.10.2026.pdf`); `pdf text` reads the EV rows, one column
  per trim, the first priced one the entry. Photos: rangerover.com's model page
  embeds 2560 px originals under `/content/dam/lrdx/global/l461/`; landrover.is
  serves at most 1600 px, and the media site 750 px.
- **Jeep and Fiat** (ÍSBAND): `isband.is/nyir-bilar/verdlistar-baeklingar/verdlisti-jeep/`
  and `.../verdlisti-fiat/` answer with the PDF itself, not a page, so the
  built-in browser offers a download; fetch them with curl and `pdf text`.
  The Jeep list sells the Avenger as the 4xe hybrid only; the Fiat list (January 2026) prints "Leitið til sölumanna" for the 500e.
  Both Fiats were marked gone on 2026-12-15, from the last read on 2026-12-10:
  the list was still January's, with the 500e unpriced, and ÍSBAND's showroom
  listed no Fiat.
- **GWM** (Hekla): `hekla.is/static/files/efni/verdlistar/ora/ora-03.pdf`, where
  the car is now the ORA 300 Pure.
  Marked gone on 2026-12-15: the list was still January's, with the old
  500.000 kr. grant, Hekla's showroom listed no ORA in stock, and ev-database
  had it discontinued in Europe since October 2026. Hekla was asked to confirm.
- **Opel and Citroën**: still none. opelisland.is links a van list through
  `/navigation-partials/…/brochures-pricelist.html`, but no car list was found.

**Read on 2026-11-10**: Askja reissued the Kia EV5, EV6 and PV5 lists and the
CLA list on 2026-11-09. The EV5 list now prints only the AWD, though kia.com's
EV5 page still names the front-wheel-drive car's 530 km. The PV5 list prices the
Passenger in Earth trim only. Polestar 5's list is now `polestar5_verdlisti_20261105.pdf`;
its second "Verð" is the showroom car with options, not a trim. Tesla's design
pages hold partial, still-animating figures while the browser pane is hidden;
a screenshot makes them render, after which `find` " kr" reads every trim.
Read that way the same day, every Model 3 and Model Y price was unchanged.

**Read on 2026-11-10, for makes that had no list here**:

- **Smart and XPENG** (Askja): their documents are not in the `?ps=100`
  listing. Each Smart model page on `smart.askja.is` links its list
  (`smart_verdlisti_140723` is the #1 whatever its slug says), and
  `xpeng.com/is/<model>` links `xpeng_ver_listar`. All four uploaded on
  2026-11-02. "Verð" is the price; a "sérverð" row (#5 Pulse) is an offer.
  The G9L was added on 2026-11-15 with estimated prices, ahead of any word
  from the importer: it has no page under `xpeng.com/is`, and
  `xpeng_ver_listar` was still the 2026-11-02 upload read above, which has
  no G9L. Both entries point at `xpeng.com/is` itself. XPENG is sold by
  Bílaumboðið Una, Askja's sister company, so the list stays on Askja's
  issuu while news goes on `bilaumbodiduna.is/frettir`. Check all three
  for the G9L each sweep, and replace the link, prices and delivery (a
  guessed `2027`) once they appear. The estimate's working is in PR #1769.
- **Volkswagen**: the ID. Buzz Pro (long wheelbase) is not on Hekla's Buzz
  list, which prices only the GTX; volkswagen.is links that list as
  `vw/idbuzz-people.pdf`, a 404. Hekla's showroom
  (`filter-gerd=volkswagen-atvinnubilar&filter-tegund=idbuzz-people-1`) had
  about eight new Pro cars on 2026-12-06, each "Verð áður 9.990.000 kr."
  and most on offer at 8.490.000. The Pro went in at 9.990.000, taken from
  that showroom. Each stock car's "Verðlisti" link,
  `vw/idbuzz_langur.pdf`, was a 404 that day. It may be run-out stock: check
  the showroom each sweep, and once no Pro is left and no list prices it,
  mark it `deprecated`.
- **Volkswagen**: the ID.3 Neo has its own list, `vw/neo.pdf`, linked from
  the verdlistar page and uploaded on 2026-11-10. `vw/id3.pdf` is still the
  ID.3 Pro alone, uploaded on 2026-11-04, so both are on sale. The ID.
  Tiguan was added on 2026-11-12 with an estimated price, from its model page
  `volkswagen.is/is/bilar/id-tiguan.html` (pre-orders open, no price); no
  `vw/id-tiguan.pdf` answered that day, and `vw/tiguan.pdf` is a 2025
  placeholder saying there is no list. Check for a list each sweep, and add
  the Pure and Pro (rear-wheel drive) only if Hekla lists them: it sells the
  ID.4 with four-wheel drive alone. Look for a 90 kWh R-Line too: Volkswagen
  UK has it coming in 2027, with a provisional 443 miles (about 713 km) WLTP
  and 10–80 % in about 20 min, reported by Electrek on 2026-12-22. The vans are
  under `vw-atvinnubilar/`, linked from `volkswagen.is/is/bilar/nyr-transporter.html`.
  Only the five-seat crew van is in the list, from
  `e-transporter_lshape_2026.pdf` (uploaded 2026-09-03), and only the short
  one, by the owner's choice on 2026-11-11. The plain panel vans are cargo vans and stay out.
- **Opel and Citroën** (Brimborg): still no price anywhere. The model pages
  print none and link only to Brimborg's stock, `nyirbilar.brimborg.is`,
  which held one diesel Opel van that day and does not list Citroën as a
  make. The ë-C4 page still offers it for order. Ask Brimborg, or treat the
  prices as unverified.
- **Still offered**, though missing from their importer's list: the Mini
  Aceman (mini.is offers a test drive and a quote) and the IONIQ 3's
  42,2 kWh (hyundai.is names both batteries). Askja's showroom,
  `syningarsalur.askja.is`, lists only an "EV5 AWD", while kia.com's EV5 page
  still describes the front-wheel-drive car.

**Settled on 2026-11-12**: the list takes M1 passenger cars only, so the
electric pickups and crew vans are N1 and left out: Toyota's Hilux and Proace
crew cabs, KGM's Musso EV, JAC's T9 EV, VW's e-Transporter in every body,
Ford's E-Transit vans, Isuzu's D-Max EV (BL) and Maxus' eTerron 9 (Vatt). The
Ford E-Tourneo Custom, eight seats, is an M1 people carrier on `ford.is/verdlistar`
(`assets.mango.is/media/21/EKHnwu_tourneo_c.pdf`, page `ford.is/bill/tourneo-kombi`)
and is not in the list yet, for want of a photo: look on `fromtheroad.ford.com`,
whose articles open only in a browser.

**Read on 2026-11-10**: BL reissued its Hongqi, MG, Nissan, Renault and Subaru
lists on 2026-10-31, KGM and Suzuki theirs on 2026-10-30, and every price
matched. Each BL model's table sits under its photo on an even page; crop the
band below the photo rather than reading the whole page. The Nissan list
prices the Ariya Evolve 4WD at 8.490.000 while nissan.is says "Verð frá
8.990.000"; the list was kept. Ford's PDFs are unchanged since June, and their
`Last-Modified` dates them.

**Read on 2026-11-12**: every price matched, so the sweep changed only
ranges. Škoda's November lists and VW's ID.4 list print lower WLTP figures
than the car list had (Epiq 435, ID.4 GTX 521), and Peugeot's model pages give
the AWD e-3008 500 km and e-5008 467 km, where the list had the
front-wheel-drive figure. The issuu listing's `documentId` starts with the
upload time as `yymmddHHMMSS`. BYD's and JAC's Sanity PDF links are
content-hashed, so a new upload gets a new link, and each answers with a
`Last-Modified` header. Volvo's electric-cars page now prints a "Verð frá"
for the EX60 alone, not for the EX40 and EC40. Peugeot's e-308 and e-308 SW
pages still print no price.

**Checked on 2026-11-14**: no newer list than the one last read for Audi,
BYD, Ford, GWM, JAC, KGM, Mazda, Polestar, Porsche, Range Rover, Škoda,
Suzuki, Volkswagen and Volvo (by `Last-Modified` or the dated filename), nor
on Askja's and BL's issuu listings beyond the Kia PV5 and Renault lists of
2026-11-13. Renault's put the R4 E-Tech up 200.000 kr. The PV5 list gives
the Passenger one rear row (one rear legroom figure, a 60:40 bench) and no
seat count, against the 7 in the car list. Peugeot's model pages moved again,
to `/tegundir/<number>/e-<number>.html` (`/tegundir/3008/e-3008.html`); the
prices render client-side, so `find` "verð frá" in the built-in browser.

**Read on 2026-11-16**: issuu now answers 403 to curl, both the profile
listings and the document pages, so `scripts/issuu-pages.sh` cannot find a
document id. Open `issuu.com/<publisher>?ps=100` in the built-in browser and
pull each `documentId` (`yymmddHHMMSS-<hash>`) and `uri` out of the page's
HTML with `javascript_exec`; `image.isu.pub/<documentId>/jpg/page_<n>.jpg`
still answers curl. BL reissued its BMW, MG and Hyundai lists and Askja its
GLA, GLB, GLC and CLA lists that day, and Brimborg the Mazda CX-6e's; every
price matched. The Peugeot pages now live on `peugeotisland.is`, as the car
list's links already say; `peugeot.is` is refused by the built-in browser.

**Checked on 2026-11-18**: no newer list than the one last read for Audi,
BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, KGM, Kia, MG, Mini,
Mercedes-Benz, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart,
Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated
filename or the issuu `documentId`. The lists without a date (Leapmotor,
Lexus, Peugeot, Tesla, Toyota) and Mazda's 6e, re-uploaded on 2026-11-16, were
read, and every price matched. Documents missing from an issuu listing (Smart,
XPENG, most Kia and Mercedes lists) can be dated from inside the built-in
browser on issuu.com: `fetch('/askja/docs/<slug>')` returns the page, and the
first `yymmddHHMMSS-<hash>` in it is the document's upload. xpeng.com/is now
has a "Hannaðu þinn G9L" button, but it opens the L03 configurator, and
`/is/model/g9l` is a 404, so the G9L is still unpriced. `vw/id-tiguan.pdf`
is still a 404. Toyota's list prints 330 km for the Proace City Verso, the
long body (the only one it sells), where the car list has 345 km and links
ev-database's short L1; the Proace Verso prints a span, 338–432 km. Both were
left for the owner.

**Read on 2026-11-19**: BL reissued its Hyundai and Renault lists on
2026-11-18 and Askja its C-Class list on 2026-11-16; every price matched. The
Hyundai list prints the STARIA Electric (450 km, against 399 in the car list)
on its own page again. Volvo's electric-cars page links an EX40 list for the
2027.5 model year (`VOLVO_EX40_MY27_5_Verdlisti_20261104.pdf`), the P8 AWD
in Plus and Ultra trims, though it prints 442 hö and 4,6 sek where the
configurator gives 300 kW; its Plus at 9.190.000 replaced the estimate. No EC40
list yet. The EX90 list (2026-11-03) prints 606 km for both versions.
landrover.is now answers 403 to curl; in the built-in browser,
`fetch('/range-rover/range-rover-sport/electric')` returns a page whose HTML
holds every model's list under `/uploads/`, still the 14.10.2026 ones. No newer
list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, JAC,
Jeep, KGM, Kia, Mazda, MG, Mini, Nissan, Polestar, Porsche, Range Rover,
Škoda, Smart, Subaru, Suzuki, Volkswagen and XPENG. The G9L's pages on
xpeng.com/is still redirect to a 404.

**Read on 2026-11-20**: BL re-uploaded its BMW and Hyundai lists on
2026-11-19, after that day's sweep had read them; every price matched. The
lists without a date (Lexus, Peugeot, Tesla, Toyota) were read too, and every
price matched. ÍSBAND's Leapmotor list is a PDF, last modified 2026-11-19, and
every price matched it. No newer list than the one last read for Audi, BYD,
Fiat, Ford, GWM, Hongqi, JAC, Jeep, Kia, Mazda, Mercedes-Benz, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG. `kgm.benni.is` did not answer curl within two
minutes, so KGM was not checked.

**Read on 2026-11-21**: BL re-uploaded its BMW list once more on 2026-11-20
at 14:53, after that day's sweep; every price matched. Volvo's electric-cars
page now links an EC40 list for the 2027.5 model year
(`VOLVO_EC40_MY27.5_Verdlisti_20261118.pdf`), its first, and a reissued EX40
list of the same date. Both sell only the P8 AWD, in Plus and Ultra trims;
the EC40 Plus lists at 9.190.000, the figure it had been given from the
EX40's, and the EX40 Plus is unchanged. Neither list has the older Twin
Motor versions the car list still carries. The undated lists (Lexus,
Peugeot, Tesla, Toyota) were read and every price matched. No newer list
than the one last read for Audi, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC,
Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen and
XPENG. `kgm.benni.is` again did not answer curl within 45 seconds.

**Read on 2026-11-22**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched. With the browser pane hidden, Tesla's
design pages animate their figures, but each page's inline scripts hold the
trims as option codes (`"$MT367":{…,"price":…}`, `"$MTY85"`), priced on
top of the model's base (`"long_name":"Model 3","price":4000000`) before
VAT. (base + trim) × 1.24 + 164.592 kr. gives every "Staðgreiðsla" in the
car list to the króna, so that sum reads them without a screenshot. No newer
list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi,
Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan,
Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG. `kgm.benni.is` refused curl and the built-in
browser alike.

**Read on 2026-11-23**: BL re-uploaded its BMW and Subaru lists that morning;
every price matched. The Subaru list is now eight pages, the three EVs on
pages 2, 4 and 6 (Uncharted, Solterra, e-Outback). The undated lists (Lexus,
Peugeot, Tesla, Toyota) were read and every price matched; the Lexus TZ is
still unpriced, and the XPENG G9L still has no page on xpeng.com/is nor any
word on `bilaumbodiduna.is/frettir`. No newer list than the one last read for
Audi, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault,
Škoda, Smart, Suzuki, Volkswagen, Volvo and XPENG. `kgm.benni.is` did not
answer curl within 30 seconds, so KGM was not checked.

**Read on 2026-11-24**: Hekla re-uploaded the Škoda Peaq list that morning.
It still sells only the 90x, at 9.190.000 for the Selection, 613 km, with
the third row standard, so every figure matched. Its second column is now
"Verð með Skodastyrk", a 500.000 kr. discount from Škoda itself, not the
grant (the car is over the ceiling); the first "Verð" stays the price. Askja
uploaded a new AMG GT list (`amg_gt_ver_listi`) on 2026-11-23 at 16:38. It
prints the same specs and ranges as the car list, a free four-seat option
(5 seats standard), and "Nánari upplýsingar hjá söluráðgjöfum" in place of
every price, so the 53, 55 and 63 keep the prices they were added with on
2026-11-05, unconfirmed. The undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; the Lexus TZ is still unpriced, the
XPENG G9L still has no page on xpeng.com/is, and `vw/id-tiguan.pdf` is
still a 404. No newer list than the one last read for Audi, BMW, BYD, Fiat,
Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG. `kgm.benni.is` did not answer curl within 30
seconds, so KGM was not checked.

**Read on 2026-11-25**: Brimborg re-uploaded the Mazda 6e list that morning
and cut its price 300.000 kr., to 6.090.000 (552 km, unchanged). The undated
lists (Lexus, Peugeot, Tesla, Toyota) were read and every price matched; the
Lexus TZ is still unpriced, the XPENG G9L's page on xpeng.com/is is still a
404, `vw/id-tiguan.pdf` is still a 404, and Peugeot's e-308 page still prints
no price. No newer list than the one last read for Audi, BMW, BYD, Fiat, Ford,
GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mercedes-Benz, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG. `kgm.benni.is` did not answer curl within 30
seconds, so KGM was not checked. `scripts/pdf.swift`, `scripts/issuu-pages.sh`
and `scripts/ipaper-text.py`, which SKILL.md names, are not in the repo: a
PDFKit reader was written in the scratchpad for `pdf text`, and the iPaper
page text is the run of long JSON strings in the flipbook's HTML.

**Read on 2026-11-26**: Hekla's Audi Q4 e-tron list carries a
`Last-Modified` of 2026-11-19 and its Škoda Elroq list one of 2026-11-24,
both newer than the sweeps since had recorded; every price in them matched
(Q4 45 quattro 9.490.000, Elroq 85x 7.190.000, RS 8.490.000), and both print
higher WLTP figures than the car list, which keeps the lower. Check each Hekla
PDF's header, not only the make's row. That reading was wrong, as
SKILL.md's "A list that beats the car" says: the Q4 was a facelift, and as of
2026-12-06 the Elroq 85 and 85x still point at ev-database pages it marks
discontinued since April 2026 (3033, 3372), where newer ones exist (3566,
3567). The undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; the Lexus TZ is still
unpriced, the XPENG G9L's page on xpeng.com/is is still a 404, and
`vw/id-tiguan.pdf` is still a 404. Peugeot's e-308 page still prints no price,
but it now links `/content/dam/peugeot/iceland/verdlistar/E-308.pdf`, last
modified 2026-11-09, which answers only from inside the site. No newer list
than the one last read for BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC,
Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Smart, Subaru, Suzuki, Volkswagen, Volvo and
XPENG. `kgm.benni.is` did not answer curl within 30 seconds, so KGM was not
checked. The helper scripts are now in this skill's `scripts/` folder, and
`pdf.swift` compiles as SKILL.md says.

**Read on 2026-11-27**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; the Lexus TZ is still unpriced, the XPENG
G9L's page on xpeng.com/is is still a 404 with no word on
`bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404. Each
Peugeot model page now links its own PDF under
`/content/dam/peugeot/iceland/verdlistar/` (`E-2008`, `E-3008`, `E-5008`,
last modified 2026-10-30; `E-308` 2026-11-09), so a `HEAD` from inside the
site dates them. `kgm.benni.is` answered curl again: its Torres EVX list is
still the 2026-10-30 upload. No newer list than the one last read for Audi,
BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, KGM, Kia, Leapmotor,
Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover,
Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG.

**Read on 2026-11-28**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; the Lexus TZ is still unpriced, the
ë-C5 Aircross page still prints no price and links no list, the XPENG G9L's
page on xpeng.com/is is still a 404 with no word on
`bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404. The
e-2008's page moved to `/tegundir/new-peugeot-2008--1-7e/e-2008.html`; the old
`/tegundir/Nyr-e-2008.html` now redirects to a 404, so its `sellerUrl` was
fixed. `/sitemap.xml` names the current page of every Peugeot model. Every
Askja and BL document's page holds one `documentId`, its own, so
`fetch('/<publisher>/docs/<slug>')` dates any of them, listed or not; the
newest were BL's Subaru and BMW (2026-11-23) and Askja's AMG GT (2026-11-23).
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer list
than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo
and XPENG.

**Read on 2026-11-29**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; the Lexus TZ is still unpriced, the
ë-C5 Aircross page still prints no price and links no list, the XPENG G9L's
page on xpeng.com/is is still a 404, and `vw/id-tiguan.pdf` is still a 404.
The Toyota list is dated 29.10.2026 on its accessory pages. landrover.is's
page HTML escapes the `/` in its list links as `\u002F`, so unescape them
before fetching; they are still the 14.10.2026 lists. `kgm.benni.is` showed
the built-in browser a Cloudflare challenge and curl a 403, so KGM was not
checked. No newer list than the one last read for Audi, BMW, BYD, Fiat, Ford,
GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG,
Mini, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru,
Suzuki, Volkswagen, Volvo and XPENG.

**Read on 2026-11-30**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; the Lexus TZ is still unpriced, the
ë-C5 Aircross page still prints no price and links no list, the XPENG G9L's
page on xpeng.com/is is still a 404 with no word on
`bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404. Every
Askja and BL document was dated from inside issuu; the newest are still
BL's Subaru and BMW and Askja's AMG GT, all of 2026-11-23. Peugeot's PDFs
keep their `Last-Modified` of 2026-10-30 (`E-308` 2026-11-09).
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer
list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi,
Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan,
Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG.

**Read on 2026-11-30**: BL reissued its MG, Nissan and Renault lists that
day (the Renault one shows no date on the listing; its `documentId` gives
it). The MG4 Urban list adds a 54 kWh Comfort at 4.190.000 below the 54 kWh
Premium's 4.590.000, so the Long Range entry dropped 200.000 kr. to the new
entry trim; a red "Design Edition" (54 kWh, 4.690.000) is a special edition,
not an entry. Every other MG, Nissan and Renault price matched, and every
range in the lists was at or above the car list's.

**Read on 2026-12-01**: Askja uploaded a new electric GLC list
(`n_r_glc_ver_listi`) on 2026-11-30, and both prices matched (300 4MATIC
11.990.000, 400 4MATIC 12.390.000); it prints 616 km for the 300, where the
car list keeps the lower 613. Its new GLE list (`n_r_gle_ver_listi`, same
day) is plug-in hybrids and AMG only. Hekla's Enyaq list carries a
`Last-Modified` of 2026-11-24, newer than the table had; it sells the 85x
(8.290.000) and RS (9.790.000), both matching. The undated lists (Lexus,
Peugeot, Tesla, Toyota) were read and every price matched; the Lexus TZ is
still unpriced, the ë-C5 Aircross page still prints no price and links no
list, and `vw/id-tiguan.pdf` is still a 404. xpeng.com/is now opens on the
G9L, whose only page is an interest list, `/is/campaign/G9L-Teaser`, with no
price or delivery; `/is/model/g9l` is still a 404 and `xpeng_ver_listar` is
still the 2026-11-02 upload. `kgm.benni.is` answered curl with 403, so KGM
was not checked. No newer list than the one last read for Audi, BMW, BYD,
Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG.

**Read on 2026-12-02**: Askja reissued the Kia EV2 and EV3 lists on
2026-12-01. The EV2 Long Range now comes in Air trim at 5.390.777, below the
Earth's 5.690.777, so the entry dropped 300.000 kr. to the new entry trim;
the EV2 Standard Range and every EV3 price matched, as did every range. The
EV2 list calls Light a four-seater, but Air and Earth have the 60:40 bench,
so it stays a 5. BL reissued its Hongqi list the same day, and both prices
matched. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every
price matched; the Lexus TZ is still unpriced, the ë-C5 Aircross page still
prints no price, the XPENG G9L still has only its interest list, and
`vw/id-tiguan.pdf` is still a 404. `kgm.benni.is` answered curl with 403, so
KGM was not checked. No newer list than the one last read for Audi, BMW, BYD,
Fiat, Ford, GWM, Hyundai, JAC, Jeep, Leapmotor, Mazda, Mercedes-Benz, MG,
Mini, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru,
Suzuki, Volkswagen, Volvo and XPENG.

**Read on 2026-12-03**: Askja (for Bílaumboðið Una) reissued `xpeng_ver_listar`
that morning as a December list: L03, G6, G9 and X9, every price matching, and
still no G9L, whose only page is its interest list. The G6 in it is the 2026
facelift ("Endurhlaðinn": 68,5 and 80,8 kWh, 185/218/358 kW, 12 min 10–80%,
„Veghæð“ 160 mm), which the car list had still carried as the discontinued
2023 car with ev-database's old ids 2181–2183. Its entries now point at
3402, 3275 and 3276 and take their figures, the range the lower of the
list's and ev-database's. BL uploaded `bmw_-_ver_listar_vinnslu` on
2026-12-02, a list for the i7 60 xDrive alone (23.990.000, 726 km), a car
not in the list. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read
and every price matched; the Lexus TZ is still unpriced, the ë-C5 Aircross
page still prints no price, and `vw/id-tiguan.pdf` is still a 404. The Lexus,
Tesla and Toyota rows of the table under "Per make" had been overwritten
with "Last read" cells and were restored. `kgm.benni.is` answered curl with
403, so KGM was not checked. No newer list than the one last read for Audi,
BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault,
Škoda, Smart, Subaru, Suzuki, Volkswagen and Volvo.

**Read on 2026-12-04**: BL reissued its MG list on 2026-12-03 at 16:46. The
MG4 Urban 54 kWh Comfort is now 4.390.000 (3.990.000 with the grant), where
the list of 2026-11-30 had it at 4.190.000, so the Long Range entry went back
up 200.000 kr.; every other MG price and range matched. ÍSBAND's Leapmotor
list carries a `Last-Modified` of 2026-12-03 and sells only the T03, B03X
Life and Design, B05 Design, B10 Design and C10 Design AWD, every price
matching; its red "Verð" beside each is a 100.000 kr. discount until the new
year on top of the grant, not the price. The undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; the Lexus TZ is still
unpriced, the ë-C5 Aircross page still prints no price, the XPENG G9L's
`/is/model/g9l` is still a 404, and `vw/id-tiguan.pdf` is still a 404.
Peugeot's model pages have moved again, to `/tegundir/<number>/e-<number>.html`
for the e-3008 and e-5008 as well; the old URLs redirect. Hekla's
`vw-atvinnubilar/e-transporter_lshape_2026.pdf` now answers 404 (the van is
N1 and not in the list). `kgm.benni.is` answered curl with 403, so KGM was
not checked. No newer list than the one last read for Audi, BMW, BYD, Fiat,
Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Mazda, Mercedes-Benz, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru,
Suzuki, Volkswagen, Volvo and XPENG.

**Read on 2026-12-05**: BL uploaded `bmw_-_ver_listar_vinnslu` on 2026-12-02,
a list for the i7 60 xDrive alone (23.990.000, 726 km), and the car went in.
Its page on bmw.is is `/is/all-models/bmw-7-series/sedan/bmw-i7-sedan.html`
(found in `/is/all-models.html`; curl times out on bmw.is, the browser
does not). BMW's specifications PDF for the 2026 7 Series, attached to
"The new BMW 7 Series." of 2026-10-20 on `newsroom.bmwgroup.com`, gives
145 mm unladen, and its long version says the standard air suspension
raises the body 20 mm, so 165 adjustable. The photo is P90636141 from the
same release.

**Read on 2026-12-05, the daily sweep**: BL re-uploaded its main BMW list
(`bmw_ver_listi_xdrive_26.02.2019_lr`) on 2026-12-04 at 14:31, now 30 pages
with the i7 60 xDrive on page 8 beside the others. Every price matched; it
prints 725 km for the i7, where the i7-only list had 726, so the range went
to 725. The page images OCR cleanly with macOS Vision
(`VNRecognizeTextRequest`), which finds every table without reading each
page. Hekla's `vw/id-polo.pdf` carries a `Last-Modified` of 2026-12-01 and
adds a 37 kWh Life (99 kW, 331 km) at 4.790.000 below the 52 kWh Life's
5.490.000, which matched; the 52 kWh now prints 453 km, so its range went
from 454 to 453. The 37 kWh was held back for want of a photo of its own,
and went in later the same day once one was found, the old slug
`volkswagen-id-polo-base` moving to the 52 kWh. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every price
matched; the Lexus TZ is still unpriced, the ë-C5 Aircross and ë-C4 pages
still print no price, the XPENG G9L's `/is/model/g9l` is still a 404 with no
word on `bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404.
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer list
than the one last read for Audi, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC,
Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki and Volvo.

**Read on 2026-12-06, the coverage check**: the importers' model menus,
under "Whether the list has every model", read against the car list. Two
cars went in. The Audi Q4 Sportback e-tron quattro is the second price
column of Hekla's `q4-e-tron.pdf` (2026-11-19): 9.790.000 beside the SUV's
9.490.000, 220 kW and "Allt að 543 km", the facelift's figures. The
Mercedes-AMG GT SUV 53 4MATIC+ has a page at
`mercedes-benz.is/new-models/amg-gt-suv/` and no price; Europe took orders
from 2026-10-20 at €113,050, with the 55 and 63 to follow in spring 2027.
It went in at an estimated 22.500.000, from the AMG GT 53 4-door's ratio of
195 kr./€ (Askja prices the AMG GT line above the rest of Mercedes, where
the ratios run 161–208), with `expectedDelivery` 2027. Its photo is from the
press kit "High-tech SUV with sports car DNA" on `media.mercedes-benz.com`,
whose "Show all" reveals 71 photos; `api.media.mercedes-benz.com/jsonapi/image/deliver/<id>/1920`
serves each at 1800 × 1200, the largest it has. The Q4 SUV's own `sellerUrl`
was a 404 and moved to `/is/models/q-4-e-tron-fl/q4-e-tron/q4-suv-e-tron/`,
and the entry was still the pre-facelift 45 quattro (210 kW, 488 km,
ev-database 2014) where the list prints the facelift. It took the new
version, `version` '2026': 220 kW, 6,2 s and 543 km from the list (its
ev-database page, 3589, says 558), renamed "quattro", as the facelift
drops the 45 (the old slug is in `movedSlugs`), with a new photo from Audi's
press set for the facelift, A260689 (Plasma blue, by the sea).

BL's Mini list (uploaded 2026-11-06) has a "MINI COOPER E" row
at 52,4 kWh, 160 kW and 6.490.000: that is the car the list calls the
Cooper SE, so no Cooper E went in. Seen and not added: the Kia PV7 (no
price, and likely a van), the Aiways U5 (a dormant 2024 list), the Citroën
ë-C3 (a homepage photo only) and the BMW iX4 (in BL's model registry only).

Askja's EV page prints the smart #5 Pulse from 7.990.000, where the car list
has the price list's 8.290.000: the 7.990.000 is the list's "sérverð" offer
row, so the price stays.

The GT SUV's ground clearance is not
published yet: the press kit's technical data stops at length, width and
height and says only "commanding ground clearance", ev-database and the
spec sites leave it blank, and Japan does not sell it. It has three-stage
air suspension, so look again when its Japanese DI or a launch review
gives one.

**Read on 2026-12-06, the Elroq**: Hekla's `skoda/elroq.pdf` (2026-11-24)
sells the 85x (Selection 7.190.000, Sportline 7.890.000) and the RS
(8.490.000), and no longer the rear-wheel-drive 85, which the list already
had `deprecated`. The 85x was still the 2025 car on ev-database page 3372
(210 kW, 6,6 s); it took the April 2026 version, page 3567, with `version`
'2026': 220 kW, 6,2 s, 82 kWh nominal, 30 min 10–80% and 573 km, Hekla's
figure under the page's 576. The RS was already on its current page, 3568,
but kept the older RS's 79 kWh and 29 min; it now has the page's 82 kWh and
30 min, and Hekla's 551 km under the page's 561. Hekla prints 29 min "í 80%"
for both. The photos are unchanged, as the 2026 update did not change the
car's looks.

**Read on 2026-12-07**: BL uploaded two Renault van lists that morning
(`nm019769_bl_atvinnub_lar_16bls_jan_2024_hq` and
`renault_avinnub__lar_ver__listi_sep`). Their electric rows are the Kangoo,
Trafic and Master E-Tech vans and the Kangoo Crew Cab, all N1 and priced
"án vsk"; the passenger Trafic (Combi, SpaceClass) is diesel only, so
nothing went in. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read
and every price matched; the Lexus TZ is still unpriced, and the RZ page
heads the 550e "VÆNTANLEGUR" though its entry has no `expectedDelivery`.
Peugeot's pages now load as `peugeot.is` in the built-in browser
(`peugeotisland.is` redirects there), and `/sitemap.xml` and the PDFs'
`Last-Modified` answer from it; the e-308 and e-308 SW pages still print no
price. The ë-C5 Aircross and ë-C4 pages still print no price and link no
PDF, the XPENG G9L's `/is/model/g9l` is still a 404, and
`vw/id-tiguan.pdf` and `vw/idbuzz_langur.pdf` are still 404s. Hekla's
showroom still has eight ID. Buzz Pro Langur, seven in stock, each "Verð
áður" or priced 9.990.000. `kgm.benni.is` showed the built-in browser a
Cloudflare challenge, so KGM was not checked. No newer list than the one
last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep,
Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche,
Range Rover, Renault (cars), Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo
and XPENG.

**Audi Q4 towing, checked on 2026-12-07**: 1.800 kg for the Q4 and Q4
Sportback quattro, from the "Dráttargeta m. hemlum" row of Hekla's
`q4-e-tron.pdf` (the spec page dated November 2026); GoingElectric lists both
at 1.800 too. Audi's own sheets of May 2026 say 1.400 at 8% and 1.200 at 12%,
and ADAC still shows 1.200: Audi raised the figure around October 2026, so
those are older, not a correction.

**Read on 2026-12-08**: BL reissued its Renault list
(`renault_ver__listi___g__st_2015lr`) that morning at 10:34, ten pages, the
R5 on page 2, the R4 on 4 and the Scenic on 8. Every price matched (R5 40 kWh
4.990.000, 52 kWh 5.490.000; R4 5.590.000; Scenic 60 kWh 6.490.000, 87 kWh
7.390.000), and every range was at or above the car list's. The page images
OCR cleanly with macOS Vision. The undated lists (Lexus, Peugeot, Tesla,
Toyota) were read and every price matched; Toyota's still prints 30.11.2026 on
its accessory pages. The Lexus TZ is still unpriced, the ë-C5 Aircross and
ë-C4 pages still print no price, the XPENG G9L's `/is/model/g9l` is still a
404, and `vw/id-tiguan.pdf` and `vw/idbuzz_langur.pdf` are still 404s.
Hekla's showroom still has eight ID. Buzz Pro Langur at 9.990.000.
`kgm.benni.is` showed the built-in browser a Cloudflare challenge and curl a
403, so KGM was not checked. No newer list than the one last read for Audi,
BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Škoda,
Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG.

**Read on 2026-12-09**: Brimborg re-uploaded Ford's Capri, Explorer and Puma
PDFs that morning (10:45). Prices are unchanged (Capri 8.090.000, Explorer
7.890.000, Puma 4.890.000). The Capri and Explorer rows read "LR AWD
Rafmagn/77 kWh", 1.800 kg towing, 577 and 553 km and 27 min 10–80%: the car
ev-database has as MY26 (`/car/3453/…Capri…`, `/car/3455/…Explorer…`), whose
figures match the list exactly, including the Capri's 4.634 mm length. The
entries still pointed at the MY25 pages (84/79 kWh, 1.200 kg), so they took
the MY26 figures and links. No `version` was set: Wayback's copies of the
April Capri list (`skjol.ford.is/media/21/capri.pdf?v=1775664937`) and the
June Explorer list (`assets.mango.is/media/21/out_If_explorerr.pdf?v=1781275465`)
print the same figures, so Brimborg has sold this car since the spring and
the entries were stale, not news. Only the grant column changed. The
Explorer was renamed from ER AWD to LR AWD, Brimborg's name, with the old
slug in `movedSlugs.ts`. Ford's model menu on ford.is still shows the old
79 kWh and 1.200 kg on its cards. ÍSBAND re-uploaded the Leapmotor list on
2026-12-08 at 16:24; every price matched. `vw-atvinnubilar/idbuzz_langur.pdf`
(not `vw/idbuzz_langur.pdf`, still a 404) answers, a list of October 2026
pricing the ID. Buzz Pro langur at 9.990.000 and 476 km, so the Pro's range
went from ev-database's 499 to 476; it prints no seat count. A quickly written
Vision script returned no text for Leapmotor's page images this time, though
the runs of 12-05 and 12-08 OCR'd them cleanly; the prices were read from
the images instead, from the middle of a scale-8 render. The
undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every price
matched; Toyota's still prints 30.11.2026. The Lexus TZ is still unpriced, the
ë-C5 Aircross and ë-C4 pages still print no price, the XPENG G9L's
`/is/model/g9l` now redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. `kgm.benni.is` answered curl with 403, so KGM was not checked. No newer
list than the one last read for Audi, BMW, BYD, Fiat, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche,
Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volvo and XPENG.

**Read on 2026-12-10**: Brimborg re-uploaded the Mazda CX-6e list that
morning (09:17). It now prints one row, Takumi, 78 kWh, 189 kW, 484 km, at
6.690.000 (6.290.000 with the grant), so the entry dropped 200.000 kr. from
6.890.000; the range matched, and the 60:40 rear bench confirms 5 seats. The
undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every price
matched; Toyota's still prints 30.11.2026. The Lexus TZ is still unpriced,
the ë-C5 Aircross page still prints no price and links no PDF, the XPENG
G9L's `/is/model/g9l` still redirects to `/is/404` with no word on
`bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404. Askja
uploaded a GLE list that morning, plug-in hybrids and AMG only.
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer list
than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Leapmotor, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen,
Volvo and XPENG.

**Read on 2026-12-11**: the undated lists (Lexus, Peugeot, Tesla, Toyota)
were read and every price matched; Toyota's still prints 30.11.2026, and the
Lexus TZ is still unpriced. The e-5008 page confirms seven seats. Peugeot's
`/sitemap.xml` now gives the e-2008's page as `/tegundir/2008/e-2008.html`;
the old address the car list links still answers. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404` with no word on
`bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still a 404. Hekla's
showroom still has eight ID. Buzz Pro Langur at 9.990.000. The Tesla and
Volkswagen rows of the table under "Per make" had again been overwritten with
"Last read" cells and were restored. `kgm.benni.is` showed the built-in
browser a Cloudflare challenge and curl a 403, so KGM was not checked. No
newer list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM,
Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru,
Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename
or the issuu `documentId`.

**Read on 2026-12-12, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
30.11.2026, and the Lexus TZ is still unpriced. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is
still a 404. Hekla's showroom has eight ID. Buzz Pro Langur, each at or
from 9.990.000 and each listed as „5 Sæta“, as the car list gives the
Pro. No watch-list car was in
`bl.overcast.is/api/cars/`. No newer list than the one last read for Audi,
BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor,
Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover,
Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by
`Last-Modified`, the dated filename or the issuu `documentId`. KGM was read
earlier the same day.

**Read on 2026-12-13, the daily sweep**: Hekla's ID. Cross list is
`vw/id-cross.pdf`, last modified 2026-12-09 13:26; the `vw/idcross.pdf` the
table under "Per make" named is a 404, so the sweeps since had not seen it.
volkswagen.is's verdlistar page links every VW list, so take the paths from
there. It sells the 52 kWh Life at 6.190.000, which matched, and Style at
6.690.000, and prints 426 km where the car list had 427 and ev-database's
page (3673) 429, so the range went to 426; the 60:40 rear bench confirms 5
seats. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every
price matched; Toyota's still prints 30.11.2026, and the Lexus TZ is still
unpriced. A quick search of Tesla's inline scripts found the trims' option
codes but no price beside them, so the sum of 2026-11-22 was not used; a
screenshot and then `find` " kr" read every trim, Premium's after a click.
The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`, and
`vw/id-tiguan.pdf` is still a 404. No watch-list car was in
`bl.overcast.is/api/cars/`. `kgm.benni.is` showed the built-in browser a
Cloudflare challenge and curl a 403, so KGM was not checked. No newer list
than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volvo and
XPENG, by `Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-14, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
30.11.2026, and the Lexus TZ is still unpriced. Porsche's dealer site,
`dealer.porsche.com/is/island/…`, answered 404 on every page, the model
pages the car list links included, and `porsche.is` redirects to it, so
Porsche was not checked; if it stays down, find where Benni moved the lists.
The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`, and
`vw/id-tiguan.pdf` is still a 404. No watch-list car was in
`bl.overcast.is/api/cars/`. `kgm.benni.is` answered curl with 403, so KGM
was not checked. No newer list than the one last read for Audi, BMW, BYD,
Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Range Rover, Renault, Škoda,
Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the
dated filename or the issuu `documentId`.

**Read on 2026-12-15, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched. Toyota's list now prints
14.12.2026 on its accessory pages, with every price and range as before.
Peugeot's `E-2008.pdf` carries a `Last-Modified` of 2026-12-14 16:06; it
sells the Allure at 5.290.000 and the GT Exclusive at 5.690.000, both 54 kWh
and 406 km, so the entry matched. The Lexus TZ is still unpriced, the XPENG
G9L's `/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf`
is still a 404. Hekla's showroom still has six ID. Buzz Pro Langur, each
„5 Sæta“ at or from 9.990.000, as the car list gives the Pro. No
watch-list car was in `bl.overcast.is/api/cars/`. `kgm.benni.is` answered
curl with 403, so KGM was not checked. Porsche was read earlier the same
day. No newer list than the one last read for Audi, BMW, BYD, Fiat, Ford,
GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG,
Mini, Nissan, Polestar, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename or the
issuu `documentId`.

**Read on 2026-12-17, the daily sweep**: BL re-uploaded its Renault list
that morning (`documentId` 261217111643), along with two van lists; it sells
the R5 at 4.990.000 (40 kWh) and 5.490.000 (52 kWh), the R4 at 5.590.000 and
the Scenic at 6.490.000 (EV60) and 7.390.000 (EV87), so every price matched.
It prints 415 km for the R4 and 625 km for the Scenic EV87, above the 407 and
623 the car list keeps by the lower-of-two rule, so no range moved. The undated lists (Lexus,
Peugeot, Tesla, Toyota) were read and every price matched; Toyota's still
prints 14.12.2026, and the Lexus TZ is still unpriced. Porsche's page still
links the `102906-…` and `102926-…` lists of 2026-10-30. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is
still a 404. Hekla's showroom has seven ID. Buzz Pro Langur, each „5 Sæta“
at or from 9.990.000. No watch-list car was in `bl.overcast.is/api/cars/`.
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer list
than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and
XPENG, by `Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-18, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, and the Lexus TZ is still unpriced. The ID. Buzz GTX list is
`vw-atvinnubilar/idbuzz-people.pdf` (2026-11-04), as volkswagen.is's
verdlistar page links it; `vw/idbuzz-people.pdf` is a 404. Hekla's showroom
has seven ID. Buzz Pro Langur, each „5 Sæta“ at or from 9.990.000, and two
configured GTX stock cars. The XPENG G9L's `/is/model/g9l` still redirects
to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. No watch-list car was
in `bl.overcast.is/api/cars/`. `kgm.benni.is` answered curl with 403, so
KGM was not checked. No newer list than the one last read for Audi, BMW,
BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault,
Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by
`Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-19, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Tesla's Model 3 Performance
still reads 8.167.502 once the page settles. Peugeot's PDFs keep their
`Last-Modified` (`E-2008` 2026-12-14, `E-308` 2026-11-09, the rest
2026-10-30). The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`
with no word on `bilaumbodiduna.is/frettir`, and `vw/id-tiguan.pdf` is still
a 404. Hekla's showroom has seven ID. Buzz Pro Langur, each „5 Sæta“ at or
from 9.990.000. No watch-list car was among the 305 in
`bl.overcast.is/api/cars/`. `kgm.benni.is` answered curl with 403 and showed
the built-in browser a Cloudflare challenge, so KGM was not checked. No newer
list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi,
Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan,
Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename or the
issuu `documentId`.

**Read on 2026-12-20, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. The XPENG G9L's `/is/model/g9l` still redirects to
`/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has seven
ID. Buzz Pro Langur, each „5 Sæta“ at or from 9.990.000. No watch-list car
was among the 304 in `bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`.
`kgm.benni.is` answered curl with 403, so KGM was not checked. No newer list
than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai,
JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar,
Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen,
Volvo and XPENG, by `Last-Modified`, the dated filename or the issuu
`documentId`.

**Read on 2026-12-21, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. The newest issuu uploads are still Askja's of 2026-12-11 and
BL's of 2026-12-17, both read. The XPENG G9L's `/is/model/g9l` still
redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's
showroom has seven ID. Buzz Pro Langur, each „5 Sæta“ at or from 9.990.000.
No watch-list car was among the 304 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403, so KGM
was not checked. No newer list than the one last read for Audi, BMW, BYD,
Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda,
Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault,
Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by
`Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-22, the daily sweep**: BL re-uploaded its Mini list that
morning (`documentId` 261222113340, six pages). The Countryman SE ALL4 is now
7.390.000 (6.990.000 with the grant), where it was 7.990.000, so the entry
dropped 600.000 kr.; its 399–432 km and five seats matched. The Cooper E
(6.490.000, 377–402 km, four seats), the car list's Cooper SE, matched too,
and there is still no Aceman. The list prints the Countryman's towing as
750 kg braked and 1.200 kg unbraked, most likely the two labels swapped, so
the entry keeps 1.200. The undated lists (Lexus, Peugeot, Tesla, Toyota) were
read and every price matched; Toyota's still prints 14.12.2026, the Lexus TZ
is still unpriced, and Peugeot's PDFs keep their `Last-Modified`. The XPENG
G9L's `/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is
still a 404. Hekla's showroom has six ID. Buzz Pro Langur, each „5 Sæta“ at or
from 9.990.000. No watch-list car was among the 295 in
`bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`. ev-database
answered the first car page with 429, so none was read. `kgm.benni.is`
answered curl with 403, so KGM was not checked. No newer list than the one
last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep,
Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Nissan, Polestar, Porsche, Range
Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by
`Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-23, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. Askja's one new upload (`documentId` 261222141130) is a GLE
list, plug-in hybrids and AMG only. The XPENG G9L's `/is/model/g9l` still
redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom
has six ID. Buzz Pro Langur, each „5 Sæta“ at or from 9.990.000. No watch-list
car was among the 292 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403, so KGM was
not checked. No newer list than the one last read for Audi, BMW, BYD, Fiat,
Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz,
MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart,
Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated
filename or the issuu `documentId`.

**Read on 2026-12-23, the cars due „lok 2026“**: none was in stock. Hekla's
showroom had eight ID. Polo 52 kWh, all „Væntanlegur“, and no ID. Polo 37 kWh
or ID.3 Neo; `bl.overcast.is/api/cars/` had the IONIQ 3 in the 61 kWh only.
All five moved to „fyrri hluta 2027“, as did the ID. Polo GTI, which has one
„Væntanlegur“ at Hekla. No importer gave a date, so look again in the new
year. The GTI has no price list; its showroom card asks 7.420.000 with
630.000 of options, so its price is 6.790.000, in place of the estimate. A
showroom price includes the options under „Innifalinn aukabúnaður“ on the
car's own page: take them off before comparing it with a list price.

**Read on 2026-12-24, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. Askja's EV page has the PV5 Passenger from 8.690.777, the
price before its list of 2026-12-11, which has it at 8.590.777; the list was
kept. The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`, and
`vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 154 cars, six of them
ID. Buzz Pro Langur, each „5 Sæta“ at or from 9.990.000, and every ID. Polo
still „Væntanlegur“. Its shortest card names are about ten characters
(„VW ID.4 GTX“), so do not filter cards by length. No watch-list car was
among the 292 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `scripts/issuu-pages.sh` works with curl again.
`kgm.benni.is` answered 403, so KGM was not checked. No newer list than the
one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep,
Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche,
Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and
XPENG, by `Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-25, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. The stock of every car out of production is as it was on
2026-12-24. bmw.is lists only 12 of its 36 new cars until „Sýna meira“ is
clicked twice, so load them all before counting. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 154 cars, six of them ID. Buzz Pro Langur, each
„5 Sæta“ at 9.990.000, and every ID. Polo still „Væntanlegur“. No watch-list
car was among the 292 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403, so KGM was
not checked. No newer list than the one last read for Audi, BMW, BYD, Fiat,
Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz,
MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart,
Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated
filename or the issuu `documentId`.

**Read on 2026-12-26, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. The Volvo EX40 P8 AWD has arrived: Brimborg has two "Á
lager" (300 kW, 408 hö), both "Frátekinn", so its `expectedDelivery` came
off. The EC40 P8 AWD is only "Í pöntun", three due in December, so look
again. Of the older Twin Motors, 325 kW, two EX40 (one of them reserved) and
one EC40 are left. The stock of every car out of production is as it was on
2026-12-25. The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`, and
`vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 154 cars, six of them
ID. Buzz Pro Langur, each at 9.990.000, and every ID. Polo still
„Væntanlegur“. No watch-list car was among the 292 in
`bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`. `kgm.benni.is`
answered curl with 403, so KGM was not checked. No newer list than the one
last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep,
Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche,
Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and
XPENG, by `Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-27, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. The stock of every car out of production is as it was on
2026-12-26. The Volvo EC40 P8 AWD is still only "Í pöntun", three due in
December. BL has four IONIQ 3 in stock, all the 61 kWh, so the Standard Range
stays expected. The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`,
and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 154 cars, six of
them ID. Buzz Pro Langur, each at 9.990.000, and every ID. Polo still
„Væntanlegur“. No watch-list car was among the 292 in
`bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`. `kgm.benni.is`
answered curl with 403, so KGM was not checked. No newer list than the one
last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep,
Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche,
Range Rover, Renault, Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and
XPENG, by `Last-Modified`, the dated filename or the issuu `documentId`.

**Read on 2026-12-28, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. Brimborg has one EX40 Twin Motor left (325 kW, `EGU27`), the
reserved one having gone, and now three EX40 P8 AWD "Á lager", one of them
(`IRZ66`) not reserved. The EC40 P8 AWD is still only "Í pöntun", three due in
December. Brimborg's list holds 205 cards on seven pages; read the power from
the JSON after each card, or from the car's own page, `/nyir-bilar/bill/<id>`.
Hekla also serves `audi/a6-e-tron.pdf`, `Last-Modified` 2026-09-21, whose prices
and ranges are those of `audi/a6.pdf`, both headed March 2026. bmw.is's „Sýna
meira“ answers a real click, not a scripted one. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 154 cars, six of them ID. Buzz Pro Langur, each „5
Sæta“ and 9.990.000 before any offer, and every ID. Polo still „Væntanlegur“.
No watch-list car was among the 290 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403, so KGM was
not checked. No newer list than the one last read for Audi, BMW, BYD, Fiat,
Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz,
MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart,
Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated
filename or the issuu `documentId`.

**Read on 2026-12-29, the daily sweep**: BL re-uploaded its Mini list on
2026-12-28 (`documentId` 261228134207). Both prices matched (Cooper E, the car
list's Cooper SE, 6.490.000; Countryman SE ALL4 7.390.000), and there is still
no Aceman. It now prints the Countryman's towing the right way round, 1.200 kg
braked and 750 unbraked, as the entry has it. Volvo's electric-cars page links
EX40 and EC40 lists dated 2026-12-18 in their filenames, which the sweeps since
had missed: open the page and read the filenames each time. Both Plus prices
are still 9.190.000, and the 538 and 550 km are above the 536 and 549 the car
list keeps by the lower-of-two rule. They print a „Veghæð“ of 18,1 cm (EX40)
and 17,7 cm (EC40), against the car list's 175 and 171 mm; the owner took
the lists' figures for every Volvo on 2026-12-30.
The undated lists (Lexus, Peugeot, Tesla, Toyota) were read and every price
matched; Toyota's still prints 14.12.2026, the Lexus TZ is still unpriced, and
Peugeot's PDFs keep their `Last-Modified`. The stock of every car out of
production is as it was on 2026-12-28. The EC40 P8 AWD is still only "Í
pöntun", three due in December, and Brimborg's one ES90 on order is due in
August 2027, so the car list says „síðsumars 2027“ since 2026-12-30. The
XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 153 cars, six of them ID. Buzz Pro Langur, each „5
Sæta“ and 9.990.000 before any offer, and every ID. Polo still „Væntanlegur“.
No watch-list car was among the 286 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403 and showed
the built-in browser a Cloudflare challenge, so KGM was not checked. No newer
list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi,
Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Nissan,
Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen and XPENG, by `Last-Modified`, the dated filename or the issuu
`documentId`.

**Read on 2026-12-30, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. Volvo's lists are linked from
`volvocars.com/is/cars/electric-cars/`; `/is/electric-cars/` is a 404. The
first Volvo EC40 P8 AWD is "Á lager" at Brimborg (300 kW, `HSX38`), reserved,
with three more "Í pöntun" for December and January. One Polestar 2 Long Range
Dual Motor fewer is left there than on 2026-12-29; the stock of every other
car out of production is unchanged. The XPENG G9L's `/is/model/g9l` still
redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom
has 150 cars, six of them ID. Buzz Pro Langur, each „5 Sæta“ and 9.990.000
before any offer, and every ID. Polo still „Væntanlegur“. No watch-list car was
among the 274 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. issuu's profile listings answered curl with 403,
so its documents were dated in the built-in browser. `kgm.benni.is` answered
curl with 403, so KGM was not checked. No newer list than the one last read for
Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor,
Mazda, Mercedes-Benz, MG, Mini, Nissan, Polestar, Porsche, Range Rover, Renault,
Škoda, Smart, Subaru, Suzuki, Volkswagen, Volvo and XPENG, by `Last-Modified`,
the dated filename or the issuu `documentId`.

**Read on 2026-12-31, the daily sweep**: BL re-uploaded its BMW list on
2026-12-30 at 13:16 (`documentId` 261230131622, 30 pages), after that day's
sweep had read the listing; every price and range matched. It still prices both
i4 and the iX xDrive 60, which are marked gone here. macOS Vision again
returned no text for the page images, so the tables were read from crops of the
even pages, the band 740–1000 pixels down. The undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, and Peugeot's PDFs keep their
`Last-Modified`. One Mercedes-Benz EQA fewer is left at Askja and one Polestar 2
Long Range Dual Motor fewer at Brimborg, the reserved one, than on 2026-12-30;
the stock of every other car out of production is unchanged. The XPENG G9L's
`/is/model/g9l` still redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 150 cars, six of them ID. Buzz Pro Langur, each „5
Sæta“ and 9.990.000 before any offer, and every ID. Polo still „Væntanlegur“.
No watch-list car was among the 294 in `bl.overcast.is/api/cars/`, nor on
`askja.is/rafdrifnir-bilar`. `kgm.benni.is` answered curl with 403, so KGM was
not checked. No newer list than the one last read for Audi, BYD, Fiat, Ford,
GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename or the issuu
`documentId`.

**Read on 2027-01-01, the daily sweep**: the undated lists (Lexus, Peugeot,
Tesla, Toyota) were read and every price matched; Toyota's still prints
14.12.2026, the Lexus TZ is still unpriced, Peugeot's e-308 page still prints no
price, and its PDFs keep their `Last-Modified`. The stock of every car out of
production is as it was on 2026-12-31. The XPENG G9L's `/is/model/g9l` still
redirects to `/is/404`, and `vw/id-tiguan.pdf` is still a 404. Hekla's showroom
has 150 cars, six of them ID. Buzz Pro Langur, each „5 Sæta“ and 9.990.000
before any offer, and every ID. Polo still „Væntanlegur“. No watch-list car was
among the 294 in `bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`.
`kgm.benni.is` answered curl with 403, so KGM was not checked. No
newer list than the one last read for Audi, BMW, BYD, Fiat, Ford, GWM, Hongqi,
Hyundai, JAC, Jeep, Kia, Leapmotor, Mazda, Mercedes-Benz, MG, Mini, Nissan,
Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename or the issuu
`documentId`.

**Read on 2027-01-02, the daily sweep**: ÍSBAND re-uploaded its Leapmotor list
on 2027-01-01 at 15:01, without the discount that ran until the new year. The
B03X Life (3.690.000), B03X Design (4.290.000) and B05 Design (4.690.000) each
went up 200.000 kr., the B10 Design (5.190.000) and C10 Design AWD (6.390.000)
each came down 100.000, and the T03 is still 2.890.000; the red column is now the
price with the 400.000 kr. grant. The "Listaverð" of all six on
`isband.is/nyir-bilar/leapmotor/` agrees. The PDF's price rows now have a text
layer, so `pdf text` reads them. Every range is at or above the car list's. The
B10 row prints 67,6 kWh, but its 8 s and 750 kg towing are those of the
ev-database page the entry links (3233), not of the newer 68,7 kWh car (3869),
so the link stayed. The undated lists (Lexus, Peugeot, Tesla, Toyota) were read
and every price matched; Toyota's still prints 14.12.2026, the Lexus TZ is still
unpriced, Peugeot's e-308 page still prints no price, and its PDFs keep their
`Last-Modified`. The stock of every car out of production is as it was on
2027-01-01. The XPENG G9L's `/is/model/g9l` still redirects to `/is/404`, and
`vw/id-tiguan.pdf` is still a 404. Hekla's showroom has 150 cars, six of them ID.
Buzz Pro Langur, each „5 Sæta“ and 9.990.000 before any offer, and every ID. Polo
still „Væntanlegur“. No watch-list car was among the 294 in
`bl.overcast.is/api/cars/`, nor on `askja.is/rafdrifnir-bilar`. `kgm.benni.is`
answered curl with 403 and showed the built-in browser a Cloudflare challenge, so
KGM was not checked. No newer list than the one last read for Audi, BMW, BYD,
Fiat, Ford, GWM, Hongqi, Hyundai, JAC, Jeep, Kia, Mazda, Mercedes-Benz, MG, Mini,
Nissan, Polestar, Porsche, Range Rover, Renault, Škoda, Smart, Subaru, Suzuki,
Volkswagen, Volvo and XPENG, by `Last-Modified`, the dated filename or the issuu
`documentId`.

**Brimborg stopped selling Citroën and Opel** (its email of 2026-12-10):
it no longer sells either make, which is why no price list was ever found,
and keeps servicing them. The ë-C4, Frontera and both Grandlands are marked
`deprecated` from that day; the two ë-C5 Aircross, only ever expected, were
taken out. Skip both makes in a sweep unless another importer takes them on.

**Checked on 2026-12-10**, the cars whose price had not moved longest, on
the importers' sites, lists and stock rather than in a sweep:

- **Marked `deprecated`**: the Audi e-tron GT (its model page's "Verðlisti"
  links `audi/e-tron-gt.pdf`, a 404, and Hekla's showroom has none) and SQ6
  (not in the Q6 list nor on audi.is); the BMW i5 eDrive40 and M60 (bmw.is
  still shows the i5, but its list link is BL's main list, which has none,
  and `bl.is/nyir-bilar/BMW/i5` says "Bíll fannst ekki"); the Mini
  Countryman E (BL's list has only the SE ALL4, at less than the E was
  listed for); and the front-wheel-drive Kia EV5 (Askja's showroom and list
  have only the AWD; only kia.com's lineup "Frá" still gives its price).
- **Held back by the owner** (the EQT and EQV until 2026-12-23, when they
  were marked): the Mercedes-Benz EQT and EQV, whose issuu
  lists have been an "Verðlistar í vinnslu" page since their upload of
  2025-12-30, whose model pages say "Verð í vinnslu", and which Askja's
  showroom and EV page leave out, the VLE in the EQV's place; and the Volvo
  EX40 Recharge Twin and EC40 Twin Motor, which the MY27.5 lists sell as the
  P8 AWD with the same battery, power and price. Brimborg's stock still had
  EX40s at 537 km "Á lager" with 815.000 kr. off, the cars on order being P8.
- **Still doubtful**: the Fiat 500e (fiat.is says "Hafðu samband við
  sölumenn", and ÍSBAND's showroom, `isband.is/product-category/nyir-bilar/`,
  lists no Fiat, the 600e included); the Mini Aceman (mini.is offers a test
  drive and a quote, but no list or stock has it); and the Ford Mach-E,
  offered as "Sérpöntun, hafðu samband" from a list of June 2025.
- **Confirmed**: the Škoda Elroq 85x at 7.190.000, in Hekla's November list.

**Read on 2026-12-15, Porsche**: `dealer.porsche.com/is/island/is-IS/nyir-bilar`
and its model pages answer again, at the URLs the list links. The price
lists are the same files as last read, now linked as `102906-…` and
`102926-TaycanCrossTurismo-vef.pdf`, `Last-Modified` 2026-10-30, and every
price matched; the Macan Turbo is still "Sérpöntun". The sheets give towing
as 2.000 kg for the Macan and 3.500 kg for the Cayenne, which replaced the
2.500 and 3.000 taken from ev-database. The Cayenne Coupé sheet lists "4
sæti" as standard; it stays at 5 until a list says the 2+1 bench is not
offered here.

**Checked on 2026-12-23, BMW i4 and iX**: BMW told BMWBlog that production of
the i4 ended in December 2026, and ev-database marks both iX pages
discontinued the same month, though it still has the i4 as orderable. BL's
list of 2026-12-04 still prices all four, so the list alone would not have
shown it. The owner's rule: a car out of production stays only while BL has
one in stock.

- **Marked `deprecated`**: both i4 (none in `bl.overcast.is/api/cars/` nor
  among the new cars on bmw.is, and `bl.is/nyir-bilar/BMW/i4` says "Bíll
  fannst ekki") and the iX xDrive 60 Sport (none in either stock).
- **Kept**: the iX xDrive 45 Sport, with three on bmw.is that day. It is
  under "Out of production" above until they are sold.
