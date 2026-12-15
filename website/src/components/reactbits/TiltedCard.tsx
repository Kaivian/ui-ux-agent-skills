import type { PointerEvent, ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

interface TiltedCardProps {
  className?: string;
  reducedMotion: boolean;
  children: ReactNode;
}

export function TiltedCard({ className = '', reducedMotion, children }: TiltedCardProps) {
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 26 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 26 });

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    rawRotateX.set((0.5 - py) * 7.5);
    rawRotateY.set((px - 0.5) * 7.5);
  };

  const handleLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.article
      className={className}
      style={
        reducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
            }
      }
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.article>
  );
}
