import type { Car } from '@/modules/data/cars'

/** In the order they are shown: the dashboard is what buyers most want to see
 * after the car itself, so it is one swipe away */
export const photoKinds = ['front', 'dashboard', 'rear'] as const

export interface CarPhoto {
  kind: (typeof photoKinds)[number]
  image: string
  alt: string
}

type Photographed = Pick<
  Car,
  'label' | 'heroImageName' | 'dashboardImageName' | 'rearImageName'
>

/** The photos of a car there are, the front always among them and first */
export const photosOf = (car: Photographed): CarPhoto[] => {
  const further: CarPhoto[] = []
  if (car.dashboardImageName) {
    further.push({
      kind: 'dashboard',
      image: car.dashboardImageName,
      alt: `Mælaborðið í ${car.label}`,
    })
  }
  if (car.rearImageName) {
    further.push({
      kind: 'rear',
      image: car.rearImageName,
      alt: `${car.label} að aftan`,
    })
  }
  return [
    {
      kind: 'front',
      image: car.heroImageName,
      // Alone it says no more than the car's name under it
      alt: further.length > 0 ? `${car.label} að framan` : '',
    },
    ...further,
  ]
}
