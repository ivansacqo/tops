import { expect, it } from 'vitest'
import { DEFAULT_X01 } from '@/engine/x01'
import { readMatch } from './match'

it('opens a match saved before there were other games', () => {
  const old = { config: DEFAULT_X01, names: ['A', 'B'], visits: [{ kind: 'total' as const, total: 60 }], draft: [], entry: 'total' as const }
  expect(readMatch(old)).toMatchObject({ ...old, game: 'x01' })
  expect(readMatch(undefined)).toBeUndefined()
})
