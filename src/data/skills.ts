import { SkillCardData } from '../types';

export const STARTER_INVENTORY: SkillCardData[] = [
  {
    id: 'skill-atk-1',
    name: 'Breaker Cleave',
    cost: 2,
    effect: '+5 DMG next hit',
    type: 'attack',
    rarity: 'Rare',
    bonusDamage: 5,
    lore: 'An abyssal overhead arc forged in the first scenario. It shears straight through trembling iron stances.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 5). Halved if enemy Guards.',
  },
  {
    id: 'skill-utl-2',
    name: 'Tidal Surge',
    cost: 1,
    effect: '+4 Power boost',
    type: 'utility',
    rarity: 'Common',
    bonusDamage: 4,
    lore: 'Channeled currents from the deep channel accelerate every swing with relentless hydrostatic pressure.',
    mathBreakdown: 'Power Buff = +4 flat Attack DMG added to this turn’s Strike formula.',
  },
  {
    id: 'skill-grd-3',
    name: 'Iron Bulwark',
    cost: 1,
    effect: 'Block +6 DMG',
    type: 'guard',
    rarity: 'Common',
    bonusBlock: 6,
    lore: 'Condensed dark-steel aura anchors the contender’s footing against lethal ambush strikes.',
    mathBreakdown: 'Guard Mitigation = max(2, floor(Incoming DMG / 2) - 6).',
  },
  {
    id: 'collection-res-0',
    name: 'Crimson Slash',
    cost: 2,
    effect: '+5 DMG next hit',
    type: 'attack',
    rarity: 'Rare',
    bonusDamage: 5,
    lore: 'A high-velocity crimson crescent favored by vanguard duelists inside the Star Stream.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 5).',
  },
  {
    id: 'collection-res-1',
    name: 'Abyssal Ward',
    cost: 1,
    effect: 'Block +6 DMG',
    type: 'guard',
    rarity: 'Rare',
    bonusBlock: 6,
    lore: 'A glyph-etched barrier woven from constellation ether that absorbs shockwaves upon impact.',
    mathBreakdown: 'Guard Mitigation = max(2, floor(Incoming DMG / 2) - 6).',
  },
  {
    id: 'collection-res-2',
    name: 'Soul Overdrive',
    cost: 1,
    effect: '+4 Power boost',
    type: 'utility',
    rarity: 'Epic',
    bonusDamage: 4,
    lore: 'Temporarily uncaps neural limiters, surging raw narrative probability into your weapon arm.',
    mathBreakdown: 'Power Buff = +4 flat Attack DMG added directly to Base Strike.',
  },
  {
    id: 'collection-res-3',
    name: 'Riptide Edge',
    cost: 2,
    effect: '+5 DMG next hit',
    type: 'attack',
    rarity: 'Common',
    bonusDamage: 5,
    lore: 'A serrated twin-arc thrust engineered to punish reckless offense during open clashes.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 5).',
  },
];

export const DOKKAEBI_PACK_POOL: Omit<SkillCardData, 'id'>[] = [
  {
    name: 'Black Flame Burst',
    cost: 3,
    effect: '+8 DMG next hit',
    type: 'attack',
    rarity: 'Mythic',
    bonusDamage: 8,
    lore: 'Abyssal Black Flame Dragon stigma condensed into a single catastrophic blade eruption.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 8).',
  },
  {
    name: 'Fourth Wall Aegis',
    cost: 2,
    effect: 'Block +9 DMG',
    type: 'guard',
    rarity: 'Mythic',
    bonusBlock: 9,
    lore: 'An impenetrable narrative membrane that turns lethal blows into distant ink scratches.',
    mathBreakdown: 'Guard Mitigation = max(2, floor(Incoming DMG / 2) - 9).',
  },
  {
    name: 'Electrification',
    cost: 2,
    effect: '+6 Power boost',
    type: 'utility',
    rarity: 'Epic',
    bonusDamage: 6,
    lore: 'Pure azure lightning courses through every meridian, turning a single lunge into thunder.',
    mathBreakdown: 'Power Buff = +6 flat Attack DMG added to Base Strike.',
  },
  {
    name: 'Way of the Wind',
    cost: 1,
    effect: '+5 DMG next hit',
    type: 'attack',
    rarity: 'Rare',
    bonusDamage: 5,
    lore: 'Compression of swirling gales around the blade tip for razor-thin vacuum slashes.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 5).',
  },
  {
    name: 'Aegis of Judgment',
    cost: 1,
    effect: 'Block +7 DMG',
    type: 'guard',
    rarity: 'Epic',
    bonusBlock: 7,
    lore: 'A radiant scales sigil that weighs hostile intent and dulls incoming blades.',
    mathBreakdown: 'Guard Mitigation = max(2, floor(Incoming DMG / 2) - 7).',
  },
  {
    name: 'Starlight Resonance',
    cost: 1,
    effect: '+4 Power boost',
    type: 'utility',
    rarity: 'Rare',
    bonusDamage: 4,
    lore: 'Distant constellations answer your call, lending probability weight to your next strike.',
    mathBreakdown: 'Power Buff = +4 flat Attack DMG added to Base Strike.',
  },
  {
    name: 'Phantom Fang',
    cost: 2,
    effect: '+7 DMG next hit',
    type: 'attack',
    rarity: 'Epic',
    bonusDamage: 7,
    lore: 'Spectral teeth snap shut along the trajectory of your blade after the primary feint.',
    mathBreakdown: 'Strike DMG = max(8, round(STR × 0.24 - Enemy VIT × 0.06) + 7).',
  },
  {
    name: 'Obsidian Bastion',
    cost: 1,
    effect: 'Block +6 DMG',
    type: 'guard',
    rarity: 'Common',
    bonusBlock: 6,
    lore: 'Forged volcanic stone plates rise between contenders for a single decisive beat.',
    mathBreakdown: 'Guard Mitigation = max(2, floor(Incoming DMG / 2) - 6).',
  },
];

let packPullCounter = 0;

export function pullPackCards(count = 3): SkillCardData[] {
  const pulled: SkillCardData[] = [];
  for (let i = 0; i < count; i += 1) {
    packPullCounter += 1;
    const template =
      DOKKAEBI_PACK_POOL[Math.floor(Math.random() * DOKKAEBI_PACK_POOL.length)];
    pulled.push({
      ...template,
      id: `pack-card-${Date.now()}-${packPullCounter}`,
    });
  }
  return pulled;
}
