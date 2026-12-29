import { useEffect, useMemo, useState } from "react";

const COLORS = ["#7a52ff", "#3da0ff", "#c4aeff", "#ffffff", "#5d6cff", "#a78bff"];

/** One-shot celebratory burst. Remount with a new `burst` key to replay. */
export function Confetti({ burst }: { burst: number }) {
  const [alive, setAlive] = useState(burst > 0);
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.5;
        const dist = 160 + Math.random() * 280;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 120,
          rot: `${Math.random() * 900 - 450}deg`,
          color: COLORS[i % COLORS.length],
          w: 6 + Math.random() * 7,
          h: 8 + Math.random() * 9,
          round: i % 3 === 0,
          delay: Math.random() * 120,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burst],
  );

  useEffect(() => {
    if (burst === 0) return;
    setAlive(true);
    const t = setTimeout(() => setAlive(false), 1900);
    return () => clearTimeout(t);
  }, [burst]);

  if (!alive) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute left-1/2 top-[58%]">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="absolute block"
            style={
              {
                width: p.w,
                height: p.h,
                background: p.color,
                borderRadius: p.round ? "9999px" : 2,
                ["--dx" as string]: `${p.dx}px`,
                ["--dy" as string]: `${p.dy}px`,
                ["--rot" as string]: p.rot,
                animation: `confetti 1.5s cubic-bezier(0.1, 0.7, 0.3, 1) ${p.delay}ms forwards`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
