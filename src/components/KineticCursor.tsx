import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function KineticCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 280, damping: 26, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 280, damping: 26, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const syncPointerMode = () => {
      const fine = mq.matches;
      setEnabled(fine);
      document.body.classList.toggle('has-kinetic-cursor', fine);
    };
    syncPointerMode();
    mq.addEventListener('change', syncPointerMode);

    return () => {
      mq.removeEventListener('change', syncPointerMode);
      document.body.classList.remove('has-kinetic-cursor');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = cursorEl?.getAttribute('data-cursor') || null;
      setLabel(nextLabel);
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const isExpanded = Boolean(label);
  const ringSize = isExpanded ? 46 : pressed ? 22 : 34;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      {/* Lagging kinetic ring — stays hollow so button copy underneath remains readable */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          backgroundColor: isExpanded ? 'rgba(212, 255, 0, 0.08)' : 'rgba(212, 255, 0, 0)',
          borderColor: isExpanded ? '#D4FF00' : 'rgba(242, 241, 236, 0.55)',
          scale: pressed ? 0.88 : 1,
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 rounded-full border-[1.5px]"
      >
        {label && (
          <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 bg-[#D4FF00] text-[#0A0A0D] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap">
            {label}
          </span>
        )}
      </motion.div>

      {/* Instant center dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.65 : isExpanded ? 1.15 : 1,
        }}
        transition={{ duration: 0.12 }}
        className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#D4FF00]"
      />
    </div>
  );
}
