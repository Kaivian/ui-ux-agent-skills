import { useEffect, useRef, type ReactNode } from 'react';

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
}

interface ClickSparkProps {
  reducedMotion: boolean;
  children: ReactNode;
  className?: string;
}

export function ClickSpark({ reducedMotion, children, className = '' }: ClickSparkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    let rafId = 0;
    const duration = 380;
    const sparkCount = 8;

    const draw = (now: number) => {
      const rect = wrap.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      const strokeColor =
        getComputedStyle(wrap).getPropertyValue('--accent-text').trim() || 'rgb(218, 108, 48)';

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= duration) return false;
        const progress = elapsed / duration;
        const ease = 1 - (1 - progress) ** 3;
        const dist = ease * 22;
        const len = 7 * (1 - progress);
        const x1 = spark.x + dist * Math.cos(spark.angle);
        const y1 = spark.y + dist * Math.sin(spark.angle);
        const x2 = spark.x + (dist + len) * Math.cos(spark.angle);
        const y2 = spark.y + (dist + len) * Math.sin(spark.angle);

        ctx.strokeStyle = strokeColor;
        ctx.globalAlpha = 1 - progress;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;

      if (sparksRef.current.length > 0) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const now = performance.now();
      for (let i = 0; i < sparkCount; i += 1) {
        sparksRef.current.push({
          x,
          y,
          angle: (i / sparkCount) * Math.PI * 2,
          startTime: now,
        });
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    wrap.addEventListener('pointerdown', onPointerDown);
    return () => {
      wrap.removeEventListener('pointerdown', onPointerDown);
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div ref={wrapRef} className={`click-spark-wrap ${className}`.trim()}>
      {!reducedMotion && <canvas ref={canvasRef} className="click-spark-canvas" aria-hidden="true" />}
      {children}
    </div>
  );
}
