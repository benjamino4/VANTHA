import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
  Coins,
  Eye,
  Flame,
  Home,
  Layers,
  Lock,
  Plus,
  Scale,
  Shield,
  Sparkles,
  Sword,
  Swords,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';
import { CharacterCard } from './CharacterCard';
import { OrvSystemWindow } from './OrvSystemWindow';
import { PackOpening } from './PackOpening';
import { SkillCard } from './SkillCard';
import { Character, PrimaryType, SkillCardData } from '../types';

type DashboardTab = 'home' | 'deck' | 'market' | 'spectate';

interface DashboardProps {
  character: Character;
  username: string;
  coins: number;
  winRate: number;
  inventoryCards: SkillCardData[];
  activeDeckIds: string[];
  onToggleDeckCard: (cardId: string) => void;
  onOpenPack: () => SkillCardData[];
  onFindMatch: () => void;
}

const SPOTLIGHT_BY_TYPE: Record<PrimaryType, string> = {
  STR: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(239,68,68,0.34) 38%, transparent 72%)',
  AGI: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(56,189,248,0.34) 38%, transparent 72%)',
  WIS: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(168,85,247,0.34) 38%, transparent 72%)',
  VIT: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(16,185,129,0.34) 38%, transparent 72%)',
  CHA: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(245,158,11,0.34) 38%, transparent 72%)',
  LUK: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(236,72,153,0.34) 38%, transparent 72%)',
};

const DOKKAEBI_LEDGER = [
  { id: 'ldg-1', label: 'Sub-Scenario #03 Clear', amount: '+300', isTax: false, time: '12m ago' },
  { id: 'ldg-2', label: 'Dokkaebi Channel Tax (5%)', amount: '-15', isTax: true, time: '12m ago' },
  { id: 'ldg-3', label: 'P2P Skill Sale: Crimson Slash', amount: '+450', isTax: false, time: '1h ago' },
  { id: 'ldg-4', label: 'Dokkaebi Market Levy (5%)', amount: '-23', isTax: true, time: '1h ago' },
  { id: 'ldg-5', label: 'Arena Duel Bounty', amount: '+180', isTax: false, time: '3h ago' },
  { id: 'ldg-6', label: 'Dokkaebi Entry Tribute', amount: '-50', isTax: true, time: '3h ago' },
];

type AllyStatus = 'Online' | 'In Duel' | 'Offline' | 'Invited';

interface Ally {
  id: string;
  name: string;
  initials: string;
  status: AllyStatus;
  accent: string;
}

const INITIAL_ALLIES: Ally[] = [
  {
    id: 'ally-1',
    name: 'Yoo_Joonghyuk',
    initials: 'YJ',
    status: 'Online',
    accent: 'from-cyan-500/40 to-blue-900/60',
  },
  {
    id: 'ally-2',
    name: 'Han_Sooyoung',
    initials: 'HS',
    status: 'Online',
    accent: 'from-purple-500/40 to-fuchsia-900/60',
  },
  {
    id: 'ally-3',
    name: 'Jung_Heewon',
    initials: 'JH',
    status: 'In Duel',
    accent: 'from-red-500/40 to-rose-900/60',
  },
  {
    id: 'ally-4',
    name: 'Lee_Hyunsung',
    initials: 'LH',
    status: 'Offline',
    accent: 'from-zinc-500/40 to-zinc-800/60',
  },
];

interface AscensionProtocolProps {
  level: number;
  winRate: number;
  coins: number;
}

const AscensionProtocol: React.FC<AscensionProtocolProps> = ({
  level,
  winRate,
  coins,
}) => {
  if (level < 50) return null;

  const levelPct = Math.min(100, Math.round((level / 50) * 100));
  const winRatePct = Math.min(100, Math.round((winRate / 60) * 100));
  const coinsPct = Math.min(100, Math.round((coins / 50000) * 100));
  const canAscend = level >= 50 && winRate > 60 && coins >= 50000;

  return (
    <section
      aria-label="Ascension Protocol"
      className="border border-dashed border-white bg-white/5 backdrop-blur-xl rounded-2xl p-4 text-white"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[11px] font-black tracking-[0.24em] uppercase text-white">
          ASCENSION PROTOCOL
        </h2>
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">
          Constellation
        </span>
      </div>

      <div className="space-y-2.5">
        <div>
          <div className="flex items-baseline justify-between text-[11px] mb-1">
            <span className="font-semibold text-white">
              LEVEL 50 (Currently {level})
            </span>
            <span className="font-black italic text-xs text-white tabular-nums">
              {level}/50
            </span>
          </div>
          <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${levelPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between text-[11px] mb-1">
            <span className="font-semibold text-white">
              WIN RATE &gt; 60% (Currently {winRate}%)
            </span>
            <span className="font-black italic text-xs text-white tabular-nums">
              {winRate}%
            </span>
          </div>
          <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${winRatePct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between text-[11px] mb-1">
            <span className="font-semibold text-white">
              50,000 COINS (Currently {coins.toLocaleString()})
            </span>
            <span className="font-black italic text-xs text-white tabular-nums">
              {coins.toLocaleString()}
            </span>
          </div>
          <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${coinsPct}%` }}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!canAscend}
        className={`mt-3 w-full min-h-[36px] rounded-full border text-[11px] font-black tracking-[0.2em] uppercase inline-flex items-center justify-center gap-1.5 ${
          canAscend
            ? 'bg-white text-black border-white cursor-pointer'
            : 'bg-white/10 border-white/25 text-white/50 cursor-not-allowed'
        }`}
      >
        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{canAscend ? 'ASCEND' : 'LOCKED'}</span>
      </button>
    </section>
  );
};

const MARKET_LISTINGS: {
  id: string;
  card: SkillCardData;
  price: number;
  seller: string;
}[] = [
  {
    id: 'mkt-1',
    card: {
      id: 'mkt-card-1',
      name: 'Crimson Slash',
      cost: 2,
      effect: '+5 DMG next hit',
      type: 'attack',
    },
    price: 850,
    seller: 'Vesper_99',
  },
  {
    id: 'mkt-2',
    card: {
      id: 'mkt-card-2',
      name: 'Abyssal Ward',
      cost: 1,
      effect: 'Block +6 DMG',
      type: 'guard',
    },
    price: 620,
    seller: 'IronWarden',
  },
  {
    id: 'mkt-3',
    card: {
      id: 'mkt-card-3',
      name: 'Soul Overdrive',
      cost: 1,
      effect: '+4 Power boost',
      type: 'utility',
    },
    price: 1100,
    seller: 'Starborn_K',
  },
];

export const Dashboard: React.FC<DashboardProps> = ({
  character,
  username,
  coins,
  winRate,
  inventoryCards,
  activeDeckIds,
  onToggleDeckCard,
  onOpenPack,
  onFindMatch,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('home');
  const [tabBounceKey, setTabBounceKey] = useState<Record<DashboardTab, number>>({
    home: 0,
    deck: 0,
    market: 0,
    spectate: 0,
  });

  // Interactive Modal / Tooltip States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showXpTooltip, setShowXpTooltip] = useState(false);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [showCardZoom, setShowCardZoom] = useState(false);
  const [showLockedWindow, setShowLockedWindow] = useState(false);

  // Flip-Open Deck Overlay & Skill Card Detail Modal
  const [showDeckOverlay, setShowDeckOverlay] = useState(false);
  const [selectedDeckCard, setSelectedDeckCard] = useState<SkillCardData | null>(null);
  const [deckActionNotice, setDeckActionNotice] = useState<string | null>(null);

  // Nebula / Allies State
  const [allies, setAllies] = useState<Ally[]>(INITIAL_ALLIES);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [invitePlayerId, setInvitePlayerId] = useState('');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = invitePlayerId.trim();
    if (!trimmed) return;
    const cleanName = trimmed.replace(/^@/, '');
    const initials = cleanName.slice(0, 2).toUpperCase();
    setAllies((prev) => [
      {
        id: `ally-${Date.now()}`,
        name: cleanName,
        initials,
        status: 'Invited',
        accent: 'from-emerald-500/40 to-teal-900/60',
      },
      ...prev,
    ]);
    setInvitePlayerId('');
    setShowInviteModal(false);
  };

  const handleSelectTab = (tab: DashboardTab) => {
    setTabBounceKey((prev) => ({
      ...prev,
      [tab]: prev[tab] + 1,
    }));

    if (tab === 'deck') {
      setShowDeckOverlay(true);
      setActiveTab('deck');
      return;
    }

    setShowDeckOverlay(false);
    setActiveTab(tab);

    if (tab === 'spectate' && character.level < 50) {
      setShowLockedWindow(true);
    }
  };

  const handleSetInDeck = (card: SkillCardData) => {
    const isCurrentlyInDeck = activeDeckIds.includes(card.id);
    if (isCurrentlyInDeck && activeDeckIds.length <= 3) {
      setDeckActionNotice('Minimum 3 Skill Cards must stay in your Deck.');
      return;
    }
    onToggleDeckCard(card.id);
    setDeckActionNotice(
      isCurrentlyInDeck
        ? `${card.name} removed from active Deck.`
        : `${card.name} set in active Deck!`
    );
  };

  return (
    <div className="font-ios min-h-screen bg-black text-white flex items-center justify-center sm:py-3">
      {/* Pure Black #000000 Mobile Shell with Liquid Glass Controls */}
      <div className="w-full max-w-[404px] min-h-screen sm:min-h-[844px] sm:rounded-[34px] sm:border sm:border-white/15 bg-black flex flex-col justify-between px-4 pt-4 pb-4 relative overflow-hidden">
        {/* TOP LIQUID GLASS PILL HEADER */}
        <header className="relative z-30 flex items-center justify-between gap-2 px-3 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full shadow-lg">
          {/* Left: Interactive Profile Avatar & Username */}
          <motion.div
            role="button"
            tabIndex={0}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowXpTooltip(false);
              setShowProfileModal(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowXpTooltip(false);
                setShowProfileModal(true);
              }
            }}
            aria-label="Open Contender Profile"
            className="flex items-center gap-2.5 min-w-0 cursor-pointer focus-visible:outline-none"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/50 shrink-0 bg-zinc-900">
              {character.imageUrl ? (
                <img
                  src={character.imageUrl}
                  alt={username}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-black text-xs text-white">
                  {username.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/55 leading-none">
                Contender
              </span>
              <span className="block mt-0.5 text-xs font-bold tracking-tight text-white truncate">
                {username}
              </span>
            </div>
          </motion.div>

          {/* Center: Clickable Level Badge with Hover Bounce + XP Tooltip */}
          <motion.button
            type="button"
            whileHover={{ y: [0, -4, 0] }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setShowXpTooltip((prev) => !prev)}
            aria-expanded={showXpTooltip}
            aria-label="Toggle XP details"
            className="shrink-0 px-3 py-1 rounded-full bg-white/10 border border-white/30 hover:border-white/60 transition-colors cursor-pointer"
          >
            <span className="text-xs font-black italic tracking-tight text-white tabular-nums">
              Lv. {character.level}
            </span>
          </motion.button>

          {/* Right: Clickable Coin Balance with Hover Shine + Dokkaebi Ledger */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowXpTooltip(false);
              setShowLedgerModal(true);
            }}
            aria-label="Open Dokkaebi Ledger"
            className="group relative overflow-hidden shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-white/25 hover:border-amber-300/70 transition-colors cursor-pointer"
          >
            {/* Hover Diagonal Shine Sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] group-hover:translate-x-[200%] transition-transform duration-700 ease-out"
            />
            <Coins className="relative z-10 w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="relative z-10 text-xs font-black italic tracking-tight text-white tabular-nums">
              {coins.toLocaleString()}
            </span>
          </motion.button>
        </header>

        {/* LEVEL XP TOOLTIP POPOVER */}
        <AnimatePresence>
          {showXpTooltip && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="absolute top-[68px] inset-x-4 z-40 rounded-2xl bg-black/90 backdrop-blur-2xl border border-white/30 p-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                  <span className="text-[11px] font-black uppercase tracking-[0.18em] text-white">
                    XP &amp; LEVEL PROGRESSION
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowXpTooltip(false)}
                  aria-label="Dismiss XP tooltip"
                  className="text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-white/75 font-medium">Current XP</span>
                <span className="font-black italic text-cyan-300 tabular-nums">
                  1,420 / 2,000 XP
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden mb-2">
                <div className="h-full w-[71%] rounded-full bg-gradient-to-r from-cyan-400 to-white" />
              </div>
              <p className="text-[11px] text-white/70 leading-relaxed">
                Earn <span className="font-bold text-white">+120 XP</span> per Arena Victory and{' '}
                <span className="font-bold text-white">+40 XP</span> per match completed. Reach{' '}
                <span className="font-bold text-cyan-300">Level 50</span> to unlock the Ascension Protocol.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MAIN STAGE */}
        <main className="relative z-10 flex-1 flex flex-col justify-between py-3 gap-3">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="tab-home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col justify-between gap-3"
              >
                {/* CENTER STAGE: FULL-COLOR CHARACTER CARD (TAP TO ZOOM) */}
                <section
                  aria-label="Contender Showcase"
                  className="relative flex-1 flex flex-col items-center justify-center py-2"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-80 h-96 rounded-full blur-2xl"
                    style={{
                      background: SPOTLIGHT_BY_TYPE[character.primaryType],
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-48 h-56 rounded-full blur-xl bg-white/10"
                  />

                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    onClick={() => setShowCardZoom(true)}
                    role="button"
                    tabIndex={0}
                    aria-label="Tap to inspect full character card lore and stats"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setShowCardZoom(true);
                      }
                    }}
                    className="relative z-10 w-[166px] min-[390px]:w-[184px] cursor-pointer focus-visible:outline-none"
                  >
                    <CharacterCard character={character} stats={character.stats} />
                  </motion.div>
                  <span className="relative z-10 mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                    Tap Card to Inspect
                  </span>
                </section>

                {/* NEBULA / ALLIES HORIZONTAL LIST */}
                <section aria-label="Nebula Allies" className="relative z-20">
                  <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/75">
                      NEBULA / ALLIES
                    </span>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowInviteModal(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-white" aria-hidden="true" />
                      Invite Ally
                    </motion.button>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {allies.map((ally) => {
                      const dotColor =
                        ally.status === 'Online'
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                          : ally.status === 'In Duel'
                            ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                            : ally.status === 'Invited'
                              ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                              : 'bg-zinc-500';
                      return (
                        <div
                          key={ally.id}
                          className="shrink-0 flex items-center gap-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-2.5 py-2 min-w-[138px]"
                        >
                          <div className="relative shrink-0">
                            <div
                              className={`w-8 h-8 rounded-full bg-gradient-to-br ${ally.accent} border border-white/40 flex items-center justify-center text-[11px] font-black text-white`}
                            >
                              {ally.initials}
                            </div>
                            <span
                              aria-hidden="true"
                              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-black ${dotColor}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-white truncate max-w-[92px]">
                              {ally.name}
                            </p>
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-white/55">
                              {ally.status}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* HIDDEN UNTIL LEVEL 50: ASCENSION PROTOCOL */}
                <AscensionProtocol
                  level={character.level}
                  winRate={winRate}
                  coins={coins}
                />

                {/* 3. FIND MATCH BUTTON (HEAVY SHADOW + PHYSICAL PRESS) */}
                <motion.button
                  type="button"
                  whileHover={{
                    boxShadow: '0 16px 36px rgba(0,0,0,0.95), 0 0 28px rgba(255,255,255,0.35)',
                  }}
                  whileTap={{ y: 5, scale: 0.98 }}
                  onClick={onFindMatch}
                  className="w-full rounded-full bg-gradient-to-r from-white/15 via-white/10 to-white/5 bg-white/10 backdrop-blur-md border border-white/35 py-4 text-white text-sm font-black tracking-[0.22em] uppercase inline-flex items-center justify-center gap-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.95),0_0_20px_rgba(255,255,255,0.18)] transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0 text-white" aria-hidden="true" />
                  FIND MATCH
                </motion.button>
              </motion.div>
            )}

            {activeTab === 'market' && (
              <motion.div
                key="tab-market"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col gap-3 py-1 overflow-y-auto no-scrollbar"
              >
                {/* DOKKAEBI BAGS (PHYSICS PACK OPENING) */}
                <PackOpening
                  onRipPack={onOpenPack}
                  onInspectCard={(card) => {
                    setDeckActionNotice(null);
                    setSelectedDeckCard(card);
                  }}
                />

                <div className="px-1 pt-1">
                  <h2 className="text-xs font-black tracking-[0.2em] uppercase text-white/80">
                    P2P MARKET
                  </h2>
                  <p className="text-[11px] text-white/55">
                    Star Stream exchange ·{' '}
                    <span className="font-black italic text-white">
                      {coins.toLocaleString()}
                    </span>{' '}
                    coins
                  </p>
                </div>

                <div className="space-y-2">
                  {MARKET_LISTINGS.map((listing) => (
                    <div
                      key={listing.id}
                      className="w-full text-left rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-black tracking-wide uppercase text-white truncate">
                          {listing.card.name}
                        </span>
                        <span className="block text-[11px] font-medium text-cyan-300">
                          {listing.card.effect}
                        </span>
                        <span className="block text-[10px] text-white/50 mt-0.5">
                          Seller: {listing.seller}
                        </span>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <span className="text-sm font-black italic text-amber-300 tabular-nums flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                          {listing.price.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/80">
                          Listed
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'spectate' && (
              <motion.div
                key="tab-spectate"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col justify-center items-center text-center px-2"
              >
                <div className="w-full rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 shadow-xl">
                  <div className="w-12 h-12 mx-auto rounded-full bg-white/10 border border-white/30 flex items-center justify-center mb-3">
                    <Eye className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <h2 className="text-xs font-black tracking-[0.24em] uppercase text-white">
                    CONSTELLATION SANCTUM
                  </h2>
                  <p className="mt-2.5 text-xs text-white/70 leading-relaxed">
                    Feature Locked: Requires Level 50 to observe live Constellation scenarios.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowLockedWindow(true)}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/30 text-[10px] font-black tracking-[0.18em] uppercase text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    Inspect Lock Status
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* iOS 27 LIQUID GLASS BOTTOM TAB BAR */}
        <div className="relative z-30 flex justify-center pt-1">
          <nav
            aria-label="Primary Navigation"
            className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-3 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.85)]"
          >
            <ul className="flex items-center justify-center gap-2">
              {(
                [
                  { id: 'home', label: 'Home', Icon: Home },
                  { id: 'deck', label: 'Deck', Icon: Layers },
                  { id: 'market', label: 'Market', Icon: Scale },
                  { id: 'spectate', label: 'Spectate', Icon: Eye },
                ] as const
              ).map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <li key={id} className="relative">
                    <button
                      type="button"
                      onClick={() => handleSelectTab(id)}
                      aria-label={label}
                      aria-current={isActive ? 'page' : undefined}
                      className="relative px-4 py-2 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="liquid-tab-active-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-full bg-white/25 border border-white/40 shadow-[0_0_16px_rgba(255,255,255,0.5)]"
                        />
                      )}

                      <motion.div
                        key={`${id}-${tabBounceKey[id]}`}
                        initial={false}
                        animate={
                          tabBounceKey[id] > 0
                            ? { y: [0, -5, 0], scale: [1, 1.2, 1] }
                            : { y: 0, scale: 1 }
                        }
                        transition={{
                          duration: 0.3,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="relative z-10 flex items-center justify-center"
                      >
                        <Icon
                          className="w-5 h-5 text-white"
                          strokeWidth={isActive ? 2.4 : 1.85}
                          aria-hidden="true"
                        />
                      </motion.div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* MODAL 1: PLAYER FULL PROFILE */}
        <AnimatePresence>
          {showProfileModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[115] bg-black/80 backdrop-blur-md flex items-center justify-center px-4"
              onClick={() => setShowProfileModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[352px] rounded-3xl bg-zinc-950/95 border border-white/25 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.95)]"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/60 bg-zinc-900">
                      {character.imageUrl && (
                        <img
                          src={character.imageUrl}
                          alt={username}
                          className="w-full h-full object-cover object-top"
                        />
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-black tracking-tight text-white">
                        {username}
                      </h3>
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                        Lv. {character.level} · Contender Class
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    aria-label="Close profile modal"
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-white/5 border border-white/15 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55">
                      <Trophy className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                      Win Rate
                    </div>
                    <p className="mt-1 text-xl font-black italic text-white tabular-nums">
                      {winRate}%
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/15 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55">
                      <Swords className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
                      Total Matches
                    </div>
                    <p className="mt-1 text-xl font-black italic text-white tabular-nums">
                      42
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/15 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55">
                      <Award className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                      Record
                    </div>
                    <p className="mt-1 text-base font-black italic text-white tabular-nums">
                      23W - 19L
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/15 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55">
                      <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                      Best Streak
                    </div>
                    <p className="mt-1 text-base font-black italic text-white tabular-nums">
                      5 Wins
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL 2: DOKKAEBI LEDGER (COIN GAINS & TAXES PAID) */}
        <AnimatePresence>
          {showLedgerModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[115] bg-black/80 backdrop-blur-md flex items-center justify-center px-4"
              onClick={() => setShowLedgerModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[356px] rounded-3xl bg-zinc-950/95 border border-white/25 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.95)]"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-amber-400" aria-hidden="true" />
                    <h3 className="text-sm font-black uppercase tracking-[0.18em] text-white">
                      DOKKAEBI LEDGER
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLedgerModal(false)}
                    aria-label="Close Dokkaebi Ledger"
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mb-3 rounded-2xl bg-white/5 border border-white/15 px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    Current Balance
                  </span>
                  <span className="text-base font-black italic text-amber-300 tabular-nums">
                    {coins.toLocaleString()} Coins
                  </span>
                </div>

                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5">
                  {DOKKAEBI_LEDGER.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {entry.label}
                        </p>
                        <p className="text-[10px] text-white/45">{entry.time}</p>
                      </div>
                      <span
                        className={`text-xs font-black italic tabular-nums shrink-0 ${
                          entry.isTax ? 'text-red-400' : 'text-emerald-300'
                        }`}
                      >
                        {entry.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL 3: FULL-SCREEN CHARACTER CARD ZOOM WITH LORE & STATS */}
        <AnimatePresence>
          {showCardZoom && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[115] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center px-5 py-6 overflow-y-auto"
              onClick={() => setShowCardZoom(false)}
            >
              <motion.div
                initial={{ scale: 0.84, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.88, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[356px] flex flex-col items-center"
              >
                <div className="w-full flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">
                    CONTENDER ARCHIVE
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCardZoom(false)}
                    aria-label="Close card zoom view"
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/25 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Enlarged Interactive 3D Tilt Character Card */}
                <div className="w-[240px]">
                  <CharacterCard character={character} stats={character.stats} />
                </div>

                {/* Full Lore & All 6 Stats Panel */}
                <div className="mt-4 w-full rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-4 text-left">
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-crest text-lg font-extrabold uppercase tracking-wider text-white">
                      {character.name}
                    </h3>
                    <span className="text-[11px] font-black italic text-red-400">
                      PRIMARY: {character.primaryType}
                    </span>
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed mb-3">
                    Forged inside the sunken abyssal rift, Kaelen channels crimson aura into relentless vanguard strikes. Legends say his blade shatters enemy guards before a second breath is drawn.
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/15 text-xs tabular-nums">
                    {(
                      [
                        ['STR', character.stats.str],
                        ['AGI', character.stats.agi],
                        ['WIS', character.stats.wis],
                        ['VIT', character.stats.vit],
                        ['CHA', character.stats.cha],
                        ['LUK', character.stats.luk],
                      ] as const
                    ).map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-black/50 border border-white/10 px-2.5 py-1.5 flex items-center justify-between"
                      >
                        <span className="text-[10px] font-bold text-white/55">
                          {label}
                        </span>
                        <span className="font-black italic text-white">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOCKED TAB BRUTAL SYSTEM WINDOW */}
        <AnimatePresence>
          {showLockedWindow && (
            <OrvSystemWindow
              title="ACCESS RESTRICTED"
              lines={[
                { value: 'Feature Locked: Requires Level 50' },
                { label: 'Current Level', value: `Lv. ${character.level}` },
                { label: 'Module', value: 'Constellation Spectate' },
              ]}
              buttonLabel="CLOSE"
              onAccept={() => {
                setShowLockedWindow(false);
                setActiveTab('home');
              }}
              onClose={() => {
                setShowLockedWindow(false);
                setActiveTab('home');
              }}
            />
          )}
        </AnimatePresence>

        {/* MODAL 4: INVITE ALLY TO NEBULA */}
        <AnimatePresence>
          {showInviteModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[115] bg-black/80 backdrop-blur-md flex items-center justify-center px-4"
              onClick={() => setShowInviteModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[348px] rounded-3xl bg-zinc-950/95 border border-white/25 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.95)]"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">
                      INVITE ALLY TO NEBULA
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    aria-label="Close invite ally modal"
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-xs text-white/65 leading-relaxed mb-3">
                  Enter a Contender&apos;s Player ID or Nebula handle to dispatch a Star Stream pact invitation.
                </p>

                <form onSubmit={handleInviteSubmit} className="space-y-3">
                  <input
                    type="text"
                    value={invitePlayerId}
                    onChange={(e) => setInvitePlayerId(e.target.value)}
                    placeholder="Player ID (e.g. Kim_Dokja#4951)"
                    autoFocus
                    className="w-full rounded-xl bg-black/70 border border-white/25 px-3.5 py-2.5 text-xs font-mono text-white placeholder:text-white/35 focus:outline-none focus:border-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowInviteModal(false)}
                      className="flex-1 py-2.5 rounded-xl bg-white/10 border border-white/20 text-[11px] font-bold uppercase tracking-[0.16em] text-white/80 hover:bg-white/15 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!invitePlayerId.trim()}
                      className="flex-1 py-2.5 rounded-xl bg-white text-black text-[11px] font-black uppercase tracking-[0.18em] hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Send Invite
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL 5: FLIP-OPEN FULL-SCREEN DECK BOX OVERLAY */}
        <AnimatePresence>
          {showDeckOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ perspective: '1200px' }}
              className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-5"
            >
              <motion.div
                initial={{ rotateX: -78, scale: 0.72, opacity: 0, y: 48 }}
                animate={{ rotateX: 0, scale: 1, opacity: 1, y: 0 }}
                exit={{ rotateX: -68, scale: 0.78, opacity: 0, y: 36 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                style={{
                  transformOrigin: 'bottom center',
                  transformStyle: 'preserve-3d',
                }}
                className="w-full max-w-[404px] h-[90vh] max-h-[780px] rounded-[28px] bg-gradient-to-b from-zinc-900/95 via-black to-zinc-950 border-2 border-white/30 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_40px_rgba(255,255,255,0.12)] flex flex-col overflow-hidden"
              >
                {/* Card Box Lid Lip & Header */}
                <div className="px-4 pt-4 pb-3 border-b border-white/15 bg-white/[0.04] flex items-center justify-between gap-2 shrink-0">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                      <h2 className="text-xs font-black uppercase tracking-[0.22em] text-white">
                        SKILL CARD VAULT
                      </h2>
                    </div>
                    <p className="mt-0.5 text-[11px] text-white/60 tabular-nums">
                      Equipped in Deck: <span className="text-white font-bold">{activeDeckIds.length}</span> · Total Owned: <span className="text-white font-bold">{inventoryCards.length}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowDeckOverlay(false);
                      setSelectedDeckCard(null);
                      setDeckActionNotice(null);
                      setActiveTab('home');
                    }}
                    aria-label="Close Deck overlay"
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/25 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Card Inventory Grid */}
                <div className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-4 justify-items-center">
                    {inventoryCards.map((skill, idx) => {
                      const inDeck = activeDeckIds.includes(skill.id);
                      return (
                        <motion.div
                          key={skill.id}
                          initial={{ opacity: 0, y: 18, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            delay: Math.min(0.25, idx * 0.03),
                            duration: 0.24,
                          }}
                          className="relative flex flex-col items-center"
                        >
                          <SkillCard
                            skill={skill}
                            interactiveMode="showcase"
                            onCardClick={() => {
                              setDeckActionNotice(null);
                              setSelectedDeckCard(skill);
                            }}
                          />
                          <div className="mt-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                            {inDeck ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <Check className="w-3 h-3" aria-hidden="true" />
                                In Deck
                              </span>
                            ) : (
                              <span className="text-white/45">Reserve</span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div className="px-4 py-2.5 border-t border-white/15 bg-black/80 text-center shrink-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                    Tap any Skill Card to inspect lore &amp; combat math
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL 6: SKILL CARD DETAIL INSPECTOR */}
        <AnimatePresence>
          {selectedDeckCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[135] bg-black/85 backdrop-blur-md flex items-center justify-center px-4 py-5"
              onClick={() => {
                setSelectedDeckCard(null);
                setDeckActionNotice(null);
              }}
            >
              <motion.div
                initial={{ scale: 0.88, opacity: 0, y: 14 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 14 }}
                transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[356px] rounded-3xl bg-zinc-950/95 border border-white/30 p-5 text-white shadow-[0_28px_70px_rgba(0,0,0,0.95)] flex flex-col items-center"
              >
                <div className="w-full flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">
                    {selectedDeckCard.rarity ?? 'Standard'} · {selectedDeckCard.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDeckCard(null);
                      setDeckActionNotice(null);
                    }}
                    aria-label="Close skill detail modal"
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/25 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Enlarged Full Card Art */}
                <div className="scale-110 my-2">
                  <SkillCard skill={selectedDeckCard} interactiveMode="showcase" />
                </div>

                <div className="w-full mt-4 space-y-2.5 text-left">
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-wide text-white">
                      {selectedDeckCard.name}
                    </h3>
                    <p className="mt-1 text-xs text-white/75 leading-relaxed">
                      {selectedDeckCard.lore ??
                        'A tactical Star Stream stigma etched onto obsidian parchment for close-quarters scenario duels.'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-cyan-300 mb-1">
                      {selectedDeckCard.type === 'guard' ? (
                        <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Sword className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      EXACT DAMAGE / MATH
                    </div>
                    <p className="font-mono text-[11px] text-white/90 leading-relaxed">
                      {selectedDeckCard.mathBreakdown ??
                        `${selectedDeckCard.effect} applied directly during Clash resolution.`}
                    </p>
                  </div>

                  {deckActionNotice && (
                    <p className="text-[11px] font-bold text-center text-emerald-300">
                      {deckActionNotice}
                    </p>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSetInDeck(selectedDeckCard)}
                    className={`w-full py-3 rounded-full text-xs font-black uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      activeDeckIds.includes(selectedDeckCard.id)
                        ? 'bg-emerald-400 text-black hover:bg-emerald-300'
                        : 'bg-white text-black hover:bg-zinc-200'
                    }`}
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    {activeDeckIds.includes(selectedDeckCard.id)
                      ? 'Set in Deck (Equipped)'
                      : 'Set in Deck'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
