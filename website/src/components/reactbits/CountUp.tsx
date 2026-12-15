import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionValue, useSpring } from 'motion/react';

interface CountUpProps {
  to: number;
  reducedMotion: boolean;
  suffix?: string;
  className?: string;
}

export function CountUp({ to, reducedMotion, suffix = '', className = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const motionValue = useMotionValue(reducedMotion ? to : 0);
  const spring = useSpring(motionValue, { stiffness: 120, damping: 20, mass: 0.8 });
  const [display, setDisplay] = useState(to);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(to);
      return;
    }
    if (inView) {
      motionValue.set(0);
      const id = window.requestAnimationFrame(() => {
        motionValue.set(to);
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [inView, to, reducedMotion, motionValue]);

  useEffect(() => {
    if (reducedMotion) return;
    const unsubscribe = spring.on('change', (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring, reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
