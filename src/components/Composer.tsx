import { useEffect, useRef, useState, type FormEvent } from "react";
import { TOPICS } from "../tutor/topics";
import { SendIcon, SparkleIcon } from "./icons";

const PLACEHOLDERS = [
  "Try: 2x + 3 = 11",
  "Try: 1/2 + 1/3",
  "Try: 35% of 240",
  "Ask: What is algebra?",
  "Try: (6 + 2) × 3 − 4",
  "Try: x² − 5x + 6 = 0",
  "Say: Quiz me",
];

const QUICK = [{ label: "Quiz me", ask: "Quiz me" }, ...TOPICS.map((t) => ({ label: t.title, ask: t.ask }))];

export function Composer({ onSend }: { onSend: (t: string) => void }) {
  const [value, setValue] = useState("");
  const [ph, setPh] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setPh((p) => (p + 1) % PLACEHOLDERS.length), 3200);
    return () => window.clearInterval(id);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSend(value);
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <div className="border-t border-line bg-surface/40 px-3 pb-4 pt-3 sm:px-8">
      <div className="mx-auto max-w-[52rem]">
        <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:hidden">
          {QUICK.map((q) => (
            <button
              key={q.label}
              onClick={() => onSend(q.ask)}
              className="chip shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold text-ink"
            >
              {q.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={submit}
          className="group flex items-center gap-2 rounded-[22px] border border-line bg-surface p-2 pl-4 shadow-[0_18px_40px_-22px_var(--glow)] transition-all duration-300 focus-within:border-primary/60 focus-within:shadow-[0_0_0_5px_color-mix(in_oklab,var(--primary)_16%,transparent),0_18px_40px_-22px_var(--glow)]"
        >
          <SparkleIcon className="shrink-0 text-primary transition-transform duration-500 group-focus-within:rotate-[20deg] group-focus-within:scale-110" />
          <div className="relative min-w-0 flex-1">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label="Ask Numi a maths question"
              placeholder=" "
              className="peer w-full bg-transparent py-3 text-[16px] font-medium text-ink outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            {!value && (
              <span
                key={ph}
                className="anim-fade-in pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-[16px] text-muted peer-focus:opacity-70"
              >
                {PLACEHOLDERS[ph]}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Send"
            className="btn-brand grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl"
          >
            <SendIcon width={22} height={22} />
          </button>
        </form>
        <p className="mt-2.5 text-center text-[11.5px] text-muted">
          Numi works out equations, fractions, percentages and more, and shows every step.
        </p>
      </div>
    </div>
  );
}
