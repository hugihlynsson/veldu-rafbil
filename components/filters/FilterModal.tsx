import React, { useRef, useState } from 'react'

import {
  fieldFromFilter,
  fieldsFromFilters,
  filtersFromFields,
  type FilterFields,
  type FilterKey,
  type Filters,
} from '@/modules/list/filters'
import { liftMakes } from '@/modules/list/makes'
import clsx from 'clsx'
import useScrollEdges from '@/utils/useScrollEdges'
import Modal, { sheetPanel } from '@/components/Modal'
import CloseButton from '@/components/CloseButton'
import { getInputModality } from '@/utils/inputModality'
import { FilterInput, FilterSelect } from './FilterField'

type Field =
  | {
      kind: 'input'
      label: string
      hint?: string
      type: 'text' | 'number'
      placeholder: string
    }
  | {
      kind: 'select'
      label: string
      options: Array<[string, string]>
    }

// Mapped over `Filters`, so a new filter does not compile until it has a
// field. In the order the modal shows them. The make is chosen in the row
// above the list, and carried through here until the search is cleared.
const fields: { [Key in Exclude<FilterKey, 'make'>]-?: Field } = {
  name: {
    kind: 'input',
    label: 'Nafn',
    type: 'text',
    placeholder: 'Model Y, Enyaq',
  },
  price: {
    kind: 'input',
    label: 'Verð',
    hint: 'Hámark',
    type: 'number',
    placeholder: '25000000',
  },
  range: {
    kind: 'input',
    label: 'Drægni',
    hint: 'Lágmark',
    type: 'number',
    placeholder: '230',
  },
  drive: {
    kind: 'select',
    label: 'Drif',
    options: [
      ['', 'Öll'],
      ['AWD', 'AWD'],
      ['FWD', 'FWD'],
      ['RWD', 'RWD'],
    ],
  },
  seats: {
    kind: 'select',
    label: 'Sæti',
    options: [
      ['', 'Öll'],
      ['4', '4+'],
      ['5', '5+'],
      ['6', '6+'],
      ['7', '7+'],
    ],
  },
  // A number rather than steps, so a trailer's own weight can be typed in
  towing: {
    kind: 'input',
    label: 'Dráttargeta',
    hint: 'Lágmark, kg',
    type: 'number',
    placeholder: '1500',
  },
  groundClearance: {
    kind: 'input',
    label: 'Veghæð',
    hint: 'Lágmark, mm',
    type: 'number',
    placeholder: '180',
  },
  availability: {
    kind: 'select',
    label: 'Framboð',
    options: [
      ['', 'Allir'],
      [fieldFromFilter('availability', 'available'), 'Fáanlegir'],
      [fieldFromFilter('availability', 'expected'), 'Væntanlegir'],
    ],
  },
  acceleration: {
    kind: 'input',
    label: 'Hröðun',
    hint: 'Hámark, sekúndur',
    type: 'number',
    placeholder: '8.0',
  },
  value: {
    kind: 'input',
    label: 'Verði á km',
    hint: 'Hámark',
    type: 'number',
    placeholder: '44000',
  },
  fastcharge: {
    kind: 'input',
    label: 'Hraðhleðsla',
    hint: 'Lágmark, km/mín',
    type: 'number',
    placeholder: '3.1',
  },
}

// A link or a suggestion can ask for what no one option is, two drives or
// eight seats, and a select cannot show a value it has no option for
const withCurrent = (
  options: Array<[string, string]>,
  current: string | undefined,
): Array<[string, string]> =>
  current && !options.some(([value]) => value === current)
    ? [...options, [current, current]]
    : options

interface Props {
  initialFilters: Filters
  onSubmit: (filters: Filters) => void
  getCountPreview: (filters: Filters) => number
  onDone: () => void
}

const FiltersModal: React.FunctionComponent<Props> = ({
  initialFilters,
  onSubmit,
  getCountPreview,
  onDone,
}) => {
  // showModal would focus the close button; the name field is the point
  const nameInputRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState<FilterFields>(() =>
    fieldsFromFilters(initialFilters),
  )
  const edges = useScrollEdges()
  const isEmpty = Object.values(values).every((value) => !value)
  const filters = liftMakes(filtersFromFields(values))

  const handleFilterChange =
    (name: FilterKey) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.currentTarget.value
      setValues((values) => ({ ...values, [name]: value }))
    }

  return (
    <Modal
      labelledBy="filter-modal-title"
      onDone={onDone}
      initialFocusRef={nameInputRef}
      className={clsx(
        'items-end data-[state=visible]:backdrop:bg-backdrop-strong',
        'sheet-panel:items-center',
      )}
    >
      {({ close }) => {
        const handleDone = () => {
          onSubmit(filters)
          close()
        }

        const handleKeyPress = (
          event: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>,
        ) => {
          // keyCode 229 catches Safari, which has no isComposing and confirms IME input with Enter
          if (
            event.key !== 'Enter' ||
            event.nativeEvent.isComposing ||
            // oxlint-disable-next-line typescript/no-deprecated
            event.keyCode === 229
          )
            return
          event.preventDefault()
          handleDone()
        }

        return (
          <section className={sheetPanel}>
            <header
              className={clsx(
                'relative bg-surface text-center px-4 py-3 border-b transition-colors duration-200 sheet-panel:py-4.5',
                edges.scrolled ? 'border-line' : 'border-transparent',
              )}
            >
              {/* As far in from the left as the header's height leaves above and below it */}
              <CloseButton onClick={close} className="sheet-panel:left-4" />
              <h2 id="filter-modal-title" className="m-0 text-lg font-semibold">
                Leita
              </h2>
            </header>
            <div
              ref={edges.ref}
              className="grid grid-cols-1 gap-6 grow shrink overflow-y-auto px-5 py-2 sheet-panel:grid-cols-2 sheet-panel:gap-x-4 sheet-panel:px-6 sheet-panel:pt-1.5"
            >
              {(Object.keys(fields) as Array<keyof typeof fields>).map(
                (key) => {
                  const field = fields[key]
                  const id = `filter-${key}`
                  const value = values[key] ?? ''
                  return field.kind === 'input' ? (
                    <FilterInput
                      key={key}
                      className={key === 'name' ? 'col-span-full' : undefined}
                      id={id}
                      inputRef={key === 'name' ? nameInputRef : undefined}
                      label={field.label}
                      hint={field.hint}
                      type={field.type}
                      placeholder={field.placeholder}
                      onChange={handleFilterChange(key)}
                      onKeyDown={handleKeyPress}
                      value={value}
                    />
                  ) : (
                    <FilterSelect
                      key={key}
                      id={id}
                      label={field.label}
                      options={withCurrent(field.options, values[key])}
                      onChange={handleFilterChange(key)}
                      onKeyDown={handleKeyPress}
                      value={value}
                    />
                  )
                },
              )}
            </div>
            <footer
              className={clsx(
                'p-4 flex justify-between z-1 transition-shadow duration-200',
                !edges.atEnd && 'shadow-(--shadow-sheet-footer)',
              )}
            >
              <button
                className="appearance-none border-0 bg-transparent p-0 pl-1 sheet-panel:pl-2 text-stone text-sm font-semibold transition-[color,opacity] duration-200 cursor-pointer hover:enabled:text-tint disabled:opacity-40 disabled:cursor-default"
                disabled={isEmpty}
                onClick={() => {
                  // The makes too, so what it leaves is every car, as the
                  // count beside it then says
                  setValues({})
                  // Disabling the focused button drops focus out of the form
                  if (getInputModality() === 'keyboard') {
                    nameInputRef.current?.focus()
                  }
                }}
              >
                Hreinsa leit
              </button>
              <button
                className="appearance-none px-4 pt-2.75 pb-3 bg-sky border-0 rounded-full text-on-sky text-sm font-semibold cursor-pointer transition duration-150 hover:bg-sky-hover active:scale-96 active:duration-75"
                onClick={handleDone}
              >
                Sýna niðurstöður{' '}
                <span className="opacity-80">{getCountPreview(filters)}</span>
              </button>
            </footer>
          </section>
        )
      }}
    </Modal>
  )
}

export default FiltersModal
