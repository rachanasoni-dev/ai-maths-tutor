import type { CSSProperties } from "react";
import type { Visual } from "../tutor/types";
import { MathText } from "./MathText";

/* ----------------------------------------------------------------- */
/*  Pie slices                                                         */
/* ----------------------------------------------------------------- */
function slicePath(r: number, a0: number, a1: number) {
  const x0 = 50 + r * Math.cos(a0);
  const y0 = 50 + r * Math.sin(a0);
  const x1 = 50 + r * Math.cos(a1);
  const y1 = 50 + r * Math.sin(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M50 50 L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

function Pie({ n, d, delay }: { n: number; d: number; delay: number }) {
  const start = -Math.PI / 2;
  const step = (Math.PI * 2) / d;
  return (
    <div className="flex flex-col items-center gap-2 anim-pop" style={{ animationDelay: `${delay}ms` }}>
      <svg viewBox="0 0 100 100" className="size-[88px] drop-shadow-[0_8px_14px_var(--glow)]">
        <circle cx="50" cy="50" r="47" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="1.5" />
        {d === 1 ? (
          n >= 1 && <circle cx="50" cy="50" r="46" fill="var(--primary)" opacity="0.85" />
        ) : (
          Array.from({ length: d }).map((_, i) => {
            const filled = i < n;
            return (
              <path
                key={i}
                d={slicePath(46, start + i * step, start + (i + 1) * step - 0.0001)}
                fill={filled ? "var(--primary)" : "transparent"}
                opacity={filled ? 0.5 + 0.5 * ((i % 2) * 0.5 + 0.5) : 1}
                stroke="var(--surface)"
                strokeWidth="1.8"
                className={filled ? "anim-fade-in" : ""}
                style={{ animationDelay: `${delay + 250 + i * 90}ms` }}
              />
            );
          })
        )}
      </svg>
      <span className="text-xl text-ink">
        <MathText text={`[${n}|${d}]`} />
      </span>
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Pythagoras                                                         */
/* ----------------------------------------------------------------- */
function Triangle({ a, b, c }: { a: number; b: number; c: number }) {
  const xmin = -b;
  const xmax = a + b;
  const ymin = -(a + b);
  const ymax = a;
  const pad = Math.max(a, b) * 0.15;
  const w = xmax - xmin + pad * 2;
  const h = ymax - ymin + pad * 2;
  const fs = Math.max(w, h) * 0.065;
  const common: CSSProperties = { transformBox: "fill-box", transformOrigin: "center" };
  const label = (x: number, y: number, name: string, val: number) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="var(--ink)"
      style={{ fontFamily: "var(--font-math)", fontSize: fs, fontStyle: "italic" }}
    >
      {name}² = {val}
    </text>
  );
  return (
    <svg viewBox={`${xmin - pad} ${ymin - pad} ${w} ${h}`} className="mx-auto h-48 w-full max-w-[320px]">
      <rect x={0} y={0} width={a} height={a} fill="var(--azure)" opacity="0.28" stroke="var(--azure)" strokeWidth={fs * 0.06} className="anim-pop" style={{ ...common, animationDelay: "200ms" }} />
      <rect x={-b} y={-b} width={b} height={b} fill="var(--lav)" opacity="0.4" stroke="var(--lav)" strokeWidth={fs * 0.06} className="anim-pop" style={{ ...common, animationDelay: "450ms" }} />
      <polygon
        points={`${a},0 0,${-b} ${b},${-(a + b)} ${a + b},${-a}`}
        fill="var(--primary)"
        opacity="0.3"
        stroke="var(--primary)"
        strokeWidth={fs * 0.06}
        className="anim-pop"
        style={{ ...common, animationDelay: "700ms" }}
      />
      <path
        d={`M0 0 L${a} 0 L0 ${-b} Z`}
        pathLength={1}
        fill="var(--surface)"
        stroke="var(--primary)"
        strokeWidth={fs * 0.14}
        strokeLinejoin="round"
        className="anim-draw"
      />
      <path d={`M${a * 0.12} 0 V${-a * 0.12} H0`} fill="none" stroke="var(--primary)" strokeWidth={fs * 0.08} />
      {label(a / 2, a / 2, "a", a * a)}
      {label(-b / 2, -b / 2, "b", b * b)}
      {label((a + b) / 2, -(a + b) / 2, "c", c * c)}
    </svg>
  );
}

/* ----------------------------------------------------------------- */
/*  Number line                                                        */
/* ----------------------------------------------------------------- */
function NumberLine({ from, to, marks, hop }: { from: number; to: number; marks: number[]; hop?: { from: number; to: number } }) {
  const x = (v: number) => 24 + ((v - from) / (to - from)) * 352;
  const ticks = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <svg viewBox="0 0 400 110" className="mx-auto w-full max-w-[380px]">
      <line x1={x(from) - 10} x2={x(to) + 10} y1={72} y2={72} stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" pathLength={1} className="anim-draw" />
      {ticks.map((t, i) => (
        <g key={t} className="anim-fade-in" style={{ animationDelay: `${300 + i * 40}ms` }}>
          <line x1={x(t)} x2={x(t)} y1={66} y2={78} stroke="var(--muted)" strokeWidth={t === 0 ? 3 : 1.5} />
          <text x={x(t)} y={98} textAnchor="middle" fontSize="12" fill={t === 0 ? "var(--primary)" : "var(--muted)"} fontWeight={t === 0 ? 700 : 500} style={{ fontFamily: "var(--font-math)" }}>
            {t < 0 ? `−${Math.abs(t)}` : t}
          </text>
        </g>
      ))}
      {hop && (
        <g>
          <path
            d={`M${x(hop.from)} 62 Q${(x(hop.from) + x(hop.to)) / 2} -6 ${x(hop.to)} 62`}
            fill="none"
            stroke="var(--azure)"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            className="anim-draw"
            style={{ animationDelay: "900ms", animationDuration: "1.2s" }}
          />
          <path
            d={`M${x(hop.to) - 6} 52 L${x(hop.to)} 63 L${x(hop.to) + 6} 52`}
            fill="none"
            stroke="var(--azure)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="anim-fade-in"
            style={{ animationDelay: "2000ms" }}
          />
        </g>
      )}
      {marks.map((m, i) => (
        <circle key={m} cx={x(m)} cy={72} r="8" fill="var(--primary)" stroke="var(--surface)" strokeWidth="3" className="anim-pop" style={{ animationDelay: `${600 + i * 900}ms`, transformBox: "fill-box", transformOrigin: "center" }} />
      ))}
    </svg>
  );
}

/* ----------------------------------------------------------------- */
/*  Grid / array                                                       */
/* ----------------------------------------------------------------- */
function Grid({ rows, cols, rowLabel, colLabel }: { rows: number; cols: number; rowLabel?: string; colLabel?: string }) {
  const cell = Math.min(34, Math.floor(260 / Math.max(rows, cols)));
  return (
    <div className="flex flex-col items-center gap-2">
      {colLabel && <span className="math text-sm text-muted">{colLabel} units</span>}
      <div className="flex items-center gap-2">
        {rowLabel && <span className="math text-sm text-muted [writing-mode:vertical-rl] rotate-180">{rowLabel} units</span>}
        <div className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)` }}>
          {Array.from({ length: rows * cols }).map((_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            return (
              <span
                key={i}
                className="anim-pop rounded-[8px] bg-brand shadow-[0_4px_10px_-4px_var(--glow)]"
                style={{ width: cell, height: cell, animationDelay: `${(r + c) * 55}ms`, opacity: 0.95 - ((r + c) % 3) * 0.12 }}
              />
            );
          })}
        </div>
      </div>
      <span className="math text-sm font-semibold text-primary">{rows * cols} squares in total</span>
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Percent grid                                                       */
/* ----------------------------------------------------------------- */
function PercentGrid({ value }: { value: number }) {
  const filled = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="grid grid-cols-10 gap-[4px]">
        {Array.from({ length: 100 }).map((_, i) => {
          const on = i < filled;
          return (
            <span
              key={i}
              className={`size-[17px] rounded-[5px] ${on ? "anim-pop bg-brand" : "bg-line/70"}`}
              style={on ? { animationDelay: `${i * 18}ms` } : undefined}
            />
          );
        })}
      </div>
      <span className="font-display text-sm font-semibold text-primary">
        {filled} out of 100 squares = {value}%
      </span>
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Balance scale                                                      */
/* ----------------------------------------------------------------- */
function Balance({ left, right }: { left: string; right: string }) {
  const sway = { animation: "sway 5s ease-in-out infinite" } as CSSProperties;
  const swayRev = { animation: "sway-rev 5s ease-in-out infinite", transformOrigin: "top center" } as CSSProperties;
  const Pan = ({ side, label }: { side: "left" | "right"; label: string }) => (
    <div className="absolute top-1 flex w-[38%] flex-col items-center" style={{ [side]: "2%", ...swayRev }}>
      <div className="flex w-full justify-center gap-[46%]">
        <span className="h-9 w-px origin-top rotate-[18deg] bg-primary/60" />
        <span className="h-9 w-px origin-top -rotate-[18deg] bg-primary/60" />
      </div>
      <div className="w-full rounded-b-[28px] rounded-t-md border border-primary/40 bg-surface px-2 py-2 text-center text-lg text-ink shadow-[0_10px_24px_-12px_var(--glow)]">
        <MathText text={label} />
      </div>
    </div>
  );
  return (
    <div className="relative mx-auto h-48 w-full max-w-[330px]">
      <div className="absolute bottom-0 left-1/2 h-[7.5rem] w-2.5 -translate-x-1/2 rounded-t bg-gradient-to-b from-primary to-lav" />
      <div className="absolute bottom-0 left-1/2 h-2.5 w-28 -translate-x-1/2 rounded-full bg-lav" />
      <div className="absolute left-0 right-0 top-6 h-2 rounded-full bg-brand" style={sway}>
        <Pan side="left" label={left} />
        <Pan side="right" label={right} />
      </div>
      <div className="absolute left-1/2 top-[1.3rem] size-[18px] -translate-x-1/2 rounded-full border-4 border-surface bg-primary shadow" />
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Primes                                                             */
/* ----------------------------------------------------------------- */
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

function Primes({ upTo }: { upTo: number }) {
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {Array.from({ length: upTo }, (_, i) => i + 1).map((n) => {
        const p = isPrime(n);
        return (
          <span
            key={n}
            className={`math grid size-9 place-items-center rounded-xl text-[15px] font-semibold ${
              p ? "anim-pop bg-brand text-white shadow-[0_6px_14px_-6px_var(--glow)]" : "bg-surface-2 text-muted"
            }`}
            style={p ? { animationDelay: `${n * 70}ms` } : undefined}
          >
            {n}
          </span>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Public                                                             */
/* ----------------------------------------------------------------- */
export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case "pie":
      return (
        <div className="flex flex-wrap items-end justify-center gap-5">
          {visual.fractions.map((f, i) => (
            <Pie key={i} n={f.n} d={f.d} delay={i * 350} />
          ))}
        </div>
      );
    case "triangle":
      return <Triangle a={visual.a} b={visual.b} c={visual.c} />;
    case "numberline":
      return <NumberLine from={visual.from} to={visual.to} marks={visual.marks} hop={visual.hop} />;
    case "grid":
      return <Grid rows={visual.rows} cols={visual.cols} rowLabel={visual.rowLabel} colLabel={visual.colLabel} />;
    case "percent":
      return <PercentGrid value={visual.value} />;
    case "balance":
      return <Balance left={visual.left} right={visual.right} />;
    case "primes":
      return <Primes upTo={visual.upTo} />;
  }
}
