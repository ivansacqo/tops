import { expect, it } from 'vitest'
import { keepInside, placed } from './logo'

const photo = { width: 4000, height: 3000 }
it('shows the whole photo first and cannot be moved then', () => {
  expect(placed(photo, 1)).toEqual({ w: 1, h: 0.75 })
  expect(keepInside(photo, { zoom: 1, x: 0.4, y: -0.4, round: false })).toMatchObject({ x: 0, y: 0 })
})
it('never leaves a gap beside a zoomed photo', () => {
  const crop = keepInside(photo, { zoom: 2, x: 9, y: -9, round: true })
  expect(crop).toEqual({ zoom: 2, x: 0.5, y: -0.25, round: true })
  expect(keepInside(photo, { ...crop, zoom: 99 }).zoom).toBe(8)
})
