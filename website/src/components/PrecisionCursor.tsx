import { useEffect, useRef } from 'react';

export function PrecisionCursor({ reducedMotion }: { reducedMotion: boolean }) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el || reducedMotion) return;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    if (!finePointer.matches) return;

    const onMove = (event: PointerEvent) => {
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.dataset.visible = 'true';
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest('a, button, summary, input, [data-cursor="orbit"]');
      el.dataset.mode = interactive ? 'interactive' : 'default';
    };

    const onLeave = () => {
      el.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;
  return <div ref={cursorRef} className="precision-cursor" aria-hidden="true" />;
}
