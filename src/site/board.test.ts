import { expect, it } from 'vitest'
import { dartLabel } from '@/engine/types'
import { fieldAt } from './board'

const at = (radius: number, degrees: number) => dartLabel(fieldAt(radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)))
it('knows which field a spot on the board belongs to', () => {
  expect([at(0, 0), at(17, 90), at(101, 0), at(162, 0), at(130, 0), at(200, 0)]).toEqual(['Bull', '25', 'T20', 'D20', '20', '–'])
  expect([at(60, 18), at(60, -18), at(162, 90), at(101, 180), at(60, 270), at(60, 8.9), at(60, 9.1)]).toEqual(['1', '5', 'D6', 'T3', '11', '20', '1'])
})
