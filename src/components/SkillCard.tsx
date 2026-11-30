import React, { useRef } from 'react';
import {
  motion,
  PanInfo,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { Shield, Star, Sword } from 'lucide-react';
import { SkillCardData, SkillType } from '../types';

const SKILL_FRAME_URL =
  '/assets/aistudio/A_blank_modern_trading_card_template_sleek_UI_design_flat_vi_b800be24.jpg';

interface SkillTheme {
  artBoxBg: string;
  artBoxBorder: string;
  costBadgeBg: string;
  glowColor: string;
  Icon: typeof Sword;
}

const SKILL_THEMES: Record<SkillType, SkillTheme> = {
  attack: {
    artBoxBg: 'bg-gradient-to-br from-[#dc2626]/90 to-[#7f1d1d]/95',
    artBoxBorder: 'border-red-300/40',
    costBadgeBg:
      'bg-gradient-to-b from-[#ff4d6a] to-[#b91c1c] border-red-200 text-white shadow-[0_0_12px_rgba(239,68,68,0.9)]',
    glowColor: 'rgba(239, 68, 68, 0.55)',
    Icon: Sword,
  },
  guard: {
    artBoxBg: 'bg-gradient-to-br from-[#06b6d4]/90 to-[#0e7490]/95',
    artBoxBorder: 'border-cyan-200/45',
    costBadgeBg:
      'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] border-cyan-100 text-white shadow-[0_0_12px_rgba(6,182,212,0.9)]',
    glowColor: 'rgba(6, 182, 212, 0.55)',
    Icon: Shield,
  },
  utility: {
    artBoxBg: 'bg-gradient-to-br from-[#9333ea]/90 to-[#581c87]/95',
    artBoxBorder: 'border-purple-200/45',
    costBadgeBg:
      'bg-gradient-to-b from-[#c084fc] to-[#7e22ce] border-purple-100 text-white shadow-[0_0_12px_rgba(168,85,247,0.9)]',
    glowColor: 'rgba(168, 85, 247, 0.55)',
    Icon: Star,
  },
};

interface SkillCardProps {
  skill: SkillCardData;
  isPopped?: boolean;
  interactiveMode?: 'arena' | 'showcase';
  disabled?: boolean;
  onCardClick?: () => void;
  onPop?: () => void;
  onUnpop?: () => void;
  onDragStartCard?: () => void;
  onDragMoveCard?: (point: { x: number; y: number }) => void;
  onDragEndCard?: (point: { x: number; y: number }) => void;
  fanAngle?: number;
  fanOffsetY?: number;
  zIndex?: number;
}

export const SkillCard: React.FC<SkillCardProps> = ({
  skill,
  isPopped = false,
  interactiveMode = 'arena',
  disabled = false,
  onCardClick,
  onPop,
  onUnpop,
  onDragStartCard,
  onDragMoveCard,
  onDragEndCard,
  fanAngle = 0,
  fanOffsetY = 0,
  zIndex = 10,
}) => {
  const tiltRef = useRef<HTMLDivElement>(null);
  const theme = SKILL_THEMES[skill.type];
  const Icon = theme.Icon;
  const hasCost = typeof skill.cost === 'number';
  const isShowcase = interactiveMode === 'showcase';
  const canDrag = !isShowcase && !disabled;

  // Framer Motion 3D Holographic Tilt Values
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 24, mass: 0.45 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [18, -18]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);

  const glareX = useTransform(smoothX, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [0, 100]);
  const glareGradient = useMotionTemplate`radial-gradient(circle 110px at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.95) 0%, rgba(165, 243, 252, 0.55) 30%, rgba(244, 114, 182, 0.35) 55%, transparent 80%)`;

  const updateTilt = (clientX: number, clientY: number) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const resetTilt = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const viewportX = info.point.x - window.scrollX;
    const viewportY = info.point.y - window.scrollY;
    updateTilt(viewportX, viewportY);
    onDragMoveCard?.({ x: viewportX, y: viewportY });
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    resetTilt();
    onDragEndCard?.({
      x: info.point.x - window.scrollX,
      y: info.point.y - window.scrollY,
    });
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-pressed={isPopped}
      aria-label={`${skill.name}${hasCost ? `, Cost ${skill.cost}` : ''}: ${skill.effect}`}
      drag={canDrag}
      dragSnapToOrigin={canDrag}
      dragElastic={0.18}
      onDragStart={() => {
        if (!canDrag) return;
        onPop?.();
        onDragStartCard?.();
      }}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      onClick={() => {
        if (isShowcase) {
          onCardClick?.();
        } else {
          onPop?.();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isShowcase) {
            onCardClick?.();
          } else {
            onPop?.();
          }
        }
      }}
      onMouseEnter={isShowcase ? undefined : onPop}
      onMouseMove={(e) => updateTilt(e.clientX, e.clientY)}
      onMouseLeave={() => {
        resetTilt();
        if (!isShowcase) onUnpop?.();
      }}
      onTouchStart={(e) => {
        if (!isShowcase) onPop?.();
        if (e.touches[0]) {
          updateTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updateTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={resetTilt}
      onTouchCancel={resetTilt}
      initial={false}
      animate={
        isShowcase
          ? { rotate: 0, y: 0, scale: 1 }
          : {
              rotate: isPopped ? 0 : fanAngle,
              y: isPopped ? -40 : fanOffsetY,
              scale: isPopped ? 1.1 : 1,
            }
      }
      whileHover={
        isShowcase
          ? { scale: 1.04, y: -4 }
          : {
              rotate: 0,
              y: -40,
              scale: 1.1,
            }
      }
      whileDrag={
        canDrag
          ? {
              rotate: 0,
              scale: 1.1,
            }
          : undefined
      }
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      style={{
        zIndex: isPopped ? 80 : zIndex,
        transformOrigin: isShowcase ? 'center center' : 'bottom center',
        perspective: '800px',
      }}
      className={`relative w-[120px] h-[168px] shrink-0 select-none focus-visible:outline-none ${
        isShowcase
          ? 'cursor-pointer'
          : canDrag
            ? 'cursor-grab active:cursor-grabbing touch-none'
            : 'cursor-default opacity-85'
      }`}
    >
      {/* 3D Holographic Tilt Frame Container */}
      <motion.div
        ref={tiltRef}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          filter: isPopped
            ? `drop-shadow(0 22px 32px rgba(0,0,0,0.95)) drop-shadow(0 0 18px ${theme.glowColor})`
            : 'drop-shadow(0 16px 24px rgba(0,0,0,0.92))',
        }}
        className="relative w-full h-full rounded-lg overflow-visible will-change-transform"
      >
        {/* Physical TCG Frame Image Layer */}
        <div
          className="relative w-full h-full rounded-lg overflow-hidden"
          style={{
            backgroundImage: `url(${SKILL_FRAME_URL})`,
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* 3. Header: Skill Name Locked Inside Top White Border */}
          <div className="absolute top-[3.6%] left-0 w-full px-3 text-center z-20 pointer-events-none">
            <span className="block font-crest text-[9.5px] font-black uppercase tracking-[0.06em] text-black leading-none truncate">
              {skill.name}
            </span>
          </div>

          {/* 2. Art Box: Top Clear Glass Area */}
          <div
            className={`absolute top-[11.5%] left-[10%] w-[80%] h-[51%] rounded-md border ${theme.artBoxBorder} ${theme.artBoxBg} shadow-[inset_0_4px_16px_rgba(0,0,0,0.75)] flex items-center justify-center z-10 pointer-events-none`}
          >
            <Icon
              className="w-11 h-11 text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </div>

          {/* 4. Description: Bottom Dark Textured Panel */}
          <div className="absolute bottom-[6.5%] left-[10%] w-[80%] h-[20%] flex items-center justify-center px-1 z-20 pointer-events-none">
            <p className="text-center text-white font-bold text-[10px] leading-[1.2] line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {skill.effect}
            </p>
          </div>

          {/* Holographic Radial Glare Foil Overlay */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              backgroundImage: glareGradient,
              mixBlendMode: 'overlay',
              opacity: 0.6,
            }}
          />
        </div>

        {/* 3b. Mana Cost Badge Overlapping Top-Right Corner */}
        {hasCost && (
          <div
            className={`absolute -top-1.5 -right-1.5 z-40 w-6 h-6 rounded-full border-2 flex items-center justify-center font-crest text-xs font-extrabold tabular-nums leading-none ${theme.costBadgeBg}`}
          >
            {skill.cost}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
