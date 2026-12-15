import { useEffect, useState } from 'react';

const GLYPH_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-_';

interface DecryptedTextProps {
  text: string;
  reducedMotion: boolean;
  className?: string;
}

export function DecryptedText({ text, reducedMotion, className = '' }: DecryptedTextProps) {
  const [rendered, setRendered] = useState(text);

  useEffect(() => {
    if (reducedMotion) {
      setRendered(text);
      return;
    }

    let frame = 0;
    const totalFrames = Math.max(8, Math.min(14, text.length));
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);

      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealedCount) return ch;
          const seed = (idx * 7 + frame * 13) % GLYPH_POOL.length;
          return GLYPH_POOL[seed];
        })
        .join('');

      setRendered(next);
      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setRendered(text);
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [text, reducedMotion]);

  return <span className={className}>{rendered}</span>;
}
