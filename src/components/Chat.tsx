import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLive } from "../context";
import type { Lesson, Quiz, Step } from "../tutor/types";
import { cn } from "../utils/cn";
import { stopSpeech } from "../utils/speech";
import { BulbIcon, SkipIcon, TargetIcon } from "./icons";
import { MathText } from "./MathText";
import { Rich, Typed } from "./Typed";
import { VisualView } from "./Visuals";

export type Msg =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "tutor"; kind: "text"; text: string; tone?: "success" | "oops"; chips?: string[] }
  | { id: string; role: "tutor"; kind: "lesson"; lesson: Lesson }
  | { id: string; role: "tutor"; kind: "quiz"; quiz: Quiz; index: number };

export interface BoardUpdate {
  revealed: number;
  final: boolean;
}

/* ----------------------------------------------------------------- */
/*  Small pieces                                                       */
/* ----------------------------------------------------------------- */
export function Avatar({ busy = false }: { busy?: boolean }) {
  return (
    <div
      className={cn(
        "relative mt-1 grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_8px_20px_-6px_var(--glow)]",
        busy && "anim-pulse-ring",
      )}
    >
      <span className="font-display text-[15px] font-bold leading-none">π</span>
    </div>
  );
}

function Chips({ chips, onAsk }: { chips: string[]; onAsk: (t: string) => void }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {chips.map((c, i) => (
        <button
          key={c}
          onClick={() => onAsk(c)}
          className="chip anim-pop cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold text-ink"
          style={{ animationDelay: `${i * 90}ms` }}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <div className="anim-slide-right max-w-[85%] rounded-3xl rounded-br-lg bg-brand px-5 py-3 text-[15px] font-medium leading-relaxed text-white shadow-[0_14px_30px_-14px_var(--glow)]">
        {text}
      </div>
    </div>
  );
}

function Thinking() {
  return (
    <div className="flex items-center gap-3 anim-fade-up">
      <Avatar busy />
      <div className="glass flex items-center gap-3 rounded-full px-5 py-3">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-2 rounded-full bg-primary"
              style={{ animation: `bounce-dot 1.1s ease-in-out ${i * 0.16}s infinite` }}
            />
          ))}
        </span>
        <span className="text-[13px] font-medium text-muted" style={{ animation: "shimmer-text 1.6s ease-in-out infinite" }}>
          Numi is getting the chalk ready…
        </span>
      </div>
    </div>
  );
}

function TutorText({ msg, onAsk }: { msg: Extract<Msg, { kind: "text" }>; onAsk: (t: string) => void }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex gap-3 anim-fade-up">
      <Avatar busy={!done} />
      <div className="min-w-0 max-w-[44rem]">
        <div
          className={cn(
            "glass rounded-3xl rounded-tl-lg px-5 py-4 text-[15px] leading-[1.75] text-ink/90 shadow-[var(--shadow)]",
            msg.tone === "success" && "border-azure/60 bg-azure/10",
            msg.tone === "oops" && "border-lav/80",
          )}
        >
          <Typed text={msg.text} speak onDone={() => setDone(true)} />
        </div>
        {done && msg.chips && <Chips chips={msg.chips} onAsk={onAsk} />}
      </div>
    </div>
  );
}

function QuizCard({ quiz, index }: { quiz: Quiz; index: number }) {
  const [hint, setHint] = useState(false);
  return (
    <div className="flex gap-3 anim-fade-up">
      <Avatar />
      <div className="glass relative w-full max-w-[34rem] overflow-hidden rounded-3xl rounded-tl-lg p-6 shadow-[var(--shadow)]">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-brand opacity-20 blur-2xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
            <TargetIcon width={13} height={13} /> Practice #{index}
          </span>
          <p className="mt-3 text-[15px] text-muted">{quiz.prompt}</p>
          <div className="my-4 rounded-2xl border border-line bg-surface px-5 py-5 text-center text-[34px] font-semibold text-ink anim-pop">
            <MathText text={quiz.display} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-muted">Type your answer below 👇</p>
            <button onClick={() => setHint((h) => !h)} className="chip cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-primary">
              {hint ? "Hide hint" : "Need a hint?"}
            </button>
          </div>
          {hint && (
            <p className="anim-fade-up mt-3 rounded-2xl bg-primary-soft px-4 py-3 text-[14px] leading-relaxed text-ink/85">
              <span className="font-semibold text-primary">Hint · </span>
              {quiz.hint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Live lesson                                                        */
/* ----------------------------------------------------------------- */
function StepView({
  step,
  index,
  last,
  active,
  onMath,
  onDone,
}: {
  step: Step;
  index: number;
  last: boolean;
  active: boolean;
  onMath: () => void;
  onDone: () => void;
}) {
  const { speed } = useLive();
  const [phase, setPhase] = useState<0 | 1 | 2>(active ? 0 : 2);
  const mathRef = useRef(onMath);
  const doneRef = useRef(onDone);
  const speedRef = useRef(speed);
  mathRef.current = onMath;
  doneRef.current = onDone;
  speedRef.current = speed;

  useEffect(() => {
    if (!active) return;
    if (phase === 1) {
      mathRef.current();
      const t = window.setTimeout(() => setPhase(2), 1100 / speedRef.current);
      return () => window.clearTimeout(t);
    }
    if (phase === 2) doneRef.current();
  }, [phase, active]);

  const showText = !active || phase >= 0;
  const showMath = !active || phase >= 1;

  return (
    <div className="relative pl-[3.25rem] anim-fade-up">
      {!last && <span className="absolute bottom-[-1.6rem] left-[17px] top-10 w-px bg-gradient-to-b from-primary/40 to-primary/0" />}
      <span
        className={cn(
          "absolute left-0 top-0 grid size-9 place-items-center rounded-xl bg-brand font-display text-sm font-bold text-white shadow-[0_8px_18px_-8px_var(--glow)]",
          active && phase < 2 && "anim-pulse-ring",
        )}
      >
        {index + 1}
      </span>
      <h4 className="font-display text-[16px] font-semibold tracking-tight text-ink">{step.title}</h4>
      {showText && (
        <p className="mt-1.5 text-[15px] leading-[1.75] text-ink/80">
          {active ? (
            <Typed
              text={step.text}
              speak
              onDone={() => window.setTimeout(() => setPhase((p) => (p === 0 ? (step.math ? 1 : 2) : p)), 380 / speedRef.current)}
            />
          ) : (
            <Rich text={step.text} />
          )}
        </p>
      )}
      {step.math && showMath && (
        <div className="mt-3 space-y-1 rounded-2xl border border-line bg-surface-2/80 px-4 py-3 text-[21px] leading-[1.7] text-[color:var(--chalk)] xl:hidden">
          {step.math.map((line, j) => (
            <div key={j} className="anim-write" style={{ animationDelay: `${j * 400}ms` }}>
              <MathText text={line} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LessonMessage({
  lesson,
  onBoard,
  onAsk,
}: {
  lesson: Lesson;
  onBoard: (u: BoardUpdate) => void;
  onAsk: (t: string) => void;
}) {
  const { speed } = useLive();
  const total = lesson.steps.length;
  const [stage, setStage] = useState(0); // 0 intro · 1..total steps · total+1 wrap-up · total+2 finished
  const boardRef = useRef(onBoard);
  const speedRef = useRef(speed);
  boardRef.current = onBoard;
  speedRef.current = speed;
  const finished = stage >= total + 2;

  const advance = (from: number) => setStage((s) => (s === from ? from + 1 : s));

  useEffect(() => {
    boardRef.current({ revealed: 0, final: false });
  }, []);

  useEffect(() => {
    if (stage >= total + 1) boardRef.current({ revealed: total, final: true });
  }, [stage, total]);

  const skip = () => {
    stopSpeech();
    setStage(total + 2);
    boardRef.current({ revealed: total, final: true });
  };

  return (
    <div className="flex gap-3 anim-fade-up">
      <Avatar busy={!finished} />
      <div className="glass min-w-0 max-w-[46rem] flex-1 rounded-3xl rounded-tl-lg p-5 shadow-[var(--shadow)] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
              <span className={cn("size-1.5 rounded-full bg-primary", !finished && "animate-pulse")} />
              {finished ? "Lesson complete" : "Teaching live"} · {lesson.tag}
            </span>
            <h3 className="mt-3 font-display text-[22px] font-bold leading-tight tracking-tight text-ink sm:text-[26px]">
              {lesson.title}
            </h3>
          </div>
          {!finished && (
            <button
              onClick={skip}
              className="chip flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold text-muted hover:text-primary"
            >
              <SkipIcon width={14} height={14} /> Skip
            </button>
          )}
        </div>

        <p className="mt-4 text-[15.5px] leading-[1.8] text-ink/85">
          {stage === 0 ? (
            <Typed text={lesson.intro} speak onDone={() => window.setTimeout(() => advance(0), 450 / speedRef.current)} />
          ) : (
            <Rich text={lesson.intro} />
          )}
        </p>

        {lesson.visual && (
          <div className="mt-5 rounded-2xl border border-line bg-surface/70 p-4 xl:hidden anim-fade-in">
            <VisualView visual={lesson.visual} />
          </div>
        )}

        {stage > 0 && (
          <div className="mt-7 space-y-8">
            {lesson.steps.map((step, i) =>
              stage >= i + 1 ? (
                <StepView
                  key={i}
                  step={step}
                  index={i}
                  last={i === total - 1}
                  active={stage === i + 1}
                  onMath={() => boardRef.current({ revealed: i + 1, final: false })}
                  onDone={() => advance(i + 1)}
                />
              ) : null,
            )}
          </div>
        )}

        {stage >= total + 1 && (
          <div className="mt-8 space-y-4">
            {lesson.answer && (
              <div className="anim-pop rounded-2xl bg-brand p-[2px] shadow-[0_18px_40px_-18px_var(--glow)]">
                <div className="flex items-center justify-between gap-4 rounded-[14px] bg-surface px-5 py-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Answer</p>
                    <p className="mt-1 text-[26px] font-semibold leading-snug text-ink">
                      <MathText text={lesson.answer} />
                    </p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-xl text-white">✓</span>
                </div>
              </div>
            )}
            <div className="flex gap-3 rounded-2xl bg-primary-soft p-4">
              <BulbIcon className="mt-0.5 shrink-0 text-primary" width={20} height={20} />
              <p className="text-[14.5px] leading-[1.7] text-ink/85">
                <span className="font-display font-semibold text-primary">Pro tip · </span>
                {stage === total + 1 ? (
                  <Typed text={lesson.tip} speak onDone={() => advance(total + 1)} />
                ) : (
                  <Rich text={lesson.tip} />
                )}
              </p>
            </div>
            {finished && <Chips chips={["Quiz me", "Teach me something new"]} onAsk={onAsk} />}
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- */
/*  Chat container                                                     */
/* ----------------------------------------------------------------- */
export function Chat({
  messages,
  thinking,
  onAsk,
  onBoard,
  empty,
}: {
  messages: Msg[];
  thinking: boolean;
  onAsk: (t: string) => void;
  onBoard: (id: string, lesson: Lesson, u: BoardUpdate) => void;
  empty: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (stick.current && scroller.current) scroller.current.scrollTo({ top: scroller.current.scrollHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    stick.current = true;
    if (messages.length === 0 && !thinking) {
      scroller.current?.scrollTo({ top: 0 });
      return;
    }
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, thinking]);

  return (
    <div
      ref={scroller}
      onScroll={() => {
        const el = scroller.current;
        if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
      }}
      className="min-h-0 flex-1 overflow-y-auto scroll-smooth px-4 py-6 sm:px-8"
    >
      <div ref={content} className="mx-auto flex max-w-[52rem] flex-col gap-6">
        {messages.length === 0 && !thinking ? (
          empty
        ) : (
          <>
            {messages.map((m) => {
              if (m.role === "user") return <UserBubble key={m.id} text={m.text} />;
              if (m.kind === "text") return <TutorText key={m.id} msg={m} onAsk={onAsk} />;
              if (m.kind === "quiz") return <QuizCard key={m.id} quiz={m.quiz} index={m.index} />;
              return <LessonMessage key={m.id} lesson={m.lesson} onAsk={onAsk} onBoard={(u) => onBoard(m.id, m.lesson, u)} />;
            })}
            {thinking && <Thinking />}
          </>
        )}
      </div>
    </div>
  );
}
