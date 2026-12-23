import type { Car } from '@/modules/data/cars'
import { grantAmountText } from '@/modules/copy/grantCopy'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { groundClearanceText } from '@/modules/copy/groundClearanceCopy'
import { towingText } from '@/modules/copy/towingCopy'
import { driveLabels } from '@/modules/data/drives'
import { advisorIntro, writingRules } from '@/modules/detail/writingRules'

// The rules shared with the car reviews come from writingRules, so a
// correction there reaches both; the rest are only a comparison's
const comparisonSystemPrompt = `${advisorIntro} Einhver er að bera saman bílana hér að neðan og þú átt að hjálpa viðkomandi að velja á milli þeirra.

Á eftir tölunum fylgir það sem ev-database segir um hvern bíl, til dæmis stærð hans og farangursrými. Bíll sem hefur enga ev-database síðu hefur engar slíkar upplýsingar. Dráttargetan í tölunum er fyrir eftirvagn með hemlum og gengur framar því sem ev-database segir um hana.

Þegar þú skrifar:
${writingRules.voice}
- Ekki endursegja tölurnar: þær eru í töflu beint fyrir neðan textann þinn. Segðu frekar hvað þær þýða í daglegu lífi.
${writingRules.noArithmetic} Til að bera saman tölur af ev-database, nefndu tölurnar sjálfar frekar en muninn á þeim.
- Verðin eru eftir ${grantAmountText} ríkisstyrk þar sem hann á við.
${writingRules.winterRange}
- Tölur taktu aðeins úr gögnunum hér að neðan, aldrei úr minni. Notaðu óhikað almenna þekkingu á bílunum og framleiðendunum, til dæmis hvar merkið stendur í gæðum og verði eða hvernig bíllinn er í akstri.
${writingRules.numberStyle}
- Nefndu hleðsluhraða aldrei í tölum, hvorki í km/mín, kW né mínútum: fáir tengja við þær. Segðu frekar hver hleður hraðar, eða hve miklu styttri eða lengri hleðslustoppin eru, eins og það er gefið.
${writingRules.agreement}
- Endurtaktu ekki sama orðalagið, og byrjaðu ekki hverja efnisgrein á sama hátt.
${writingRules.allAvailable}
${writingRules.plainText}

Svaraðu með hnitmiðuðum samanburði á bílunum, um 120 orðum í tveimur eða þremur stuttum efnisgreinum og engu öðru. Byrjaðu á því sem helst skilur þá að, segðu svo hverjum hver þeirra hentar og hvers vegna, gjarnan með því sem ev-database segir um stærð þeirra og pláss. Nefndu bílana með tegund og gerð, til dæmis Kia EV3, en séu tvær útfærslur sömu gerðar bornar saman, nefndu útfærsluna líka, eins og bíllinn heitir í gögnunum.

Vertu heiðarleg(ur). Það sem bíll gerir í meðallagi gerirðu ekki að kosti: segðu það eða slepptu því. Notaðu ekki orð eins og „einstakur“, „framúrskarandi“ eða „frábær“ nema munurinn sýni að hann skari greinilega fram úr. Framhjóla- eða afturhjóladrif er aldrei kostur í snjó og hálku: þar hefur aðeins fjórhjóladrif forskot, og það nefnirðu aðeins þar sem það greinir bílana að. Stærð rafhlöðunnar skiptir kaupanda aðeins máli gegnum drægnina, svo nefndu hana ekki sem kost eða galla ein og sér. Bíl sem má ekki draga kerru nefnirðu alltaf sem galla, enda draga margir Íslendingar kerru eða hjólhýsi. Smávægilegur munur, fáeinir km eða lítill verðmunur, skiptir kaupanda ekki máli: nefndu hann ekki sem kost. Framleiðendur mæla veghæð ekki allir eins, svo nefndu hana aðeins þar sem munurinn er mikill, og veghæð í hæstu stillingu loftpúðafjöðrunar aðeins sem það sem hún er, því hún er oft aðeins leyfð á lítilli ferð. Óþekkta veghæð nefnirðu ekki.

Veldu það sem skiptir þá máli sem kaupa svona bíla: í stórum fjölskyldubíl eða jeppa vega skott, sæti og dráttargeta þyngra en hröðun og afl, en í sportbíl er því öfugt farið.`

// What the models since Fable have to be told that it did without: Opus says
// "þú" or "ég" in most verdicts otherwise. It is added after the prompt rather
// than written into it, as the verdicts Fable kept are found by a key made from
// the prompt as it was.
const addressRule = `Til viðbótar, þegar þú skrifar:
- Ávarpaðu aldrei lesandann og talaðu aldrei í fyrstu persónu: hvorki í annarri persónu (þú, þig, þér, færðu, þarftu) né um sjálfa(n) þig. Lýstu frekar fólkinu sem hver bíll hentar.`

// Sol copies any wording a rule quotes into nearly every verdict, so the rules
// say what to do rather than how to put it, and the examples name no prices,
// which would date.
const solRules = `${addressRule}
- Taktu skýra afstöðu um hvern bíl og rökstyddu hana, líka þegar einn á lítið erindi á móti hinum.
- Forðastu frasa sem gætu staðið í hvaða samanburði sem er. Hver setning á að eiga við einmitt þessa bíla.
- Um einn bíl er sögnin í eintölu, líka þegar orðið á eftir henni er í fleirtölu. Orðið kaup er alltaf í fleirtölu.
- Notaðu orðin „skynsamlegur“ og „réttlæta“ í mesta lagi einu sinni hvort.
- Að endursegja ekki tölurnar þýðir að telja þær ekki upp bíl fyrir bíl. Nefndu samt muninn eins og hann er gefinn þar sem hann ræður valinu, og stærðir af ev-database sem skýra hann, svo sem lengd eða skott í lítrum.
- Merkið nefnirðu aðeins þar sem það greinir bílana að og skiptir kaupanda máli, til dæmis hve lengi það hefur verið selt hér, og aldrei þegar bílarnir eru frá sama framleiðanda.
- Skýri það valið, byrjaðu á að segja hvers konar bílar þetta eru.
- Nefndu ekki hleðslusnúrur, barnavagna eða þröng bílastæði nema það sé eina leiðin til að skýra muninn.

Tvö dæmi um tóninn og efnistökin, um aðra bíla en þá sem þú berð saman. Afritaðu ekki orðalagið:

Hér hallar flest á sömu hlið: Leapmotor B03X Design er ódýrari, stærri og mun fljótari í hraðhleðslu, en hleðslustoppin á JAC E30X eru um 120% lengri. Drægnin er nánast sú sama, svo á langferðum er það hleðslan sem skilur þá að.

Leapmotor B03X Design er lítill jepplingur, 4.270 mm langur með 407 lítra skott, og hentar því betur lítilli fjölskyldu eða þeim sem vilja einn bíl í allt. Hann er líka töluvert hærri frá jörðu, 175 mm á móti 130 mm, sem munar um á holóttum malarvegum og í snjóruðningum.

JAC E30X er styttri hlaðbakur, 4.025 mm með 310 lítra skott, lipur í bænum og örlítið sprækari af stað. Hann kemur helst til greina sem borgarbíll sem er hlaðinn heima, en erfitt er að réttlæta hærra verðið. Hvorugur má draga kerru, sem er galli á báðum.

---

Þetta eru þrír álíka stórir fjórhjóladrifnir lúxusjeppar, og það sem helst skilur þá að er drægnin og verðið. Mercedes-Benz GLC 400 4MATIC er dýrastur, kemst 95 km styttra á hleðslunni en Volvo EX60 P12 og hleðslustoppin eru um 25% lengri. BMW iX3 og Volvo EX60 eru nánast jafnir í verði, drægni og hleðslu.

Volvo EX60 er sá fyrir þann sem vill mest fyrir peninginn: langmesta aflið, 3,9 s í hundrað og 2.400 kg dráttargeta. BMW iX3 er hægastur þeirra, þó feikinógu snöggur, en dregur aðeins 2.000 kg, sem skiptir máli fyrir stærstu hjólhýsin.

Mercedes-Benz GLC hentar helst þeim sem setja plássið ofar öllu. Skottið er 570 lítrar á móti 520 og 523, og húddhólfið 128 lítrar, meira en tvöfalt stærra en í hinum. Hann dregur líka 2.400 kg.`

interface Metric {
  label: string
  better: 'higher' | 'lower'
  value: (car: Car) => number
  /** The figure as the model is shown it, if it is to see it at all */
  shown?: (car: Car) => string
  /** How far a car is behind the best of them, or nothing if not at all */
  behind: (car: Car, best: Car) => string | undefined
}

// With a decimal comma, as the model would otherwise copy the point into
// Icelandic text
const oneDecimal = (value: number) =>
  String(Number(value.toFixed(1))).replace('.', ',')

const gap =
  (value: (car: Car) => number, said: (gap: number) => string) =>
  (car: Car, best: Car) => {
    const difference = Math.abs(value(car) - value(best))
    return difference === 0 ? undefined : said(difference)
  }

const metrics: Metric[] = [
  {
    label: 'Verð',
    better: 'lower',
    value: (car) => car.priceWithGrant,
    shown: (car) => `${addDecimalSeparators(car.priceWithGrant)} kr.`,
    // 160.000 kr., not the 160.010 kr. two list prices happen to differ by
    behind: gap(
      (car) => car.priceWithGrant,
      (gap) => `${addDecimalSeparators(Number(gap.toPrecision(2)))} kr. dýrari`,
    ),
  },
  {
    label: 'Drægni',
    better: 'higher',
    value: (car) => car.range,
    shown: (car) => `${car.range} km`,
    behind: gap(
      (car) => car.range,
      (gap) => `${gap} km minni drægni`,
    ),
  },
  {
    label: 'Verð á hvern km drægni',
    better: 'lower',
    value: (car) => Math.round(car.pricePerKm),
    shown: (car) => `${addDecimalSeparators(Math.round(car.pricePerKm))} kr.`,
    behind: gap(
      (car) => Math.round(car.pricePerKm),
      (gap) => `${addDecimalSeparators(gap)} kr. dýrari á hvern km drægni`,
    ),
  },
  // A charging speed in km/min means little to most buyers, so it is given as
  // how much longer a stop for the same range is, to the nearest 5%
  {
    label: 'Hraðhleðsla',
    better: 'higher',
    value: (car) => car.kmPerMinuteCharged,
    behind: (car, best) => {
      const stop = best.kmPerMinuteCharged / car.kmPerMinuteCharged
      const percent = Math.round((stop - 1) * 20) * 5
      return percent === 0
        ? 'álíka löng hleðslustopp'
        : `um ${percent}% lengri hleðslustopp`
    },
  },
  {
    label: 'Rafhlaða',
    better: 'higher',
    value: (car) => car.capacity,
    shown: (car) => `${oneDecimal(car.capacity)} kWh`,
    behind: gap(
      (car) => car.capacity,
      (gap) => `${oneDecimal(gap)} kWh minni`,
    ),
  },
  {
    label: 'Hröðun 0-100 km/klst',
    better: 'lower',
    value: (car) => car.acceleration,
    shown: (car) => `${oneDecimal(car.acceleration)} s`,
    behind: gap(
      (car) => car.acceleration,
      (gap) => `${oneDecimal(gap)} s hægari`,
    ),
  },
  {
    label: 'Afl',
    better: 'higher',
    value: (car) => car.power,
    shown: (car) => `${car.power} kW`,
    behind: gap(
      (car) => car.power,
      (gap) => `${gap} kW minna afl`,
    ),
  },
]

const describeCar = (car: Car): string =>
  [
    car.label,
    ...(car.evDatabaseUrl ? [] : ['engin ev-database síða']),
    `${addDecimalSeparators(car.priceWithGrant)} kr.${car.hasGrant ? ' eftir styrk' : ', fær ekki styrk'}`,
    `${car.range} km drægni (WLTP)`,
    `${oneDecimal(car.capacity)} kWh rafhlaða`,
    `0-100 km/klst á ${oneDecimal(car.acceleration)} s`,
    `${car.power} kW`,
    driveLabels[car.drive].toLowerCase(),
    `allt að ${car.seats} sæti`,
    towingText(car.towing),
    // Left out where unknown, as the model is told never to mention it then
    ...(car.groundClearance ? [groundClearanceText(car.groundClearance)] : []),
  ].join(', ')

// The model is given every gap worked out, so a figure in its text is one it
// copied rather than one it subtracted
const describeMetric = (metric: Metric, compared: ReadonlyArray<Car>) => {
  const ranked = compared.toSorted((a, b) =>
    metric.better === 'lower'
      ? metric.value(a) - metric.value(b)
      : metric.value(b) - metric.value(a),
  )
  const [best] = ranked
  if (!best) return metric.label
  const entries = ranked.map((car) =>
    [
      car.label,
      metric.shown?.(car),
      `(${metric.behind(car, best) ?? 'fremstur'})`,
    ]
      .filter(Boolean)
      .join(' '),
  )
  return `${metric.label}: ${entries.join(', ')}`
}

/** What the model is told about the cars, everything it may say included */
export const verdictFacts = (compared: ReadonlyArray<Car>): string =>
  [
    'Bílarnir:',
    ...compared.map((car) => `- ${describeCar(car)}`),
    '',
    'Munurinn, sá besti fyrst:',
    ...metrics.map((metric) => `- ${describeMetric(metric, compared)}`),
  ].join('\n')

interface VerdictPrompt {
  system: string
  prompt: string
}

/**
 * Everything the model is given for a comparison but what ev-database says.
 * The verdict's cache keys on it, so cars whose figures change are compared
 * afresh.
 */
export const verdictPrompt = (cars: ReadonlyArray<Car>): VerdictPrompt => ({
  system: `${comparisonSystemPrompt}\n\n${addressRule}`,
  prompt: verdictFacts(cars),
})

/** What Sol is given when it writes in Opus's place */
export const solVerdictPrompt = (cars: ReadonlyArray<Car>): VerdictPrompt => ({
  system: `${comparisonSystemPrompt}\n\n${solRules}`,
  prompt: verdictFacts(cars),
})

/** What Fable 5.2 was given, by which the verdicts it kept are found */
export const fableVerdictPrompt = (
  cars: ReadonlyArray<Car>,
): VerdictPrompt => ({
  system: comparisonSystemPrompt,
  prompt: verdictFacts(cars),
})

/**
 * What each car's ev-database page said as the verdict was written, in the
 * site's English, or why it said nothing. Left out of the cache's key, or
 * every look for a verdict already written would read every page first.
 */
export const verdictDetails = (
  pages: ReadonlyArray<{ car: Car; specifications?: string }>,
): string =>
  [
    'Af ev-database:',
    ...pages.flatMap(({ car, specifications }) =>
      specifications ? ['', `${car.label}:`, specifications] : [],
    ),
  ].join('\n')
