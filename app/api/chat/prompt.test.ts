import { describe, expect, it } from 'vitest'

import systemPrompt, { carColumns, carRow } from './prompt'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import cars from '@/modules/data/cars'
import { carRef, resolveCarRefs } from '@/modules/chat/cars'
import {
  grantAmountText,
  grantLostRangeText,
  grantStartText,
  previousGrantAmountText,
} from '@/modules/copy/grantCopy'
import { groundClearanceCell } from '@/modules/copy/groundClearanceCopy'
import { realRangeHighFactor, realRangeLowFactor } from '@/modules/data/globals'
import { allNews } from '@/modules/news/history'
import { recentChangesSection } from './recentChanges'
import { listFilterHelp, listSection } from './listSection'
import { ACCEPT_FEEDBACK, FEEDBACK_TOOL } from '@/modules/chat/feedback'
import { readListMarker } from '@/modules/chat/answerList'
import { filterKeys, filterUrlKeys } from '@/modules/list/filters'
import { carSlug } from '@/modules/data/getCarId'
import { carPath } from '@/modules/detail/paths'
import { SITE_URL } from '@/modules/siteUrl'

describe('the assistant system prompt', () => {
  const lines = systemPrompt.split('\n')
  const lineOf = (car: (typeof cars)[number]) =>
    lines.find((line) => line === carRow(car))
  const headings = carColumns.map(({ heading }) => heading)
  const cellOf = (car: (typeof cars)[number], heading: string) =>
    lineOf(car)?.split('|')[headings.indexOf(heading)]

  // A stray separator would shift every column after it, and the model would
  // read the next figure as this one's
  it('lists every car as a row of its own under the headings', () => {
    expect(systemPrompt).toContain(`\n${headings.join('|')}\n`)
    for (const car of cars) {
      expect(lineOf(car), car.id).toBeDefined()
      expect(lineOf(car)?.split('|'), car.id).toHaveLength(headings.length)
    }
  })

  it('gives every car its label and the price a buyer pays', () => {
    for (const car of cars) {
      expect(cellOf(car, 'Bíll'), car.id).toBe(car.label)
      expect(cellOf(car, 'Verð kr'), car.id).toMatch(
        new RegExp(`^${addDecimalSeparators(car.priceWithGrant)}\\b`),
      )
    }
  })

  // The card labels it, and an advisor quoting it bare would promise a price
  // the seller has not set
  it('marks the price of an expected car, and only that, as an estimate', () => {
    for (const car of cars) {
      const marked = cellOf(car, 'Verð kr')?.endsWith(' (áætlað verð)')
      expect(marked, car.id).toBe(car.availability === 'expected')
    }
    expect(systemPrompt).toContain('Segðu alltaf að verðið sé áætlað')
  })

  // Without them a question about charging was answered from the model's
  // memory, and could disagree with the card beside the chat
  it('gives every car the battery and fast-charge figures its card shows', () => {
    for (const car of cars) {
      expect(cellOf(car, 'Rafhlaða kWh'), car.id).toBe(String(car.capacity))
      expect(cellOf(car, 'Hraðhleðsla 10-80% mín'), car.id).toBe(
        String(car.timeToCharge10To80),
      )
      expect(cellOf(car, 'km/mín'), car.id).toBe(String(car.kmPerMinuteCharged))
    }
  })

  // „Hver er með mestu veghæðina?“ is a suggestion, and had nothing behind it
  it('gives every car its ground clearance, or says it is not known', () => {
    for (const car of cars) {
      expect(cellOf(car, 'Veghæð mm'), car.id).toBe(
        groundClearanceCell(car.groundClearance),
      )
    }
    expect(systemPrompt).toContain('Ef veghæðin er óþekkt')
  })

  // The prompt says so, and asked for a cheap car that is also good at
  // something, the model only read past the cars it knew once they were
  it('lists the cars cheapest first', () => {
    const prices = cars
      .toSorted((a, b) => lines.indexOf(lineOf(a)!) - lines.indexOf(lineOf(b)!))
      .map((car) => car.priceWithGrant)
    expect(prices).toEqual(prices.toSorted((a, b) => a - b))
  })

  it('counts the cars from the list', () => {
    expect(systemPrompt).toContain(`upplýsingum um ${cars.length} rafbíla`)
  })

  it('names the grant the prices actually use', () => {
    expect(systemPrompt).toContain(grantAmountText)
  })

  // Buyers still quote the old figures, and an application decided after the
  // change gets the new grant however early the car was registered
  it('explains what changed about the grant and what decides it', () => {
    expect(systemPrompt).toContain(
      `lækkaði ${grantStartText} úr ${previousGrantAmountText} og bílar sem kosta ${grantLostRangeText} fá hann ekki lengur`,
    )
    expect(systemPrompt).toContain('Dagsetning samþykktrar umsóknar ræður')
  })

  // /api/cars and llms.txt quote the same bounds; the prompt once had its own
  it('quotes the real-range bounds the published data uses', () => {
    const low = Math.round(realRangeLowFactor * 100)
    const high = Math.round(realRangeHighFactor * 100)
    expect(systemPrompt).toContain(`${low}%-${high}% af WLTP`)
  })

  // What changed and when, which the updates page and each car's page show
  // beside the chat; the advisor would otherwise guess
  it('tells what changed on the list, with the rules for reading it', () => {
    expect(systemPrompt).toContain(recentChangesSection(allNews))
    expect(systemPrompt).toContain('listaverð FYRIR ríkisstyrk')
    expect(systemPrompt).toContain('Þú veist ekki hvaða dagur er í dag')
    expect(systemPrompt).toContain('svo ekki giska')
  })

  // The changes go after the cars, whose lines carry the refs, and before the
  // rules that read them
  it('sets the changes between the car list and the rules', () => {
    const changes = systemPrompt.indexOf('Breytingar á listanum frá')
    const lastCar = Math.max(
      ...cars.map((car) => systemPrompt.indexOf(carRow(car))),
    )
    expect(changes).toBeGreaterThan(lastCar)
    expect(changes).toBeLessThan(systemPrompt.indexOf('Gott að hafa í huga'))
  })

  // A marker the chat UI would render as text rather than a follow-up chip
  it('asks for follow-ups in the format the chat parses', () => {
    expect(systemPrompt).toMatch(/\[q:[^\]]+\]/)
  })

  // The ref is copied off this line into a [car:…] marker, and has to come
  // back as the car it sits beside
  it('gives every car the ref its marker resolves to', () => {
    for (const car of cars) {
      expect(cellOf(car, 'auðkenni'), car.id).toBe(carRef(car))
      expect(resolveCarRefs([carRef(car)])).toEqual([car.id])
    }
  })

  // An example naming a car no longer on the list teaches a ref that is dropped
  it('asks for car markers by an example of a real one', () => {
    const examples = [...systemPrompt.matchAll(/\[car:([^\]<]+)\]/g)].map(
      (match) => match[1] ?? '',
    )
    expect(examples.length).toBeGreaterThan(0)
    expect(resolveCarRefs(examples)).toHaveLength(examples.length)
  })

  // After the answer, where the order they come in is the ranking rather than
  // whichever car the text happened to name first
  it('shows the car markers after the answer, before the follow-ups', () => {
    const example = systemPrompt.slice(systemPrompt.indexOf('TIL DÆMIS'))
    expect(example.indexOf('[car:')).toBeLessThan(example.indexOf('[q:'))
  })

  // The model made up /bilar/… and /id/… pages, which do not exist. The
  // pattern is the sitemap's, filled with the ref each car's row gives.
  it("gives the pattern of a car's page, which the ref fills in", () => {
    const pattern = `${SITE_URL}${carPath('<auðkenni>')}`
    expect(systemPrompt).toContain(pattern)
    for (const car of cars) {
      expect(pattern.replace('<auðkenni>', cellOf(car, 'auðkenni')!)).toBe(
        `${SITE_URL}${carPath(carSlug(car))}`,
      )
    }
  })

  // It once wrote links and named dealers out of thin air
  it('allows no link that is not in the prompt or from a tool', () => {
    expect(systemPrompt).toContain('Skrifaðu aldrei vefslóð')
    expect(systemPrompt).toContain('getSellerLink')
    expect(systemPrompt).toContain('Þú veist ekki hvaða umboð')
  })

  // Sent to the seller's site for service prices, a buyer got no link,
  // since none had been asked for
  it('gives the seller link whenever it points to the seller', () => {
    expect(systemPrompt).toContain('Hvenær sem þú bendir á seljanda bíls')
    expect(systemPrompt).toContain('sæktu tengil hvers bíls')
  })

  // The card sends it, so an advisor saying it has would be wrong
  it('drafts feedback, and never says it was sent or asks for an address', () => {
    expect(systemPrompt).toContain(`Gerðu drögin með ${FEEDBACK_TOOL} þegar`)
    expect(systemPrompt).toContain('segðu aldrei að ábendingin hafi verið send')
    expect(systemPrompt).toContain('Biddu aldrei um netfang')
  })

  // Mentioning a mistake is not asking to report it
  it('offers a draft before making one, with a tap to accept', () => {
    expect(systemPrompt).toContain('ekki gera drögin óumbeðið')
    expect(systemPrompt).toContain(`[q:${ACCEPT_FEEDBACK}]`)
  })

  // Few visitors know the name, and feedback to a stranger feels personal
  it('does not say who gets the feedback unless asked', () => {
    expect(systemPrompt).toContain('Nefndu ekki hver fær ábendinguna')
    expect(systemPrompt).not.toContain('til Huga')
  })

  it("leaves the visitor's gender out of how it is addressed", () => {
    expect(systemPrompt).toContain('Þú veist ekki kyn notandans')
    expect(systemPrompt).not.toContain('sendir sjálfur')
  })

  // A group is offered as the list, never written out in full
  it('asks for a group of cars as a list marker, named in brief', () => {
    expect(systemPrompt).toContain(listSection)
    expect(systemPrompt).toContain('Teldu aldrei upp alla bílana í hópnum')
    expect(systemPrompt).toContain('nefndu þrjá eða svo bíla úr hópnum')
  })

  // Generated from the filters, so one added there reaches the advisor
  it('describes every filter by the key the list reads', () => {
    for (const key of filterKeys) {
      expect(listSection, key).toContain(`  - ${filterUrlKeys[key]}: `)
    }
  })

  // An example that does not read teaches a marker the route drops
  it('gives examples the route reads', () => {
    for (const key of filterKeys) {
      const { example } = listFilterHelp[key]
      expect(
        readListMarker(`${filterUrlKeys[key]}=${example}`),
        key,
      ).toBeDefined()
    }
    const markers = [...listSection.matchAll(/\[list:([^\]<]+)\]/g)]
    expect(markers.length).toBeGreaterThan(0)
    for (const [, query = ''] of markers) {
      expect(readListMarker(query), query).toBeDefined()
    }
  })

  // The list's price is the one the table gives, after the grant
  it('names the price column the price filter reads', () => {
    expect(listFilterHelp.price.meaning).toContain('Verð kr')
    expect(systemPrompt).toContain('\nBíll|Verð kr|')
  })
})
