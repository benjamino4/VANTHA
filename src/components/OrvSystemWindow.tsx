import React from 'react';
import { motion } from 'motion/react';
import { Minus, Square, X } from 'lucide-react';

interface OrvSystemWindowLine {
  label?: string;
  value: string;
}

interface OrvSystemWindowProps {
  title?: string;
  lines?: OrvSystemWindowLine[];
  buttonLabel?: string;
  onAccept: () => void;
  onClose?: () => void;
}

const DEFAULT_LINES: OrvSystemWindowLine[] = [
  { label: 'Category', value: 'Main' },
  { label: 'Clear Condition', value: 'Defeat the opponent' },
  { label: 'Failure', value: 'Death' },
];

export const OrvSystemWindow: React.FC<OrvSystemWindowProps> = ({
  title = 'MAIN SCENARIO #1',
  lines = DEFAULT_LINES,
  buttonLabel = 'ACCEPT',
  onAccept,
  onClose,
}) => {
  const handleDismiss = onClose ?? onAccept;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orv-scenario-title"
    >
      {/* Violent ORV Glitch Materialization Wrapper: 0.4s Aggressive Jitter + invert(1) Tear Flash */}
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.86,
          x: -15,
          filter: 'invert(1) contrast(2)',
        }}
        animate={{
          opacity: 1,
          scale: [0.86, 1.04, 0.98, 1.02, 1, 1, 1],
          x: [-15, 15, -10, 10, -5, 5, 0],
          y: [-3, 3, -2, 2, -1, 1, 0],
          filter: [
            'invert(1) contrast(2)',
            'invert(0) brightness(1.4)',
            'invert(0) brightness(1)',
            'invert(0) brightness(1)',
            'invert(0) brightness(1)',
            'invert(0) brightness(1)',
            'invert(0) brightness(1)',
          ],
        }}
        exit={{
          opacity: 0,
          x: [0, -12, 12, 0],
          filter: 'invert(1)',
          transition: { duration: 0.16, ease: 'linear' },
        }}
        transition={{
          duration: 0.4,
          times: [0, 0.16, 0.34, 0.52, 0.7, 0.86, 1],
          ease: 'linear',
        }}
        className="relative w-full max-w-[352px]"
      >
        {/* Persistent Hard White Hologram Glow Wrapper */}
        <div
          style={{
            filter: 'drop-shadow(0 0 22px rgba(255, 255, 255, 0.4))',
          }}
        >
          {/* 2px Sharp White Border Following Exact Cut-Corner Clip Path */}
          <div className="orv-window-clip p-[2px] bg-white">
            {/* Dark Obsidian Glass Background */}
            <div className="relative orv-window-clip bg-black/80 backdrop-blur-xl px-5 pt-4 pb-5 text-white overflow-hidden">
              {/* 1-Frame Screen Tear Flash */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.1, ease: 'linear' }}
                className="pointer-events-none absolute inset-0 bg-white z-30"
              />

              {/* Top Full-Width Hairline */}
              <div className="w-full h-px bg-white mb-2.5" />

              {/* Top Bar with [-] [□] [X] Sharp White Square Buttons */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/85">
                  [SYSTEM WINDOW]
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Minimize system window"
                    className="w-6 h-6 bg-white text-black border border-white flex items-center justify-center hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={2.8} aria-hidden="true" />
                  </button>
                  <div
                    aria-hidden="true"
                    className="w-6 h-6 bg-white text-black border border-white flex items-center justify-center"
                  >
                    <Square className="w-3 h-3" strokeWidth={2.8} />
                  </div>
                  <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Close system window"
                    className="w-6 h-6 bg-white text-black border border-white flex items-center justify-center hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.8} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Bold White Tracked Title */}
              <h2
                id="orv-scenario-title"
                className="mt-4 font-mono text-base font-black uppercase tracking-[0.26em] text-white text-left"
              >
                {title}
              </h2>

              {/* Thick White Horizontal Divider Line */}
              <div className="my-3 h-[2px] w-full bg-white" />

              {/* Monospace Left-Aligned Body */}
              <div className="space-y-2 text-left font-mono text-xs text-white leading-relaxed">
                {lines.map((line, index) => (
                  <p key={index} className="text-white">
                    {line.label ? (
                      <>
                        <span className="font-bold text-white">{line.label}:</span>{' '}
                        <span className="text-zinc-200">{line.value}</span>
                      </>
                    ) : (
                      <span className="font-bold text-white">{line.value}</span>
                    )}
                  </p>
                ))}
              </div>

              {/* Solid White Rectangular ACCEPT Button */}
              <motion.button
                type="button"
                whileHover={{ backgroundColor: '#e4e4e7' }}
                whileTap={{ y: 2, scale: 0.98 }}
                onClick={onAccept}
                className="mt-6 w-full py-3 bg-white text-black font-mono text-xs font-black uppercase tracking-[0.26em] border border-white cursor-pointer"
              >
                {buttonLabel}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
