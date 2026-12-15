import { motion } from 'motion/react';

interface BlurTextProps {
  text: string;
  reducedMotion: boolean;
  delayStep?: number;
  baseDelay?: number;
  className?: string;
}

export function BlurText({
  text,
  reducedMotion,
  delayStep = 0.055,
  baseDelay = 0,
  className = '',
}: BlurTextProps) {
  const words = text.split(' ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`blur-text ${className}`.trim()}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="blur-text__word"
          initial={{ opacity: 0.08, y: 12, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.48,
            delay: baseDelay + idx * delayStep,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
}
