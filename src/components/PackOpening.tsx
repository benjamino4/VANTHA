import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Coins, PackageOpen, RotateCcw, Scissors, Sparkles } from 'lucide-react';
import { SkillCard } from './SkillCard';
import { SkillCardData } from '../types';

type PackPhase = 'idle' | 'shaking' | 'tearing' | 'revealed';

interface PackOpeningProps {
  onRipPack: () => SkillCardData[];
  onInspectCard?: (card: SkillCardData) => void;
}

export const PackOpening: React.FC<PackOpeningProps> = ({
  onRipPack,
  onInspectCard,
}) => {
  const [phase, setPhase] = useState<PackPhase>('idle');
  const [pulledCards, setPulledCards] = useState<SkillCardData[]>([]);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleRipPack = () => {
    if (phase === 'shaking' || phase === 'tearing') return;

    clearTimers();
    const cards = onRipPack();
    setPulledCards(cards);
    setPhase('shaking');

    const tearTimer = window.setTimeout(() => {
      setPhase('tearing');
    }, 620);

    const revealTimer = window.setTimeout(() => {
      setPhase('revealed');
    }, 980);

    timersRef.current.push(tearTimer, revealTimer);
  };

  const handleReset = () => {
    clearTimers();
    setPhase('idle');
    setPulledCards([]);
  };

  return (
    <>
      {/* Market Inline Dokkaebi Bags Card */}
      <section
        aria-label="Dokkaebi Bags"
        className="rounded-3xl bg-gradient-to-br from-purple-950/60 via-zinc-950/90 to-cyan-950/50 border border-white/25 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.85)] relative overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300 block">
              DOKKAEBI BAGS
            </span>
            <h2 className="mt-0.5 text-base font-black tracking-tight text-white">
              Star Stream Skill Pack
            </h2>
            <p className="mt-1 text-[11px] text-white/70 leading-snug">
              Tap the sealed pack or press Rip Pack to unseal 3 random Skill Cards.
            </p>
          </div>

          {/* Interactive Physical Sealed Pack */}
          <motion.div
            role="button"
            tabIndex={0}
            aria-label="Rip open Dokkaebi Bag Skill Pack"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            onClick={handleRipPack}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleRipPack();
              }
            }}
            className="shrink-0 w-[72px] h-[98px] rounded-xl bg-gradient-to-b from-zinc-900 via-purple-950 to-black border-2 border-amber-300/75 shadow-[0_0_24px_rgba(168,85,247,0.5)] flex flex-col items-center justify-between p-1.5 cursor-pointer select-none relative overflow-hidden focus-visible:outline-none"
          >
            {/* Top Tear Strip */}
            <div className="w-full border-b border-dashed border-amber-300/50 pb-0.5 flex items-center justify-center gap-0.5">
              <Scissors className="w-2.5 h-2.5 text-amber-300/80" aria-hidden="true" />
              <span className="text-[7px] font-black uppercase tracking-widest text-amber-200/80">
                RIP
              </span>
            </div>

            <PackageOpen className="w-7 h-7 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.75)]" aria-hidden="true" />

            <span className="text-[8px] font-black uppercase tracking-[0.14em] text-white/90 text-center leading-tight">
              3 CARDS
            </span>
          </motion.div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3 pt-3 border-t border-white/15">
          <div className="flex items-center gap-1.5 text-xs font-black italic text-emerald-300 tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            Free · 0 Coins
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRipPack}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-black uppercase tracking-[0.16em] inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(255,255,255,0.35)] hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Rip Pack
          </motion.button>
        </div>
      </section>

      {/* Full-Screen Physics Pack Opening Ceremony */}
      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[125] bg-black/92 backdrop-blur-2xl flex flex-col items-center justify-center px-4 py-6 overflow-hidden"
          >
            {/* SHAKING & TEARING PHASES */}
            {(phase === 'shaking' || phase === 'tearing') && (
              <div className="relative flex flex-col items-center justify-center">
                {/* Ambient Energy Aura */}
                <motion.div
                  animate={
                    phase === 'tearing'
                      ? { scale: [1.3, 2.4], opacity: [0.9, 0] }
                      : { scale: [0.95, 1.35, 1.15, 1.45], opacity: [0.35, 0.85, 0.55, 0.9] }
                  }
                  transition={{ duration: phase === 'tearing' ? 0.36 : 0.6, ease: 'easeOut' }}
                  className="pointer-events-none absolute w-64 h-64 rounded-full bg-gradient-to-tr from-purple-500/45 via-cyan-400/35 to-amber-300/40 blur-3xl"
                />

                {/* Tearing Light Slash */}
                {phase === 'tearing' && (
                  <motion.div
                    initial={{ scaleX: 0, opacity: 1 }}
                    animate={{ scaleX: 1.9, opacity: 0 }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="pointer-events-none absolute -top-2 w-60 h-2 rounded-full bg-white shadow-[0_0_32px_rgba(255,255,255,1)] z-30"
                  />
                )}

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  animate={
                    phase === 'shaking'
                      ? {
                          x: [-8, 9, -12, 12, -8, 8, -5, 5, 0],
                          y: [2, -3, 3, -3, 1, -1, 0],
                          rotate: [-4, 5, -6, 6, -4, 4, 0],
                          scale: [1, 1.07, 1.03, 1.1, 1.05, 1.12],
                        }
                      : {
                          y: 26,
                          scale: 0.92,
                          opacity: 0.35,
                        }
                  }
                  transition={{
                    duration: phase === 'shaking' ? 0.6 : 0.34,
                    ease: 'easeInOut',
                  }}
                  className="relative w-44 h-64 flex flex-col items-center"
                >
                  {/* Top Foil Seal Strip that rips off during 'tearing' */}
                  <motion.div
                    animate={
                      phase === 'tearing'
                        ? { y: -96, x: 52, rotate: 28, opacity: 0 }
                        : { y: 0, x: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 380,
                      damping: 18,
                    }}
                    className="w-full h-11 rounded-t-2xl bg-gradient-to-r from-amber-400 via-amber-200 to-amber-400 border-2 border-white/80 border-b-2 border-b-dashed border-b-black/60 flex items-center justify-center gap-1.5 shadow-[0_0_24px_rgba(251,191,36,0.75)] z-20"
                  >
                    <Scissors className="w-4 h-4 text-black" aria-hidden="true" />
                    <span className="text-[11px] font-black uppercase tracking-[0.22em] text-black">
                      DOKKAEBI SEAL
                    </span>
                  </motion.div>

                  {/* Lower Pack Body */}
                  <div className="w-full flex-1 rounded-b-3xl bg-gradient-to-b from-purple-900 via-zinc-950 to-black border-2 border-t-0 border-amber-300 shadow-[0_0_55px_rgba(168,85,247,0.85)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
                    <PackageOpen
                      className="w-16 h-16 text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.9)]"
                      aria-hidden="true"
                    />
                    <span className="mt-3 text-xs font-black uppercase tracking-[0.22em] text-white text-center">
                      DOKKAEBI BAG
                    </span>
                    <span className="mt-1 text-[10px] font-mono text-cyan-300 uppercase tracking-widest">
                      {phase === 'tearing' ? 'Tearing Open!' : 'Charging...'}
                    </span>
                  </div>
                </motion.div>
              </div>
            )}

            {/* REVEALED PHASE: 3 Skill Cards Eject with High Stiffness, Low Damping Spring */}
            {phase === 'revealed' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full max-w-[404px] flex flex-col items-center"
              >
                <motion.div
                  initial={{ opacity: 0, y: -14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="text-center mb-5"
                >
                  <span className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-300 block">
                    STAR STREAM ACQUISITION
                  </span>
                  <h2 className="mt-1 text-xl font-black uppercase tracking-wider text-white">
                    3 SKILL CARDS PULLED
                  </h2>
                </motion.div>

                <div
                  style={{ perspective: '1000px' }}
                  className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap"
                >
                  {pulledCards.map((card, index) => (
                    <motion.div
                      key={card.id}
                      initial={{
                        scale: 0.18,
                        opacity: 0,
                        y: 160,
                        x: (1 - index) * 44,
                        rotateY: 180,
                        rotateZ: (index - 1) * -18,
                      }}
                      animate={{
                        scale: 0.94,
                        opacity: 1,
                        y: 0,
                        x: 0,
                        rotateY: 0,
                        rotateZ: 0,
                      }}
                      transition={{
                        delay: index * 0.16,
                        type: 'spring',
                        stiffness: 420,
                        damping: 16,
                        mass: 0.78,
                      }}
                      className="flex flex-col items-center"
                    >
                      <SkillCard
                        skill={card}
                        interactiveMode="showcase"
                        onCardClick={() => onInspectCard?.(card)}
                      />
                      <span className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                        {card.rarity ?? 'Rare'}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <p className="mt-4 text-[11px] text-white/65 text-center">
                  Added to your Deck inventory. Tap any card to inspect.
                </p>

                <div className="mt-5 w-full max-w-[320px] flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRipPack}
                    className="flex-1 py-3 rounded-full bg-white/10 border border-white/25 text-xs font-black uppercase tracking-[0.14em] text-white inline-flex items-center justify-center gap-1.5 hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Rip Another
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                    className="flex-1 py-3 rounded-full bg-white text-black text-xs font-black uppercase tracking-[0.16em] hover:bg-zinc-200 cursor-pointer"
                  >
                    Collect Cards
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
