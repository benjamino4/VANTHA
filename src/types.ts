export type PrimaryType = 'STR' | 'AGI' | 'WIS' | 'VIT' | 'CHA' | 'LUK';

export interface PlayerStats {
  str: number;
  agi: number;
  wis: number;
  vit: number;
  cha: number;
  luk: number;
}

export interface Character {
  id: string;
  name: string;
  level: number;
  primaryType: PrimaryType;
  stats: PlayerStats;
  currentVit: number;
  maxVit: number;
  imageUrl?: string;
}

export type SkillType = 'attack' | 'guard' | 'utility';

export interface SkillCardData {
  id: string;
  name: string;
  cost?: number;
  effect: string;
  type: SkillType;
  rarity?: 'Common' | 'Rare' | 'Epic' | 'Mythic';
  lore?: string;
  mathBreakdown?: string;
  bonusDamage?: number;
  bonusBlock?: number;
}

export interface ArenaFighterState {
  character: Character;
  deckCount: number;
  graveyardCount: number;
  handCount: number;
}

export type TurnPhase =
  | 'DRAW_PHASE'
  | 'PLAYER_TURN'
  | 'OPPONENT_THINKING'
  | 'RESOLVING'
  | 'RESET';
export type CombatAction = 'ATTACK' | 'GUARD';
