import { upTo2x } from '@/modules/photos/upTo2x'

/** A photo at the top of a car's page, or of the sheet, which also preloads the
 * first one of the cars either side, in useSheetNavigation */
export const photoProps = (image: string, sheet?: boolean) => ({
  alt: '',
  sizes: upTo2x(
    sheet
      ? '(max-width: 1143px) calc(100vw - 184px), 960px'
      : '(max-width: 767px) 100vw, (max-width: 1023px) calc(100vw - 80px), 944px',
  ),
  src: `/images/${image}.jpg`,
  width: 1920,
  height: 1280,
})
