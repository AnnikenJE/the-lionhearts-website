import { describe, expect, it } from 'vitest'
import { specsOf } from '../../server/utils/specs'

describe('specsOf', () => {
  it('lists a class\'s specs with their ids, in the game\'s order', () => {
    expect(specsOf('Paladin')).toEqual([
      { name: 'Holy', id: 65 },
      { name: 'Protection', id: 66 },
      { name: 'Retribution', id: 70 },
    ])
  })

  it('matches however an API spells the class', () => {
    expect(specsOf('DeathKnight')).toEqual(specsOf('Death Knight'))
    expect(specsOf('demon hunter').map(spec => spec.id)).toEqual([577, 581, 1480])
  })

  it('is empty for an unknown class', () => {
    expect(specsOf('Nope')).toEqual([])
    expect(specsOf('')).toEqual([])
  })
})
