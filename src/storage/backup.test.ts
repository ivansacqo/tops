import { describe, expect, it } from 'vitest'
import { mergeHistory, readBackup, writeBackup, type Backup } from './backup'
import { DEFAULT_CLUB } from './club'
import { DEFAULT_CONFIGS, type Finished } from './match'

const match = (startedAt: number): Finished => ({
  game: 'x01', names: ['Ivan', 'Marko'], startedAt, finishedAt: startedAt + 5, draft: [], entry: 'total',
  config: { ...DEFAULT_CONFIGS.x01, start: 101, legs: 1 }, visits: [{ kind: 'total', total: 61 }, { kind: 'bust' }, { kind: 'total', total: 40, closedWith: 1 }],
})
const backup: Backup = { club: { ...DEFAULT_CLUB, name: 'PK Tops', logo: 'data:image/png;base64,AAAA', accent: '#AA2030' }, players: ['Ivan', 'Marko'], matches: [match(1), match(2)] }

describe('backup', () => {
  it('comes back as it was', () => expect(readBackup(writeBackup(backup))).toEqual(backup))
  it('works without a club', () => expect(readBackup(writeBackup({ ...backup, club: undefined })).club).toBeUndefined())
  it.each([
    ['no JSON', 'hello'],
    ['another file', '{"players":[]}'],
    ['a newer version', writeBackup(backup).replace('"version":1', '"version":2')],
    ['a logo from the web', writeBackup({ ...backup, club: { ...backup.club!, logo: 'https://example.com/a.png' } })],
    ['an unknown theme', writeBackup(backup).replace('"ploca"', '"nope"')],
    ['a broken colour', writeBackup(backup).replace('#AA2030', 'red;')],
    ['players that are not names', writeBackup({ ...backup, players: [7 as unknown as string] })],
    ['an unknown game', writeBackup(backup).replace('"x01"', '"golf"')],
    ['a match that cannot be replayed', writeBackup(backup).replace('"total":61', '"total":179')],
    ['an unfinished match', writeBackup({ ...backup, matches: [{ ...match(1), visits: [] } as Finished] })],
  ])('refuses %s', (_, text) => expect(() => readBackup(text)).toThrow())
  it('adds only matches that are not here yet, newest first', () => {
    expect(mergeHistory([match(3), match(1)], [match(2), match(1)]).map((m) => m.startedAt)).toEqual([3, 2, 1])
  })
})
