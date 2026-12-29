import { TOPICS } from "../tutor/topics";
import { cn } from "../utils/cn";
import { FlameIcon, TargetIcon } from "./icons";

export interface Stats {
  xp: number;
  streak: number;
  solved: number;
}

const XP_PER_LEVEL = 50;

function Ring({ value }: { value: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 72 72" className="size-[72px] -rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="url(#ring)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7a52ff" />
          <stop offset="100%" stopColor="#3da0ff" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Sidebar({ stats, onAsk, className }: { stats: Stats; onAsk: (t: string) => void; className?: string }) {
  const level = Math.floor(stats.xp / XP_PER_LEVEL) + 1;
  const into = (stats.xp % XP_PER_LEVEL) / XP_PER_LEVEL;

  return (
    <aside className={cn("flex min-h-0 flex-col gap-4", className)}>
      {/* progress */}
      <div className="glass anim-slide-left relative overflow-hidden rounded-3xl p-5 shadow-[var(--shadow)]">
        <div className="absolute -right-8 -top-10 size-32 rounded-full bg-brand opacity-20 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="relative grid place-items-center">
            <Ring value={into} />
            <span className="absolute font-display text-xl font-extrabold text-ink">{level}</span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Your level</p>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-ink">
              {level < 3 ? "Number Explorer" : level < 6 ? "Equation Hero" : "Maths Wizard"}
            </p>
            <p className="mt-0.5 text-[12px] font-medium text-primary">
              {stats.xp % XP_PER_LEVEL} / {XP_PER_LEVEL} XP
            </p>
          </div>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-surface-2 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <FlameIcon width={13} height={13} className="text-primary" /> Streak
            </p>
            <p className="font-display text-xl font-bold text-ink">{stats.streak}</p>
          </div>
          <div className="rounded-2xl bg-surface-2 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <TargetIcon width={13} height={13} className="text-azure" /> Solved
            </p>
            <p className="font-display text-xl font-bold text-ink">{stats.solved}</p>
          </div>
        </div>
      </div>

      {/* practice CTA */}
      <button
        onClick={() => onAsk("Quiz me")}
        className="btn-brand btn-shine anim-slide-left flex cursor-pointer items-center justify-between rounded-2xl px-5 py-4 text-left"
        style={{ animationDelay: "90ms" }}
      >
        <span>
          <span className="block font-display text-[16px] font-bold tracking-tight">Practice mode</span>
          <span className="block text-[12px] font-medium text-white/80">Earn XP with quick challenges</span>
        </span>
        <span className="grid size-10 place-items-center rounded-xl bg-white/20"><TargetIcon width={22} height={22} /></span>
      </button>

      {/* topics */}
      <div className="glass anim-slide-left flex min-h-0 flex-1 flex-col rounded-3xl p-4 shadow-[var(--shadow)]" style={{ animationDelay: "160ms" }}>
        <h2 className="px-2 pb-2 pt-1 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-muted">Learn a topic</h2>
        <div className="-mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto px-1">
          {TOPICS.map((t, i) => (
            <button
              key={t.key}
              onClick={() => onAsk(t.ask)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2 text-left transition-all duration-300 hover:translate-x-1 hover:bg-primary-soft"
              style={{ animation: `slide-left 0.5s cubic-bezier(0.22,1,0.36,1) ${250 + i * 50}ms both` }}
            >
              <span className="math grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-[17px] font-semibold text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-brand group-hover:text-white group-hover:shadow-[0_8px_18px_-8px_var(--glow)]"
                style={{ backgroundImage: undefined }}
              >
                {t.glyph}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[14px] font-semibold tracking-tight text-ink">{t.title}</span>
                <span className="block truncate text-[12px] text-muted">{t.blurb}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
