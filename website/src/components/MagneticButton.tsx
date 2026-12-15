import { useState, type PointerEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';

interface MagneticAnchorProps {
  href: string;
  className: string;
  children: ReactNode;
  reducedMotion: boolean;
}

export function MagneticLink({ href, className, children, reducedMotion }: MagneticAnchorProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * 0.14;
    const y = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x, y });
  };

  return (
    <motion.a
      href={href}
      className={className}
      animate={reducedMotion ? undefined : { x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onPointerMove={handleMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      {children}
    </motion.a>
  );
}
