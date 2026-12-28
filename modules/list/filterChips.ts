import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { fixedText, numberText } from '@/modules/copy/decimalText'
import {
  filterKeys,
  type FilterKey,
  type Filters,
  type FilterValue,
} from './filters'

export type ChipText = {
  label: string
  /** The value as the chip shows it, arrow included */
  value: string
}

// Mapped over `Filters`, so a new filter has to be given a chip before it
// compiles, and a filter on the page can always be switched off.
const chipText: {
  [Key in keyof Filters]-?: (value: FilterValue<Key>) => ChipText
} = {
  make: (makes) => ({
    label: 'Merki:',
    value: makes.join(', '),
  }),
  name: (names) => ({
    label: 'Nafn:',
    value: names.join(', '),
  }),
  price: (max) => {
    const price = addDecimalSeparators(max)
    return {
      label: 'Verð:',
      value: `↓${price} kr.`,
    }
  },
  range: (min) => ({
    label: 'Drægni:',
    value: `↑${min} km.`,
  }),
  seats: (min) => ({
    label: 'Sæti:',
    value: `${min}+`,
  }),
  towing: (min) => {
    const kg = addDecimalSeparators(min)
    return {
      label: 'Dráttargeta:',
      value: `↑${kg} kg`,
    }
  },
  groundClearance: (min) => {
    const mm = addDecimalSeparators(min)
    return {
      label: 'Veghæð:',
      value: `↑${mm} mm`,
    }
  },
  drive: (drives) => ({
    label: 'Drif:',
    value: drives.join(', '),
  }),
  acceleration: (max) => {
    const seconds = fixedText(max, 1)
    return {
      // The only one without a colon, as it has always read
      label: 'Hröðun',
      value: `↓${seconds} s`,
    }
  },
  value: (max) => {
    const value = addDecimalSeparators(max)
    return {
      label: 'Verði á km:',
      value: `↓${value} kr.`,
    }
  },
  fastcharge: (min) => {
    const kmPerMinute = numberText(min)
    return {
      label: 'Hraðhleðsla:',
      value: `↑${kmPerMinute} km/mín`,
    }
  },
  availability: (availability) => {
    const isAvailable = availability === 'available'
    return {
      label: 'Framboð:',
      value: isAvailable ? 'Fáanlegir' : 'Væntanlegir',
    }
  },
}

/** How a filter reads on a chip, applied or suggested */
export const filterChipText = <Key extends FilterKey>(
  name: Key,
  value: FilterValue<Key>,
): ChipText => (chipText[name] as (value: unknown) => ChipText)(value)

const limits: Record<string, string> = {
  '↓': ' að hámarki',
  '↑': ' að lágmarki',
}

/**
 * The name of the button a chip is. It opens with the chip's own text, so a
 * voice command that reads it out finds it, and says the arrow in words.
 */
export const removeChipLabel = ({ label, value }: ChipText): string => {
  const limit = limits[value.charAt(0)]
  return `${label} ${limit ? value.slice(1) + limit : value}, fjarlægja síu`
}

/**
 * The chips for the filters set, in their order whatever order they came in.
 * Not the makes, which the row above shows chosen: a chip would be a second
 * switch for them.
 */
export const activeChips = (filters: Filters) =>
  filterKeys.flatMap((name) => {
    const value = filters[name]
    if (value === undefined || name === 'make') return []
    return [{ name, ...filterChipText(name, value) }]
  })
