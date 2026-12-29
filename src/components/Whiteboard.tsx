import { useEffect, useRef } from "react";
import type { Lesson } from "../tutor/types";
import { cn } from "../utils/cn";
import { MathText } from "./MathText";
import { VisualView } from "./Visuals";

export interface BoardState {
  lesson: Lesson;
  revealed: number;
  final: boolean;
}

function Doodles() {
  return (
    <div className="relative mx-auto mb-6 h-36 w-36">
      <div className="orb anim-float absolute inset-5 grid place-items-center">
        <span className="font-display text-4xl font-bold text-white drop-shadow">π</span>
      </div>
      {["+", "×", "√", "÷"].map((s, i) => (
        <span
          key={s}
          className="math absolute grid size-9 place-items-center rounded-xl border border-line bg-surface text-lg font-semibold text-primary shadow-lg anim-pop"
          style={{
            animationDelay: `${300 + i * 150}ms`,
            top: ["0%", "6%", "68%", "74%"][i],
            left: ["4%", "74%", "78%", "0%"][i],
          }}
        >
          {s}
        </span>
      ))}
    </div>
  );
}

export function Whiteboard({ board, className }: { board: BoardState | null; className?: string }) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [board?.revealed, board?.final, board?.lesson.id]);

  const lesson = board?.lesson;
  const writing = !!board && !board.final;

  return (
    <aside className={cn("glass flex min-h-0 flex-col overflow-hidden rounded-3xl shadow-[var(--shadow)]", className)}>
      {/* window chrome */}
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-lav" />
            <span className="size-2.5 rounded-full bg-azure" />
            <span className="size-2.5 rounded-full bg-primary" />
          </div>
          <h2 className="font-display text-sm font-semibold tracking-tight text-ink">Live Whiteboard</h2>
        </div>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            writing ? "bg-primary-soft text-primary" : "bg-surface-2 text-muted",
          )}
        >
          <span className={cn("size-1.5 rounded-full", writing ? "animate-pulse bg-primary" : "bg-muted/60")} />
          {writing ? "Writing…" : board ? "Complete" : "Ready"}
        </span>
      </div>

      <div ref={scroller} className="board-paper min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {!lesson ? (
          <div className="flex h-full flex-col items-center justify-center text-center anim-fade-in">
            <Doodles />
            <h3 className="font-display text-xl font-bold tracking-tight text-ink">The board is ready</h3>
            <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-muted">
              Ask me anything and I'll write the working out here, one line at a time, just like in a real class.
            </p>
          </div>
        ) : (
          <div key={lesson.id} className="anim-fade-in">
            <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
              {lesson.tag}
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-ink">{lesson.title}</h3>

            {lesson.visual && (
              <div className="mt-5 rounded-2xl border border-line bg-surface/70 p-4">
                <VisualView visual={lesson.visual} />
              </div>
            )}

            <div className="mt-6 space-y-4">
              {lesson.steps.slice(0, board.revealed).map((step, i) => {
                if (!step.math) return null;
                const current = i === board.revealed - 1 && !board.final;
                return (
                  <div
                    key={i}
                    className={cn(
                      "anim-slide-left rounded-2xl border p-4 transition-colors duration-500",
                      current
                        ? "border-primary/50 bg-surface shadow-[0_14px_34px_-18px_var(--glow)]"
                        : "border-line bg-surface/60",
                    )}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span className="grid size-5 place-items-center rounded-md bg-brand font-display text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{step.title}</span>
                    </div>
                    <div className="space-y-1.5">
                      {step.math.map((line, j) => (
                        <div
                          key={j}
                          className="anim-write text-[22px] leading-[1.7] text-[color:var(--chalk)]"
                          style={{ animationDelay: `${j * 450}ms` }}
                        >
                          <MathText text={line} />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {board.final && lesson.answer && (
                <div className="anim-pop rounded-2xl bg-brand p-[2px] shadow-[0_18px_40px_-16px_var(--glow)]">
                  <div className="rounded-[14px] bg-surface px-4 py-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Final answer</p>
                    <p className="mt-1 text-[26px] font-semibold leading-snug text-ink">
                      <MathText text={lesson.answer} />
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
