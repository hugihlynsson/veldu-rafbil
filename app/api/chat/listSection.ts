import cars from '@/modules/data/cars'
import { drives } from '@/modules/data/drives'
import {
  filterKeys,
  filterUrlKeys,
  type FilterKey,
} from '@/modules/list/filters'

const makes = [...new Set(cars.map((car) => car.make))].toSorted()

/**
 * What each filter means to the advisor, and a value it would write. Mapped
 * over the filters, so a new one does not compile until it is described here,
 * and the prompt's tests read every example back through its parser.
 */
export const listFilterHelp: Record<
  FilterKey,
  { meaning: string; example: string }
> = {
  make: {
    meaning: `framleiðandi, eins og hann er ritaður fremst í nafni bílsins: ${makes.join(', ')}. Fleiri en einn aðskildir með kommu`,
    example: 'Kia,Hyundai',
  },
  name: {
    meaning:
      'orð úr nafni bílsins, sem finna hann eins og leit í listanum. Fleiri en eitt nafn aðskilin með kommu',
    example: 'Model Y',
  },
  price: {
    meaning: 'hæsta verð í krónum, eins og í dálkinum Verð kr',
    example: '6000000',
  },
  range: {
    meaning: 'minnsta drægni í km, eins og í dálkinum Drægni km',
    example: '500',
  },
  seats: { meaning: 'minnsti fjöldi sæta', example: '7' },
  towing: { meaning: 'minnsta dráttargeta í kg', example: '1500' },
  groundClearance: { meaning: 'minnsta veghæð í mm', example: '180' },
  drive: {
    meaning: `drif, eitt eða fleiri af ${drives.join(', ')} aðskilin með kommu`,
    example: 'AWD',
  },
  acceleration: {
    meaning: 'lengsti tími í hröðun 0-100 km/klst, í sekúndum',
    example: '6.5',
  },
  value: {
    meaning:
      'hæsta verð á hvern km drægni, í krónum: verðið deilt með drægninni',
    example: '12000',
  },
  fastcharge: {
    meaning:
      'minnsta drægni sem bætist við á mínútu, eins og í dálkinum km/mín',
    example: '10',
  },
  availability: {
    meaning:
      'faanlegir fyrir bíla sem eru komnir, vaentanlegir fyrir bíla sem eru væntanlegir',
    example: 'faanlegir',
  },
}

const filterLines = filterKeys
  .map((key) => {
    const { meaning, example } = listFilterHelp[key]
    return `  - ${filterUrlKeys[key]}: ${meaning}. Til dæmis ${filterUrlKeys[key]}=${example}`
  })
  .join('\n')

/**
 * The section of the system prompt that has the advisor offer a group of cars
 * in the list rather than write all of them out. Written once per instance,
 * as the rest of the prompt is, so the provider's cache still hits.
 */
export const listSection = `Listinn:
- Þegar spurt er um hóp bíla sem sía á listanum á vefnum lýsir, til dæmis bíla sem fara meira en 600 km eða sjö sæta bíla undir 8 milljónum, merktu síuna á eftir svarinu, á undan framhaldsspurningunum, í þessu nákvæma sniði: [list:<sía>]
- Undir svarinu birtist þá hnappur sem opnar listann með síunni og segir hve margir bílar eru í hópnum
- Sían er skrifuð eins og í vefslóð listans: lykill=gildi, og & á milli lykla, til dæmis [list:draegni=600&drif=AWD]. Lyklarnir eru:
${filterLines}
- Skrifaðu tölur án punkta og bila, og tugabrot með punkti
- Síurnar taka mörkin með: draegni=600 er 600 km eða meira og verd=8000000 er 8 milljónir eða minna. Skrifaðu því töluna sem spurt er um eins og hún er, líka þegar spurt er um „meira en“, „yfir“ eða „undir“
- Notaðu aðeins lyklana sem spurningin kallar á, og merktu aðeins einn lista í hverju svari
- Þegar þú merkir lista, nefndu þrjá eða svo bíla úr hópnum sem skara fram úr, aldrei fleiri en fjóra, líka þegar spurt er um fleiri en eitt merki, og merktu þá eins og aðra bíla í svarinu. Segðu að hina megi sjá í listanum. Teldu aldrei upp alla bílana í hópnum og segðu ekki hve margir þeir eru, ekki einu sinni gróflega, hnappurinn segir það
- Spurning sem miðar við bílinn á síðunni, til dæmis „ódýrari en þessi“ eða „dregur meira en hann“, notar tölur hans úr töflunni hér að ofan
- Ef aðeins fáeinir bílar eru í hópnum, nefndu þá alla og slepptu listanum. Slepptu honum líka þegar spurt er um einn bíl eða þegar engin sía lýsir því sem spurt er um`
