import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { Character, PlayerStats, PrimaryType } from '../types';

interface VibrantCardTheme {
  upperBg: string;
  panelBg: string;
  rimGradient: string;
  accentBar: string;
  ambientGlow: string;
}

const CARD_THEMES: Record<PrimaryType, VibrantCardTheme> = {
  STR: {
    upperBg: '#4c0a12',
    panelBg: '#0b080b',
    rimGradient: 'linear-gradient(180deg, #ff3b52 0%, #dc2626 48%, #7f1d1d 100%)',
    accentBar: 'bg-red-500',
    ambientGlow: 'rgba(239, 68, 68, 0.58)',
  },
  AGI: {
    upperBg: '#092447',
    panelBg: '#080b12',
    rimGradient: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 48%, #0c4a6e 100%)',
    accentBar: 'bg-sky-400',
    ambientGlow: 'rgba(56, 189, 248, 0.55)',
  },
  WIS: {
    upperBg: '#2e1054',
    panelBg: '#09070f',
    rimGradient: 'linear-gradient(180deg, #c084fc 0%, #7e22ce 48%, #3b0764 100%)',
    accentBar: 'bg-purple-400',
    ambientGlow: 'rgba(168, 85, 247, 0.55)',
  },
  VIT: {
    upperBg: '#083326',
    panelBg: '#070d0b',
    rimGradient: 'linear-gradient(180deg, #34d399 0%, #059669 48%, #064e3b 100%)',
    accentBar: 'bg-emerald-400',
    ambientGlow: 'rgba(16, 185, 129, 0.55)',
  },
  CHA: {
    upperBg: '#3e2307',
    panelBg: '#0d0a07',
    rimGradient: 'linear-gradient(180deg, #fbbf24 0%, #d97706 48%, #78350f 100%)',
    accentBar: 'bg-amber-400',
    ambientGlow: 'rgba(245, 158, 11, 0.55)',
  },
  LUK: {
    upperBg: '#460c2a',
    panelBg: '#0d070b',
    rimGradient: 'linear-gradient(180deg, #f472b6 0%, #db2777 48%, #831843 100%)',
    accentBar: 'bg-pink-400',
    ambientGlow: 'rgba(236, 72, 153, 0.55)',
  },
};

interface CharacterCardProps {
  character: Character;
  stats?: PlayerStats;
  isDefeated?: boolean;
  className?: string;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  stats,
  isDefeated = false,
  className = '',
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const theme = CARD_THEMES[character.primaryType];
  const activeStats = stats ?? character.stats;

  // Framer Motion 3D Tilt Tracking (normalized -0.5 to 0.5)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 24, mass: 0.45 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Tilt toward the cursor cleanly around X and Y axes
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [22, -22]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);

  // Diagonal white glare sweeping with pointer tilt
  const glarePos = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) => 50 + x * 90 + y * 65
  );
  const glareOpacity = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) => {
      const dist = Math.hypot(x, y);
      return Math.min(0.95, 0.12 + dist * 1.6);
    }
  );
  const diagonalGlare = useMotionTemplate`linear-gradient(125deg, transparent calc(${glarePos}% - 24%), rgba(255, 255, 255, 0.95) ${glarePos}%, rgba(255, 255, 255, 0.3) calc(${glarePos}% + 9%), transparent calc(${glarePos}% + 26%))`;

  const updatePointerTilt = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(
      -0.5,
      Math.min(0.5, (clientX - rect.left) / rect.width - 0.5)
    );
    const ny = Math.max(
      -0.5,
      Math.min(0.5, (clientY - rect.top) / rect.height - 0.5)
    );
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const resetPointerTilt = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const leftStats = [
    { label: 'STR', value: activeStats.str },
    { label: 'AGI', value: activeStats.agi },
    { label: 'WIS', value: activeStats.wis },
  ];

  const rightStats = [
    { label: 'VIT', value: activeStats.vit },
    { label: 'CHA', value: activeStats.cha },
    { label: 'LUK', value: activeStats.luk },
  ];

  const showImage = Boolean(character.imageUrl) && !imageFailed;

  const renderCardBody = (withGlare = false) => (
    <div
      className="crest-clip w-full h-full p-[3px]"
      style={{ background: theme.rimGradient }}
    >
      <div
        className="crest-clip card-container-query relative w-full h-full flex flex-col overflow-hidden"
        style={{ backgroundColor: theme.upperBg }}
      >
        {/* Upper 60% Crest Area with Full-Color Portrait Image */}
        <div className="relative h-[60%] px-[7%] pt-[8%] overflow-hidden">
          {showImage ? (
            <div className="absolute inset-0 z-10 pointer-events-none">
              <img
                src={character.imageUrl}
                alt={character.name}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover object-top"
              />
              {/* Bottom Gradient Overlay Fading into Stat Panel */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[46%]"
                style={{
                  background: `linear-gradient(to bottom, transparent 0%, ${theme.panelBg} 100%)`,
                }}
              />
            </div>
          ) : (
            <div
              className="absolute inset-x-0 bottom-0 top-[10%] z-10 flex items-end justify-end pr-[4%] pl-[24%] pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-full h-full bg-zinc-900/80 border-t border-x border-white/20 flex items-end justify-center overflow-hidden rounded-t-xl">
                <svg
                  viewBox="0 0 160 185"
                  className="w-[85%] h-[85%] text-zinc-700 translate-y-1"
                  fill="currentColor"
                >
                  <circle cx="80" cy="48" r="26" />
                  <path d="M26 185c2-42 20-74 54-74s52 32 54 74H26z" />
                </svg>
              </div>
            </div>
          )}

          {/* Top-Left Level & Vibrant Primary Type Slash */}
          <div className="relative z-20 inline-flex flex-col items-center">
            <span className="font-crest italic text-[21cqw] font-extrabold leading-[0.8] tracking-tight tabular-nums text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] pr-[2cqw]">
              {character.level}
            </span>
            <div className="mt-[2cqw] w-[13cqw] h-[2px] bg-white/95" />
            <span className="mt-[1.6cqw] font-crest italic text-[8cqw] font-bold tracking-[0.14em] leading-none text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {character.primaryType}
            </span>
            <div className={`mt-[1.6cqw] w-[8cqw] h-[3px] ${theme.accentBar}`} />
          </div>
        </div>

        {/* Bottom 40% Dark Stats Panel with Stark White Divider Line */}
        <div
          className="relative z-20 h-[40%] border-t-[2px] border-white/90 px-[7.5%] pt-[4%] pb-[8.5%] flex flex-col justify-between"
          style={{ backgroundColor: theme.panelBg }}
        >
          <div className="grid grid-cols-2 gap-x-[7%] relative">
            <div
              className="absolute left-1/2 top-0.5 bottom-0.5 w-px bg-white/25 -translate-x-1/2"
              aria-hidden="true"
            />

            <div className="flex flex-col gap-[1.2cqw] pr-[2%]">
              {leftStats.map((stat) => {
                const isPrimary = stat.label === character.primaryType;
                return (
                  <div
                    key={stat.label}
                    className="flex items-baseline justify-between"
                  >
                    <span
                      className={`font-crest text-[5.6cqw] font-bold tracking-[0.1em] ${
                        isPrimary ? 'text-white' : 'text-zinc-400'
                      }`}
                    >
                      {stat.label}
                    </span>
                    <span className="font-crest italic text-[8cqw] leading-none font-extrabold tabular-nums text-white">
                      {stat.value}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-[1.2cqw] pl-[2%]">
              {rightStats.map((stat) => {
                const isPrimary = stat.label === character.primaryType;
                return (
                  <div
                    key={stat.label}
                    className="flex items-baseline justify-between"
                  >
                    <span
                      className={`font-crest text-[5.6cqw] font-bold tracking-[0.1em] ${
                        isPrimary ? 'text-white' : 'text-zinc-400'
                      }`}
                    >
                      {stat.label}
                    </span>
                    <span className="font-crest italic text-[8cqw] leading-none font-extrabold tabular-nums text-white">
                      {stat.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-[2cqw] border-t border-white/20 text-center">
            <h2 className="font-crest text-[8cqw] font-extrabold tracking-[0.09em] uppercase text-white leading-none truncate">
              {character.name}
            </h2>
          </div>
        </div>

        {/* Diagonal White Glare Moving with Tilt */}
        {withGlare && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40"
            style={{
              backgroundImage: diagonalGlare,
              mixBlendMode: 'overlay',
              opacity: glareOpacity,
            }}
          />
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={cardRef}
      onMouseMove={(e) => {
        if (!isDefeated) updatePointerTilt(e.clientX, e.clientY);
      }}
      onMouseLeave={resetPointerTilt}
      onPointerMove={(e) => {
        if (!isDefeated) updatePointerTilt(e.clientX, e.clientY);
      }}
      onPointerDown={(e) => {
        if (!isDefeated) updatePointerTilt(e.clientX, e.clientY);
      }}
      onPointerLeave={resetPointerTilt}
      onTouchMove={(e) => {
        if (!isDefeated && e.touches[0]) {
          updatePointerTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={resetPointerTilt}
      onTouchCancel={resetPointerTilt}
      className={`relative aspect-[10/14.8] select-none touch-manipulation ${
        className || 'w-full'
      }`}
      style={{
        perspective: '800px',
      }}
    >
      {isDefeated ? (
        <>
          <div className="w-full h-full animate-card-shatter">
            {renderCardBody(false)}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-shard-tl"
          >
            {renderCardBody(false)}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-shard-tr"
          >
            {renderCardBody(false)}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-shard-bl"
          >
            {renderCardBody(false)}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-shard-br"
          >
            {renderCardBody(false)}
          </div>
        </>
      ) : (
        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            filter: `drop-shadow(0 22px 34px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 22px ${theme.ambientGlow})`,
          }}
          whileHover={{ scale: 1.04 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="w-full h-full will-change-transform"
        >
          {renderCardBody(true)}
        </motion.div>
      )}
    </div>
  );
};
