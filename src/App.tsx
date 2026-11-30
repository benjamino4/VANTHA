import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Layers,
  Lock,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Sword,
} from 'lucide-react';
import { CharacterCard } from './components/CharacterCard';
import { Dashboard } from './components/Dashboard';
import { SkillCard } from './components/SkillCard';
import { OrvSystemWindow } from './components/OrvSystemWindow';
import { pullPackCards, STARTER_INVENTORY } from './data/skills';
import { useDropZone } from './hooks/useDropZone';
import {
  ArenaFighterState,
  CombatAction,
  SkillCardData,
  TurnPhase,
} from './types';

const DARK_ARENA_URL =
  '/assets/aistudio/Top-down_view_of_an_ancient_dark_stone_arena_table_cracked_o_f9c9472d.jpg';
const DARK_CARD_BACK_URL =
  '/assets/aistudio/Dark_tarot_card_back_design_symmetrical_pattern_glowing_red_da5f7ebf.jpg';
const KNIGHT_PORTRAIT_URL =
  '/assets/aistudio/Dark_fantasy_character_portrait_glowing_red_eyes_wearing_a_h_e6a7beac.jpg';
const NINJA_PORTRAIT_URL =
  '/src/assets/images/tide_phantom_cyan_1795949967159.jpg';

const INITIAL_OPPONENT: ArenaFighterState = {
  character: {
    id: 'opp-sera-02',
    name: 'Shadow Shinobi',
    level: 94,
    primaryType: 'AGI',
    stats: {
      str: 74,
      agi: 99,
      wis: 86,
      vit: 78,
      cha: 85,
      luk: 92,
    },
    currentVit: 78,
    maxVit: 78,
    imageUrl: NINJA_PORTRAIT_URL,
  },
  handCount: 3,
  deckCount: 10,
  graveyardCount: 0,
};

const INITIAL_PLAYER: ArenaFighterState = {
  character: {
    id: 'ply-kaelen-01',
    name: 'Abyssal Knight',
    level: 96,
    primaryType: 'STR',
    stats: {
      str: 98,
      agi: 76,
      wis: 62,
      vit: 91,
      cha: 74,
      luk: 79,
    },
    currentVit: 91,
    maxVit: 91,
    imageUrl: KNIGHT_PORTRAIT_URL,
  },
  handCount: 3,
  deckCount: 10,
  graveyardCount: 0,
};

const OPPONENT_SKILL_POOL: Omit<SkillCardData, 'id'>[] = [
  { name: 'Phantom Kunai', cost: 2, effect: '+5 DMG next hit', type: 'attack', bonusDamage: 5 },
  { name: 'Smoke Veil', cost: 1, effect: 'Block +6 DMG', type: 'guard', bonusBlock: 6 },
  { name: 'Shadow Reflex', cost: 1, effect: '+4 Power boost', type: 'utility', bonusDamage: 4 },
];

function shuffleCards(cards: SkillCardData[]): SkillCardData[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface FloatingPop {
  id: number;
  text: string;
  tone: 'damage' | 'block';
}

export default function App() {
  const [screen, setScreen] = useState<'dashboard' | 'arena'>('dashboard');
  const [showSystemWindow, setShowSystemWindow] = useState(false);
  const [coins] = useState(1200);
  const [winRate] = useState(55);

  // Persistent Player Skill Inventory & Active Arena Deck
  const [inventoryCards, setInventoryCards] = useState<SkillCardData[]>(STARTER_INVENTORY);
  const [activeDeckIds, setActiveDeckIds] = useState<string[]>(() =>
    STARTER_INVENTORY.map((c) => c.id)
  );

  const [opponent, setOpponent] = useState<ArenaFighterState>(INITIAL_OPPONENT);
  const [player, setPlayer] = useState<ArenaFighterState>(INITIAL_PLAYER);
  const [hand, setHand] = useState<SkillCardData[]>(() => STARTER_INVENTORY.slice(0, 2));
  const [playerDeck, setPlayerDeck] = useState<SkillCardData[]>(() =>
    STARTER_INVENTORY.slice(2)
  );
  const [, setPlayerGraveyard] = useState<SkillCardData[]>([]);

  const [turn, setTurn] = useState<TurnPhase>('DRAW_PHASE');
  const [playerAction, setPlayerAction] = useState<CombatAction | null>(null);
  const [opponentAction, setOpponentAction] = useState<CombatAction | null>(null);
  const [opponentLockedIn, setOpponentLockedIn] = useState(false);

  const [playerZoneSkill, setPlayerZoneSkill] = useState<SkillCardData | null>(null);
  const [opponentZoneSkill, setOpponentZoneSkill] = useState<SkillCardData | null>(null);

  // Draw Phase & Graveyard Flight Animations
  const [isDrawingCard, setIsDrawingCard] = useState(false);
  const [graveyardFlyingSkill, setGraveyardFlyingSkill] = useState<SkillCardData | null>(null);
  const [graveyardPulse, setGraveyardPulse] = useState(false);

  const [poppedSkillId, setPoppedSkillId] = useState<string | null>(null);
  const [isDraggingSkill, setIsDraggingSkill] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const [playerPop, setPlayerPop] = useState<FloatingPop | null>(null);
  const [opponentPop, setOpponentPop] = useState<FloatingPop | null>(null);
  const [matchResult, setMatchResult] = useState<'VICTORY' | 'DEFEAT' | null>(null);

  const {
    dropZoneRef: playerDropZoneRef,
    isOver: isHoveringPlayerZone,
    updateHover,
    checkDrop,
    resetHover,
  } = useDropZone(20);

  const timersRef = useRef<number[]>([]);
  const oppSkillCounterRef = useRef(0);
  const playerDeckRef = useRef<SkillCardData[]>(playerDeck);

  useEffect(() => {
    playerDeckRef.current = playerDeck;
  }, [playerDeck]);

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const handleToggleDeckCard = (cardId: string) => {
    setActiveDeckIds((prev) => {
      if (prev.includes(cardId)) {
        if (prev.length <= 3) return prev;
        return prev.filter((id) => id !== cardId);
      }
      return [...prev, cardId];
    });
  };

  const handleOpenPack = (): SkillCardData[] => {
    const pulled = pullPackCards(3);
    setInventoryCards((prev) => [...pulled, ...prev]);
    return pulled;
  };

  const handleDrawCard = () => {
    if (turn !== 'DRAW_PHASE' || isDrawingCard || matchResult) return;

    const currentDeck = playerDeckRef.current;
    if (currentDeck.length === 0) {
      setTurn('PLAYER_TURN');
      return;
    }

    const [drawnCard, ...restDeck] = currentDeck;
    playerDeckRef.current = restDeck;
    setPlayerDeck(restDeck);
    setPlayer((prev) => ({
      ...prev,
      deckCount: restDeck.length,
    }));
    setIsDrawingCard(true);

    scheduleTimeout(() => {
      setIsDrawingCard(false);
      setHand((prev) => [...prev, { ...drawnCard, id: `${drawnCard.id}-match-${Date.now()}` }]);
      setTurn('PLAYER_TURN');
    }, 420);
  };

  const handleSkillDrop = (skill: SkillCardData, point: { x: number; y: number }) => {
    setIsDraggingSkill(false);
    const hit = checkDrop(point);

    if (hit && turn === 'PLAYER_TURN' && !matchResult && !playerZoneSkill) {
      setPlayerZoneSkill(skill);
      setHand((prev) => prev.filter((item) => item.id !== skill.id));
      setPoppedSkillId(null);
    }
  };

  const handleLockIn = () => {
    if (turn !== 'PLAYER_TURN' || !playerAction || matchResult) return;

    const roundPlayerSkill = playerZoneSkill;
    const currentOppVit = opponent.character.currentVit;
    const currentPlayerVit = player.character.currentVit;
    let resolvedOppVit = currentOppVit;
    let resolvedPlayerVit = currentPlayerVit;

    // PHASE 2: OPPONENT_THINKING
    setTurn('OPPONENT_THINKING');
    setOpponentLockedIn(false);

    // After 1.5s thinking delay, AI picks action & plays a Skill Card into OPPONENT SKILL ZONE
    scheduleTimeout(() => {
      const aiChoice: CombatAction = Math.random() < 0.5 ? 'ATTACK' : 'GUARD';
      const oppTemplate =
        OPPONENT_SKILL_POOL[
          Math.floor(Math.random() * OPPONENT_SKILL_POOL.length)
        ];
      oppSkillCounterRef.current += 1;
      const roundOppSkill: SkillCardData = {
        ...oppTemplate,
        id: `opp-skill-${Date.now()}-${oppSkillCounterRef.current}`,
      };

      setOpponentAction(aiChoice);
      setOpponentZoneSkill(roundOppSkill);
      setOpponent((prev) => ({
        ...prev,
        handCount: Math.max(0, prev.handCount - 1),
      }));
      setOpponentLockedIn(true);

      // Brief beat showing 'OPPONENT LOCKED IN' + glowing red border before clash begins
      scheduleTimeout(() => {
        setOpponentLockedIn(false);

        // PHASE 3: RESOLVING
        setTurn('RESOLVING');

        // Impact beat during lunge
        scheduleTimeout(() => {
          setIsShaking(true);
          scheduleTimeout(() => setIsShaking(false), 380);

          const pAtkBonus =
            roundPlayerSkill?.type === 'attack'
              ? (roundPlayerSkill.bonusDamage ?? 5)
              : roundPlayerSkill?.type === 'utility'
                ? (roundPlayerSkill.bonusDamage ?? 4)
                : 0;
          const pGuardBonus =
            roundPlayerSkill?.type === 'guard'
              ? (roundPlayerSkill.bonusBlock ?? 6)
              : 0;

          const oAtkBonus =
            roundOppSkill.type === 'attack'
              ? (roundOppSkill.bonusDamage ?? 5)
              : roundOppSkill.type === 'utility'
                ? (roundOppSkill.bonusDamage ?? 4)
                : 0;
          const oGuardBonus =
            roundOppSkill.type === 'guard'
              ? (roundOppSkill.bonusBlock ?? 6)
              : 0;

          const basePlayerDmg = Math.max(
            8,
            Math.round(
              player.character.stats.str * 0.24 -
                opponent.character.stats.vit * 0.06
            ) + pAtkBonus
          );
          const baseOpponentDmg = Math.max(
            8,
            Math.round(
              opponent.character.stats.agi * 0.24 -
                player.character.stats.vit * 0.06
            ) + oAtkBonus
          );

          let dmgToOpponent = 0;
          let dmgToPlayer = 0;

          if (playerAction === 'ATTACK' && aiChoice === 'ATTACK') {
            dmgToOpponent = basePlayerDmg;
            dmgToPlayer = baseOpponentDmg;
          } else if (playerAction === 'ATTACK' && aiChoice === 'GUARD') {
            dmgToOpponent = Math.max(
              2,
              Math.floor(basePlayerDmg / 2) - oGuardBonus
            );
          } else if (playerAction === 'GUARD' && aiChoice === 'ATTACK') {
            dmgToPlayer = Math.max(
              2,
              Math.floor(baseOpponentDmg / 2) - pGuardBonus
            );
          }

          resolvedOppVit = Math.max(0, currentOppVit - dmgToOpponent);
          resolvedPlayerVit = Math.max(0, currentPlayerVit - dmgToPlayer);

          setOpponent((prev) => ({
            ...prev,
            character: { ...prev.character, currentVit: resolvedOppVit },
          }));
          setPlayer((prev) => ({
            ...prev,
            character: { ...prev.character, currentVit: resolvedPlayerVit },
          }));

          const stamp = Date.now();
          setOpponentPop({
            id: stamp + 1,
            text: dmgToOpponent > 0 ? `-${dmgToOpponent}` : 'BLOCK',
            tone: dmgToOpponent > 0 ? 'damage' : 'block',
          });
          setPlayerPop({
            id: stamp + 2,
            text: dmgToPlayer > 0 ? `-${dmgToPlayer}` : 'BLOCK',
            tone: dmgToPlayer > 0 ? 'damage' : 'block',
          });

          scheduleTimeout(() => {
            setOpponentPop(null);
            setPlayerPop(null);
          }, 1200);
        }, 180);

        // PHASE 4: RESET + GRAVEYARD FLIGHT after 1.5s clash window
        scheduleTimeout(() => {
          setTurn('RESET');

          // Animate played player Skill Card flying from Drop Zone -> Graveyard pile
          if (roundPlayerSkill) {
            setPlayerZoneSkill(null);
            setGraveyardFlyingSkill(roundPlayerSkill);

            scheduleTimeout(() => {
              setGraveyardFlyingSkill(null);
              setPlayerGraveyard((prev) => [...prev, roundPlayerSkill]);
              setPlayer((prev) => ({
                ...prev,
                graveyardCount: prev.graveyardCount + 1,
              }));
              setGraveyardPulse(true);
              scheduleTimeout(() => setGraveyardPulse(false), 380);
            }, 480);
          }

          setOpponentZoneSkill(null);
          setOpponent((prev) => ({
            ...prev,
            graveyardCount: prev.graveyardCount + 1,
            deckCount: Math.max(0, prev.deckCount - 1),
            handCount: 3,
          }));

          const settleMs = roundPlayerSkill ? 560 : 280;

          scheduleTimeout(() => {
            setPlayerAction(null);
            setOpponentAction(null);

            if (resolvedOppVit <= 0 || resolvedPlayerVit <= 0) {
              const didWin = resolvedOppVit <= 0;
              setTurn('PLAYER_TURN');
              scheduleTimeout(() => {
                setMatchResult(didWin ? 'VICTORY' : 'DEFEAT');
              }, 750);
            } else {
              // Start next turn with Draw Phase if cards remain in Deck
              setTurn(playerDeckRef.current.length > 0 ? 'DRAW_PHASE' : 'PLAYER_TURN');
            }
          }, settleMs);
        }, 1500);
      }, 650);
    }, 1500);
  };

  const handlePlayAgain = () => {
    clearAllTimers();
    oppSkillCounterRef.current = 0;

    const equipped = inventoryCards.filter((c) => activeDeckIds.includes(c.id));
    const basePool = equipped.length >= 6 ? equipped : [...equipped, ...STARTER_INVENTORY];
    const shuffled = shuffleCards(basePool);
    const openingHand = shuffled.slice(0, 2);
    const remainingDeck = shuffled.slice(2);

    playerDeckRef.current = remainingDeck;
    setPlayerDeck(remainingDeck);
    setPlayerGraveyard([]);
    setOpponent(INITIAL_OPPONENT);
    setPlayer({
      ...INITIAL_PLAYER,
      handCount: openingHand.length,
      deckCount: remainingDeck.length,
      graveyardCount: 0,
    });
    setHand(openingHand);
    setTurn(remainingDeck.length > 0 ? 'DRAW_PHASE' : 'PLAYER_TURN');
    setPlayerAction(null);
    setOpponentAction(null);
    setOpponentLockedIn(false);
    setPlayerZoneSkill(null);
    setOpponentZoneSkill(null);
    setIsDrawingCard(false);
    setGraveyardFlyingSkill(null);
    setGraveyardPulse(false);
    setPlayerPop(null);
    setOpponentPop(null);
    setIsShaking(false);
    resetHover();
    setMatchResult(null);
  };

  const oppHpPct = Math.round(
    (opponent.character.currentVit / opponent.character.maxVit) * 100
  );
  const playerHpPct = Math.round(
    (player.character.currentVit / player.character.maxVit) * 100
  );

  const oppDefeated = opponent.character.currentVit <= 0;
  const playerDefeated = player.character.currentVit <= 0;

  const getFanLayout = (idx: number, total: number) => {
    if (total <= 1) return { angle: 0, offsetY: 0, zIndex: 20 };
    const center = (total - 1) / 2;
    const dist = idx - center;
    const angle = dist * (total > 3 ? 6 : 8);
    const offsetY = Math.round(Math.abs(dist) * 4);
    const zIndex = 10 + Math.round(10 - Math.abs(dist));
    return { angle, offsetY, zIndex };
  };

  const turnBadgeText =
    turn === 'DRAW_PHASE'
      ? 'DRAW PHASE'
      : turn === 'PLAYER_TURN'
        ? 'YOUR TURN'
        : turn === 'OPPONENT_THINKING'
          ? opponentLockedIn
            ? 'LOCKED IN'
            : 'THINKING'
          : turn === 'RESOLVING'
            ? 'CLASH!'
            : 'RESET';

  const handleFindMatch = () => {
    setShowSystemWindow(true);
  };

  const handleAcceptScenario = () => {
    setShowSystemWindow(false);
    handlePlayAgain();
    setScreen('arena');
  };

  const handleReturnToDashboard = () => {
    clearAllTimers();
    setShowSystemWindow(false);
    setScreen('dashboard');
  };

  if (screen === 'dashboard') {
    const contenderCharacter = {
      ...INITIAL_PLAYER.character,
      level: 4,
    };

    return (
      <>
        <Dashboard
          character={contenderCharacter}
          username="Abyssal_Kaelen"
          coins={coins}
          winRate={winRate}
          inventoryCards={inventoryCards}
          activeDeckIds={activeDeckIds}
          onToggleDeckCard={handleToggleDeckCard}
          onOpenPack={handleOpenPack}
          onFindMatch={handleFindMatch}
        />

        <AnimatePresence>
          {showSystemWindow && (
            <OrvSystemWindow
              onAccept={handleAcceptScenario}
              onClose={() => setShowSystemWindow(false)}
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <div className="font-ios min-h-screen bg-black text-white flex items-center justify-center sm:py-3">
      {/* Pure Black Arena Pit with Full-Color Stone Texture & Spotlight */}
      <motion.div
        animate={
          isShaking
            ? { x: [-10, 10, -10, 10, 0], y: [3, -3, 2, -2, 0] }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.36, ease: 'easeOut' }}
        className="w-full max-w-[404px] min-h-screen sm:min-h-[844px] sm:rounded-[32px] sm:border sm:border-white/15 bg-black flex flex-col justify-between px-3.5 pt-2.5 pb-2 relative overflow-hidden"
        style={{
          backgroundImage: `url(${DARK_ARENA_URL})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow:
            'inset 0 0 80px rgba(0, 0, 0, 0.92), 0 30px 80px rgba(0, 0, 0, 0.95)',
        }}
      >
        {/* Dark Contrast Overlay with Center Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0.88) 100%)',
          }}
        />

        {/* 1. OPPONENT AREA (TOP) */}
        <section
          aria-label="Opponent Area"
          className="relative z-10 flex flex-col items-center"
        >
          {/* Opponent Name & HP Bar */}
          <div className="w-full px-1 mb-1.5">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-crest text-sm font-extrabold uppercase tracking-[0.08em] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] truncate">
                {opponent.character.name}
              </span>
              <span className="font-crest italic text-xs font-extrabold tabular-nums text-sky-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] shrink-0">
                {opponent.character.currentVit}/{opponent.character.maxVit} HP
              </span>
            </div>

            <div className="w-full h-2.5 bg-black/80 border border-white/25 rounded-full overflow-hidden shadow-md">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.6)] transition-all duration-300"
                style={{ width: `${oppHpPct}%` }}
              />
            </div>
          </div>

          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            {/* Turn Phase Indicator & Back to Dashboard */}
            <div className="pt-1 flex flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={handleReturnToDashboard}
                className="bg-white/10 backdrop-blur-md border border-white/25 hover:border-white/50 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white inline-flex items-center gap-1 shadow-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                Hub
              </button>
              <div className="bg-black/75 backdrop-blur-md border border-white/20 rounded-xl px-2.5 py-1.5 shadow-lg">
                <span className="block font-crest text-[9px] font-bold tracking-[0.14em] uppercase text-zinc-400 leading-none">
                  PHASE
                </span>
                <span className="mt-0.5 block font-crest text-xs font-extrabold tracking-wider uppercase text-white leading-none">
                  {turnBadgeText}
                </span>
                {opponentAction && (
                  <span className="mt-1 block font-crest text-[11px] font-extrabold uppercase tracking-wider text-red-400 leading-none">
                    AI: {opponentAction}
                  </span>
                )}
              </div>
            </div>

            {/* Opponent Character Card with Red Glowing Lock-In Border + Lunge */}
            <motion.div
              animate={{
                y: turn === 'RESOLVING' ? 80 : 0,
                scale: turn === 'RESOLVING' ? 1.05 : 1,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className={`relative w-[124px] sm:w-[132px] z-30 rounded-xl transition-shadow duration-150 ${
                opponentLockedIn
                  ? 'ring-2 ring-red-500 shadow-[0_0_32px_rgba(239,68,68,0.95)]'
                  : ''
              }`}
            >
              <CharacterCard
                character={opponent.character}
                stats={opponent.character.stats}
                isDefeated={oppDefeated}
              />

              <AnimatePresence>
                {opponentPop && (
                  <motion.div
                    key={opponentPop.id}
                    initial={{ opacity: 0, y: 8, scale: 0.7 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      y: -40,
                      scale: [0.85, 1.3, 1],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    className={`pointer-events-none absolute inset-x-0 top-1/3 flex justify-center z-50 font-crest italic text-4xl font-extrabold tracking-wider drop-shadow-[0_4px_12px_rgba(0,0,0,0.98)] ${
                      opponentPop.tone === 'damage'
                        ? 'text-red-400'
                        : 'text-sky-300'
                    }`}
                  >
                    {opponentPop.text}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Top Right: Opponent Hand (Card Backs) + Deck Count */}
            <div className="flex flex-col items-end gap-1.5 pt-1">
              <div
                className="flex items-center -space-x-3"
                aria-label={`Opponent hand: ${opponent.handCount} cards`}
              >
                {Array.from({ length: opponent.handCount }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-7 h-11 rounded-md border border-red-700/80 overflow-hidden"
                    style={{
                      backgroundImage: `url(${DARK_CARD_BACK_URL})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      transform: `rotate(${(idx - 1) * 8}deg)`,
                      filter: 'drop-shadow(0 0 8px rgba(220, 38, 38, 0.75))',
                    }}
                  />
                ))}
              </div>

              <div className="bg-black/75 border border-white/20 px-2.5 py-0.5 rounded-full shadow-lg flex items-center gap-1.5">
                <Layers className="w-3 h-3 text-red-400" aria-hidden="true" />
                <span className="font-crest italic text-xs font-extrabold tabular-nums text-white">
                  {opponent.deckCount}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Inline Turn Status Indicator */}
        <div className="relative z-40 h-6 flex items-center justify-center my-0.5">
          <AnimatePresence mode="wait">
            {turn === 'DRAW_PHASE' && (
              <motion.button
                key="draw-phase-banner"
                type="button"
                onClick={handleDrawCard}
                disabled={isDrawingCard}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                whileTap={{ scale: 0.95 }}
                className="bg-cyan-500/25 border border-cyan-300 px-3.5 py-0.5 rounded-full font-crest text-xs font-extrabold tracking-[0.16em] uppercase text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.6)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-cyan-300" aria-hidden="true" />
                {isDrawingCard ? 'DRAWING...' : 'DRAW PHASE · DRAW 1 CARD'}
              </motion.button>
            )}
            {turn === 'OPPONENT_THINKING' && !opponentLockedIn && (
              <motion.div
                key="thinking-banner"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="bg-black/80 border border-red-600/70 px-3 py-0.5 rounded-md font-crest text-xs font-extrabold tracking-[0.16em] uppercase text-red-300"
              >
                OPPONENT IS THINKING...
              </motion.div>
            )}
            {turn === 'OPPONENT_THINKING' && opponentLockedIn && (
              <motion.div
                key="locked-banner"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="bg-red-700 border border-red-300 px-3 py-0.5 rounded-md font-crest text-xs font-extrabold tracking-[0.18em] uppercase text-white shadow-[0_0_20px_rgba(239,68,68,0.85)]"
              >
                OPPONENT LOCKED IN
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 2. TWO CENTER SKILL DROP ZONES (Crimson & Cyan) */}
        <section
          aria-label="Center Skill Drop Zones"
          className="relative z-20 flex flex-col items-center justify-center gap-2 my-1"
        >
          {/* TOP ZONE: OPPONENT SKILL ZONE */}
          <div
            className={`relative w-[176px] h-[74px] rounded-2xl border-2 border-dashed border-red-600 flex items-center justify-center text-center transition-all duration-150 ${
              opponentZoneSkill ? 'bg-red-950/60' : 'bg-black/65'
            }`}
            style={{
              boxShadow: opponentZoneSkill
                ? 'inset 0 0 22px rgba(220, 38, 38, 0.5), 0 0 22px rgba(220, 38, 38, 0.65)'
                : 'inset 0 0 18px rgba(0, 0, 0, 0.85), 0 0 14px rgba(185, 28, 28, 0.45)',
            }}
          >
            <AnimatePresence mode="wait">
              {opponentZoneSkill ? (
                <motion.div
                  key={opponentZoneSkill.id}
                  initial={{ scale: 0.7, opacity: 0, y: -18 }}
                  animate={{ scale: 0.41, opacity: 1, y: 0 }}
                  exit={{ scale: 0.25, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="pointer-events-none flex items-center justify-center"
                >
                  <SkillCard skill={opponentZoneSkill} />
                </motion.div>
              ) : (
                <motion.div
                  key="opp-zone-label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-2 pointer-events-none"
                >
                  <span className="block font-crest text-[11px] font-extrabold tracking-[0.14em] uppercase text-red-300">
                    OPPONENT SKILL ZONE
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM ZONE: YOUR SKILL ZONE */}
          <div
            ref={playerDropZoneRef}
            className={`relative w-[176px] h-[74px] rounded-2xl border-2 border-dashed border-cyan-400 flex items-center justify-center text-center transition-all duration-150 ${
              isHoveringPlayerZone
                ? 'bg-cyan-950/70 scale-105'
                : isDraggingSkill
                  ? 'bg-cyan-950/45 scale-[1.02]'
                  : playerZoneSkill
                    ? 'bg-cyan-950/55'
                    : 'bg-black/65'
            }`}
            style={{
              boxShadow: isHoveringPlayerZone
                ? 'inset 0 0 24px rgba(34, 211, 238, 0.6), 0 0 28px rgba(34, 211, 238, 0.75)'
                : 'inset 0 0 18px rgba(0, 0, 0, 0.85), 0 0 16px rgba(6, 182, 212, 0.45)',
            }}
          >
            <AnimatePresence mode="wait">
              {playerZoneSkill ? (
                <motion.div
                  key={playerZoneSkill.id}
                  initial={{ scale: 0.75, opacity: 0.7 }}
                  animate={{ scale: 0.41, opacity: 1 }}
                  exit={{ scale: 0.25, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="pointer-events-none flex items-center justify-center"
                >
                  <SkillCard skill={playerZoneSkill} />
                </motion.div>
              ) : (
                <motion.div
                  key="player-zone-label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-2 pointer-events-none"
                >
                  <span className="block font-crest text-[11px] font-extrabold tracking-[0.14em] uppercase text-cyan-300">
                    YOUR SKILL ZONE
                  </span>
                  <span className="block text-[9px] font-medium text-cyan-100/75 leading-tight mt-0.5">
                    Drag a Skill Card here
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 3. PLAYER AREA (BOTTOM) */}
        <section
          aria-label="Player Area"
          className="relative z-20 flex flex-col items-center"
        >
          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            {/* Bottom Left: Player HP & Stats */}
            <div className="flex flex-col gap-1 pb-0.5">
              <div className="bg-black/75 border border-red-900/60 rounded-xl p-1.5 shadow-lg">
                <div className="flex items-baseline justify-between gap-1 mb-1">
                  <span className="font-crest text-[10px] font-bold tracking-[0.12em] uppercase text-red-300">
                    HP
                  </span>
                  <span className="font-crest italic text-[11px] font-extrabold tabular-nums text-white">
                    {player.character.currentVit}/{player.character.maxVit}
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-900 border border-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500 shadow-[0_0_10px_rgba(220,38,38,0.7)] transition-all duration-300"
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
              </div>

              <div className="bg-black/75 border border-white/20 rounded-xl grid grid-cols-2 gap-1 p-1.5 text-[10px] tabular-nums shadow-lg">
                <div className="flex justify-between">
                  <span className="text-zinc-400 font-bold">STR</span>
                  <span className="text-white font-black italic">
                    {player.character.stats.str}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400 font-bold">AGI</span>
                  <span className="text-white font-black italic">
                    {player.character.stats.agi}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400 font-bold">WIS</span>
                  <span className="text-white font-black italic">
                    {player.character.stats.wis}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400 font-bold">LUK</span>
                  <span className="text-white font-black italic">
                    {player.character.stats.luk}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Center: Player Character Card (Lunges Up y: -80, scale: 1.05 on RESOLVING) */}
            <motion.div
              animate={{
                y: turn === 'RESOLVING' ? -80 : 0,
                scale: turn === 'RESOLVING' ? 1.05 : 1,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="relative w-[118px] sm:w-[126px] z-30"
            >
              <CharacterCard
                character={player.character}
                stats={player.character.stats}
                isDefeated={playerDefeated}
              />

              <AnimatePresence>
                {playerPop && (
                  <motion.div
                    key={playerPop.id}
                    initial={{ opacity: 0, y: 8, scale: 0.7 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      y: -40,
                      scale: [0.85, 1.3, 1],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    className={`pointer-events-none absolute inset-x-0 top-1/3 flex justify-center z-50 font-crest italic text-4xl font-extrabold tracking-wider drop-shadow-[0_4px_12px_rgba(0,0,0,0.98)] ${
                      playerPop.tone === 'damage'
                        ? 'text-red-400'
                        : 'text-sky-300'
                    }`}
                  >
                    {playerPop.text}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Bottom Right: Player Deck (with DRAW CARD action) & Graveyard */}
            <div className="flex flex-col items-end gap-1 pb-0.5 relative">
              {turn === 'DRAW_PHASE' && player.deckCount > 0 && (
                <motion.button
                  type="button"
                  onClick={handleDrawCard}
                  disabled={isDrawingCard}
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                  whileTap={{ scale: 0.94 }}
                  className="mb-0.5 px-2.5 py-1 rounded-full bg-cyan-400 text-black font-crest text-[11px] font-black tracking-[0.12em] uppercase shadow-[0_0_18px_rgba(34,211,238,0.9)] cursor-pointer whitespace-nowrap"
                >
                  DRAW CARD
                </motion.button>
              )}

              <button
                type="button"
                onClick={handleDrawCard}
                disabled={turn !== 'DRAW_PHASE' || isDrawingCard || player.deckCount === 0}
                className={`bg-black/75 border w-[84px] rounded-xl px-2 py-1 flex items-center justify-between shadow-lg transition-all ${
                  turn === 'DRAW_PHASE' && player.deckCount > 0
                    ? 'border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.65)] cursor-pointer'
                    : 'border-white/20 cursor-default'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Layers className="w-3 h-3 text-sky-400" aria-hidden="true" />
                  <span className="font-crest text-[10px] font-bold tracking-wider uppercase text-zinc-300">
                    DECK
                  </span>
                </div>
                <span className="font-crest italic text-xs font-extrabold tabular-nums text-white">
                  {player.deckCount}
                </span>
              </button>

              <motion.div
                animate={graveyardPulse ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={{ duration: 0.35 }}
                className={`bg-black/75 border w-[84px] rounded-xl px-2 py-1 flex items-center justify-between shadow-lg transition-colors ${
                  graveyardPulse
                    ? 'border-red-400 shadow-[0_0_16px_rgba(248,113,113,0.8)]'
                    : 'border-red-900/55'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Skull className="w-3 h-3 text-red-400" aria-hidden="true" />
                  <span className="font-crest text-[10px] font-bold tracking-wider uppercase text-zinc-300">
                    GRAVE
                  </span>
                </div>
                <span className="font-crest italic text-xs font-extrabold tabular-nums text-white">
                  {player.graveyardCount}
                </span>
              </motion.div>

              {playerZoneSkill && (
                <div className="text-right font-crest text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                  {playerZoneSkill.effect}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons Below Player's Card: ATTACK, GUARD, LOCK IN */}
          <div className="w-full grid grid-cols-3 gap-2 mt-2 px-0.5">
            <button
              type="button"
              disabled={turn !== 'PLAYER_TURN' || Boolean(matchResult)}
              onClick={() => setPlayerAction('ATTACK')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border-2 font-crest text-sm font-extrabold tracking-[0.1em] uppercase text-white inline-flex items-center justify-center gap-1.5 shadow-xl transition-all whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                playerAction === 'ATTACK'
                  ? 'bg-red-700 border-red-300 shadow-[0_0_20px_rgba(220,38,38,0.75)]'
                  : 'bg-black/80 border-red-700/80 hover:border-red-500'
              }`}
            >
              <Sword className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ATTACK
            </button>

            <button
              type="button"
              disabled={turn !== 'PLAYER_TURN' || Boolean(matchResult)}
              onClick={() => setPlayerAction('GUARD')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border-2 font-crest text-sm font-extrabold tracking-[0.1em] uppercase text-white inline-flex items-center justify-center gap-1.5 shadow-xl transition-all whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                playerAction === 'GUARD'
                  ? 'bg-sky-700 border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.65)]'
                  : 'bg-black/80 border-sky-600/80 hover:border-sky-400'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              GUARD
            </button>

            <button
              type="button"
              disabled={
                turn !== 'PLAYER_TURN' || !playerAction || Boolean(matchResult)
              }
              onClick={handleLockIn}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border-2 font-crest text-sm font-extrabold tracking-[0.1em] uppercase text-white inline-flex items-center justify-center gap-1.5 shadow-xl transition-all whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                turn === 'PLAYER_TURN' && playerAction
                  ? 'bg-amber-600 border-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.65)] hover:bg-amber-500'
                  : 'bg-black/75 border-white/25 text-zinc-400'
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              LOCK IN
            </button>
          </div>
        </section>

        {/* FLYING CARD ANIMATIONS: DECK -> HAND & DROP ZONE -> GRAVEYARD */}
        <AnimatePresence>
          {isDrawingCard && (
            <motion.div
              key="flying-draw-card"
              initial={{ x: 120, y: 125, scale: 0.42, rotate: 14, opacity: 0.9 }}
              animate={{ x: 0, y: 245, scale: 0.95, rotate: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[90] w-[108px] h-[152px] rounded-xl border-2 border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.85)] overflow-hidden"
              style={{
                backgroundImage: `url(${DARK_CARD_BACK_URL})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
          )}

          {graveyardFlyingSkill && (
            <motion.div
              key={`grave-fly-${graveyardFlyingSkill.id}`}
              initial={{ x: 0, y: -10, scale: 0.44, rotate: 0, opacity: 1 }}
              animate={{ x: 122, y: 120, scale: 0.16, rotate: 24, opacity: 0.12 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[90]"
            >
              <SkillCard skill={graveyardFlyingSkill} interactiveMode="showcase" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4. PLAYER'S HAND */}
        <section
          aria-label="Player Hand"
          className="relative z-50 pt-1 pb-0.5 min-h-[172px] flex justify-center items-end pointer-events-none"
        >
          <div className="flex items-end justify-center -space-x-6 pointer-events-auto">
            {hand.map((skill, idx) => {
              const fan = getFanLayout(idx, hand.length);
              const isPopped = poppedSkillId === skill.id;
              return (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  disabled={turn !== 'PLAYER_TURN' || Boolean(matchResult)}
                  isPopped={isPopped}
                  onPop={() => setPoppedSkillId(skill.id)}
                  onUnpop={() =>
                    setPoppedSkillId((prev) =>
                      prev === skill.id ? null : prev
                    )
                  }
                  onDragStartCard={() => setIsDraggingSkill(true)}
                  onDragMoveCard={(point) => {
                    updateHover(point);
                  }}
                  onDragEndCard={(point) => handleSkillDrop(skill, point)}
                  fanAngle={fan.angle}
                  fanOffsetY={fan.offsetY}
                  zIndex={fan.zIndex}
                />
              );
            })}
          </div>
        </section>

        {/* 5. MASSIVE GLOWING VICTORY / DEFEAT OVERLAY */}
        <AnimatePresence>
          {matchResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`w-full max-w-[320px] rounded-2xl border-2 bg-[#0c070d] p-7 text-center shadow-2xl ${
                  matchResult === 'VICTORY'
                    ? 'border-sky-400 shadow-[0_0_60px_rgba(56,189,248,0.45)]'
                    : 'border-red-600 shadow-[0_0_60px_rgba(220,38,38,0.5)]'
                }`}
              >
                <h2
                  className={`font-crest italic text-6xl font-extrabold uppercase tracking-[0.16em] leading-none ${
                    matchResult === 'VICTORY'
                      ? 'text-sky-300 drop-shadow-[0_0_24px_rgba(56,189,248,0.9)]'
                      : 'text-red-500 drop-shadow-[0_0_24px_rgba(239,68,68,0.9)]'
                  }`}
                >
                  {matchResult}
                </h2>
                <p className="mt-3 text-xs text-zinc-300 tabular-nums">
                  {matchResult === 'VICTORY'
                    ? `${opponent.character.name} shattered · ${player.character.currentVit}/${player.character.maxVit} HP remaining`
                    : `${player.character.name} shattered · Opponent ${opponent.character.currentVit}/${opponent.character.maxVit} HP`}
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handlePlayAgain}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-full border-2 border-white bg-white text-black font-crest text-base font-extrabold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnToDashboard}
                    className="w-full min-h-[40px] px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white font-crest text-sm font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 hover:bg-white/15 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    Return to Dashboard
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
