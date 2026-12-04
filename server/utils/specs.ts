// Blizzard's specialisation ids per class, in the game's own spec order. Raider.IO
// keys a character's Mythic+ spec ranks by these ids ("spec_70") and never names
// the specs, so this table puts the names back.
export const SPECS: Record<string, Record<string, number>> = {
  'Death Knight': { 'Blood': 250, 'Frost': 251, 'Unholy': 252 },
  'Demon Hunter': { 'Havoc': 577, 'Vengeance': 581, 'Devourer': 1480 },
  'Druid': { 'Balance': 102, 'Feral': 103, 'Guardian': 104, 'Restoration': 105 },
  'Evoker': { 'Devastation': 1467, 'Preservation': 1468, 'Augmentation': 1473 },
  'Hunter': { 'Beast Mastery': 253, 'Marksmanship': 254, 'Survival': 255 },
  'Mage': { 'Arcane': 62, 'Fire': 63, 'Frost': 64 },
  'Monk': { 'Brewmaster': 268, 'Mistweaver': 270, 'Windwalker': 269 },
  'Paladin': { 'Holy': 65, 'Protection': 66, 'Retribution': 70 },
  'Priest': { 'Discipline': 256, 'Holy': 257, 'Shadow': 258 },
  'Rogue': { 'Assassination': 259, 'Outlaw': 260, 'Subtlety': 261 },
  'Shaman': { 'Elemental': 262, 'Enhancement': 263, 'Restoration': 264 },
  'Warlock': { 'Affliction': 265, 'Demonology': 266, 'Destruction': 267 },
  'Warrior': { 'Arms': 71, 'Fury': 72, 'Protection': 73 },
}

const squash = (value: string) => value.replace(/\s+/g, '').toLowerCase()

/** A class's specs with their ids, however an API spells the class ("DeathKnight"). */
export const specsOf = (className: string): { name: string, id: number }[] => {
  const key = Object.keys(SPECS).find(name => squash(name) === squash(className))
  return key ? Object.entries(SPECS[key]!).map(([name, id]) => ({ name, id })) : []
}
