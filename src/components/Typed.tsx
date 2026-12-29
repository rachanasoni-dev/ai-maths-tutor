import { useEffect, useMemo, useRef, useState } from "react";
import { useLive } from "../context";
import { speak } from "../utils/speech";

interface Seg {
  t: string;
  b: boolean;
}

function parseRich(text: string): Seg[] {
  const segs: Seg[] = [];
  text.split(/(\*\*[^*]+\*\*)/).forEach((p) => {
    if (!p) return;
    if (p.startsWith("**") && p.endsWith("**")) segs.push({ t: p.slice(2, -2), b: true });
    else segs.push({ t: p, b: false });
  });
  return segs;
}

/** Renders **bold** markup, optionally clipped to the first `count` characters. */
export function Rich({ text, count = Infinity }: { text: string; count?: number }) {
  const segs = useMemo(() => parseRich(text), [text]);
  let left = count;
  return (
    <>
      {segs.map((s, i) => {
        if (left <= 0) return null;
        const part = s.t.slice(0, left);
        left -= s.t.length;
        return s.b ? (
          <strong key={i} className="font-semibold text-primary">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}

interface TypedProps {
  text: string;
  onDone?: () => void;
  speak?: boolean;
  className?: string;
  caret?: boolean;
}

/** Live "teacher is talking" text that types itself out. */
export function Typed({ text, onDone, speak: doSpeak = false, className, caret = true }: TypedProps) {
  const { speed, voice } = useLive();
  const total = useMemo(() => parseRich(text).reduce((n, s) => n + s.t.length, 0), [text]);
  const [n, setN] = useState(0);
  const speedRef = useRef(speed);
  const voiceRef = useRef(voice);
  const doneRef = useRef(onDone);
  speedRef.current = speed;
  voiceRef.current = voice;
  doneRef.current = onDone;

  useEffect(() => {
    if (doSpeak && voiceRef.current) speak(text);
    let i = 0;
    setN(0);
    const id = window.setInterval(() => {
      const talking = voiceRef.current && doSpeak;
      i += talking ? Math.max(1, Math.round(speedRef.current)) : Math.max(1, Math.round(2 * speedRef.current));
      if (i >= total) {
        window.clearInterval(id);
        setN(total);
        doneRef.current?.();
      } else setN(i);
    }, voiceRef.current && doSpeak ? 66 : 28);
    return () => window.clearInterval(id);
  }, [text, total, doSpeak]);

  return (
    <span className={className}>
      <Rich text={text} count={n} />
      {caret && n < total && <span className="caret" aria-hidden />}
    </span>
  );
}
