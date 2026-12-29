import { SparkleIcon, TargetIcon } from "./icons";

const STARTERS = [
  { glyph: "x", title: "Equations", example: "2x + 3 = 11", ask: "2x + 3 = 11" },
  { glyph: "½", title: "Add fractions", example: "1/2 + 1/3", ask: "1/2 + 1/3" },
  { glyph: "%", title: "Percentages", example: "35% of 240", ask: "35% of 240" },
  { glyph: "x²", title: "Quadratics", example: "x² − 5x + 6", ask: "x^2 - 5x + 6 = 0" },
  { glyph: "△", title: "Pythagoras", example: "Right triangles", ask: "Explain the Pythagorean theorem" },
  { glyph: "target", title: "Practice", example: "Earn XP", ask: "Quiz me" },
];

const LINE_1 = ["Learn", "maths,"];
const LINE_2 = ["live,", "step", "by", "step."];

export function Hero({ onAsk }: { onAsk: (t: string) => void }) {
  return (
    <div className="flex flex-col items-center pb-4 pt-6 text-center sm:pt-8">
      {/* mascot */}
      <div className="relative mb-4 grid size-[190px] place-items-center">
        <div className="absolute inset-0" style={{ animation: "orbit 26s linear infinite" }}>
          {[
            { s: "+", a: 0 },
            { s: "×", a: 90 },
            { s: "π", a: 180 },
            { s: "√", a: 270 },
          ].map(({ s, a }) => (
            <span
              key={s}
              className="absolute left-1/2 top-1/2"
              style={{ transform: `rotate(${a}deg) translateY(-92px)` }}
            >
              <span className="block" style={{ transform: `rotate(${-a}deg)` }}>
                <span
                  className="math -ml-4 -mt-4 grid size-8 place-items-center rounded-xl border border-line bg-surface text-[16px] font-semibold text-primary shadow-lg"
                  style={{ animation: "orbit-rev 26s linear infinite" }}
                >
                  {s}
                </span>
              </span>
            </span>
          ))}
        </div>
        <div className="anim-float orb size-[116px]">
          <span className="eye l" />
          <span className="eye r" />
          <span className="cheek" style={{ left: "17%" }} />
          <span className="cheek" style={{ right: "17%" }} />
          <span className="mouth" />
        </div>
      </div>

      <span className="anim-fade-up glass mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-primary">
        <SparkleIcon width={14} height={14} /> Hi, I'm Numi · your maths tutor
      </span>

      <h2 className="font-display text-[40px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[60px]">
        <span className="block">
          {LINE_1.map((w, i) => (
            <span key={w} className="anim-word mr-[0.28em]" style={{ animationDelay: `${150 + i * 110}ms` }}>
              {w}
            </span>
          ))}
        </span>
        <span className="block">
          {LINE_2.map((w, i) => (
            <span key={w + i} className="anim-word mr-[0.28em]" style={{ animationDelay: `${400 + i * 110}ms` }}>
              <span className="text-gradient">{w}</span>
            </span>
          ))}
        </span>
      </h2>

      <p className="anim-fade-up mt-5 max-w-[34rem] text-[16.5px] leading-[1.75] text-muted" style={{ animationDelay: "900ms" }}>
        Ask any question and I'll teach it <strong className="font-semibold text-ink">live</strong>, writing each step on the board and explaining it in
        plain, friendly words. No stress, no judgement.
      </p>

      <div className="mt-9 grid w-full max-w-[44rem] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STARTERS.map((s, i) => (
          <button
            key={s.title}
            onClick={() => onAsk(s.ask)}
            className="chip group flex cursor-pointer items-center gap-3.5 rounded-2xl p-3.5 text-left anim-fade-up"
            style={{ animationDelay: `${1000 + i * 90}ms` }}
          >
            <span className="math grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-[20px] font-semibold text-primary transition-all duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-brand group-hover:text-white">
              {s.glyph === "target" ? <TargetIcon width={22} height={22} /> : s.glyph}
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[14.5px] leading-snug font-semibold tracking-tight text-ink">{s.title}</span>
              <span className="math block text-[13.5px] leading-snug text-muted">{s.example}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
