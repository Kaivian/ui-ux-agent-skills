import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import type { SkillEntry } from '../../types';
import { Icon, type IconName } from '../Icons';

interface DockProps {
  skills: SkillEntry[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  reducedMotion: boolean;
}

function DockButton({
  skill,
  index,
  active,
  mouseX,
  reducedMotion,
  onSelect,
}: {
  skill: SkillEntry;
  index: number;
  active: boolean;
  mouseX: MotionValue<number>;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || val === Infinity) return 220;
    return val - rect.left - rect.width / 2;
  });

  const targetScale = useTransform(distance, [-110, 0, 110], [1, 1.18, 1]);
  const scale = useSpring(targetScale, { stiffness: 320, damping: 24 });

  return (
    <motion.button
      ref={ref}
      type="button"
      className="dock-btn"
      aria-label={`Select ${skill.displayName} in 3D`}
      aria-pressed={active}
      title={`${String(index + 1).padStart(2, '0')} · ${skill.displayName}`}
      style={reducedMotion ? undefined : { scale }}
      onClick={onSelect}
    >
      <Icon name={(skill.category as IconName) || 'cube'} />
    </motion.button>
  );
}

export function Dock({ skills, activeIndex, onSelectIndex, reducedMotion }: DockProps) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div
      className="atelier-dock"
      role="group"
      aria-label="3D discipline selector dock"
      onPointerMove={(event) => {
        if (!reducedMotion && event.pointerType === 'mouse') {
          mouseX.set(event.clientX);
        }
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
    >
      {skills.map((skill, idx) => (
        <DockButton
          key={skill.id}
          skill={skill}
          index={idx}
          active={idx === activeIndex}
          mouseX={mouseX}
          reducedMotion={reducedMotion}
          onSelect={() => onSelectIndex(idx)}
        />
      ))}
    </div>
  );
}
