/** Where a photo rendered at a width is served from */
export const photoPath = (name: string, width: number) =>
  `/photos/${width}/${name}.webp`
