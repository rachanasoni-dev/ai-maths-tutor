import { useCallback, useEffect, useRef, useState } from "react";
import { Background } from "./components/Background";
import { Chat, type BoardUpdate, type Msg } from "./components/Chat";
import { Composer } from "./components/Composer";
import { Confetti } from "./components/Confetti";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Sidebar, type Stats } from "./components/Sidebar";
import { Whiteboard, type BoardState } from "./components/Whiteboard";
import { LiveContext } from "./context";
import { answerQuestion } from "./tutor/engine";
import { makeQuiz } from "./tutor/quiz";
import type { Lesson, Quiz } from "./tutor/types";
import { speechSupported, stopSpeech } from "./utils/speech";

const SPEEDS = [1, 1.5, 2];
const PRAISE = [
  "Brilliant! 🎉 That's exactly right.",
  "Yes! You nailed it. ⭐",
  "Spot on! Your brain is on fire. 🔥",
  "Perfect answer! You're getting really good at this. 💜",
  "Correct! That was smooth. ✨",
];
const uid = () => Math.random().toString(36).slice(2, 10);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function useSystemTheme() {
  const query = "(prefers-color-scheme: dark)";
  const [dark, setDark] = useState(() => (typeof window !== "undefined" ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return dark ? "dark" : "light";
}

export default function App() {
  const theme = useSystemTheme();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [thinking, setThinking] = useState(false);
  const [board, setBoard] = useState<BoardState | null>(null);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [voice, setVoice] = useState(false);
  const [stats, setStats] = useState<Stats>({ xp: 0, streak: 0, solved: 0 });
  const [burst, setBurst] = useState(0);

  const statsRef = useRef(stats);
  const quizRef = useRef<Quiz | null>(null);
  const quizCount = useRef(0);
  const latestLesson = useRef("");

  const update = (fn: (s: Stats) => Stats) => {
    const next = fn(statsRef.current);
    statsRef.current = next;
    setStats(next);
  };

  const push = (m: Msg) => setMessages((ms) => [...ms, m]);
  const say = (text: string, extra: { tone?: "success" | "oops"; chips?: string[] } = {}) =>
    push({ id: uid(), role: "tutor", kind: "text", text, ...extra });
  const teach = (lesson: Lesson) => {
    push({ id: uid(), role: "tutor", kind: "lesson", lesson });
    update((s) => ({ ...s, xp: s.xp + 5 }));
  };

  const startQuiz = () => {
    const q = makeQuiz();
    quizRef.current = q;
    quizCount.current += 1;
    push({ id: uid(), role: "tutor", kind: "quiz", quiz: q, index: quizCount.current });
  };

  const respond = (text: string) => {
    const lower = text.toLowerCase();
    const q = quizRef.current;

    if (/quiz me|practice|test me|next question|another one|new question|one more/.test(lower)) {
      startQuiz();
      return;
    }

    if (q) {
      if (/hint/.test(lower)) {
        say(`Here's a little nudge 💡 ${q.hint}`, { chips: ["Show me the solution"] });
        return;
      }
      if (/solution|give up|reveal|don'?t know|show me|steps/.test(lower)) {
        quizRef.current = null;
        update((s) => ({ ...s, streak: 0 }));
        const r = answerQuestion(q.ask);
        if (r.kind === "lesson") teach(r.lesson);
        return;
      }
      const m = text.match(/^\s*(?:[a-z]\s*=\s*)?(-?\d+(?:\.\d+)?)\s*$/i);
      if (m) {
        const given = parseFloat(m[1]);
        if (Math.abs(given - q.answer) < 1e-6) {
          quizRef.current = null;
          const gain = 10 + Math.min(statsRef.current.streak, 5) * 2;
          const newStreak = statsRef.current.streak + 1;
          update((s) => ({ xp: s.xp + gain, streak: s.streak + 1, solved: s.solved + 1 }));
          setBurst((b) => b + 1);
          say(`${pick(PRAISE)} **+${gain} XP**${newStreak > 1 ? ` · ${newStreak} in a row! 🔥` : ""}`, {
            tone: "success",
            chips: ["Next question", `Solve ${q.display}`],
          });
        } else {
          update((s) => ({ ...s, streak: 0 }));
          say(
            `Not quite. You answered **${given}**, but that isn't it. That's totally okay, because mistakes are how brains grow! 💜 Want a hint, or shall I show you how it's done?`,
            { tone: "oops", chips: ["Give me a hint", "Show me the solution"] },
          );
        }
        return;
      }
      quizRef.current = null;
    }

    const reply = answerQuestion(text);
    if (reply.kind === "lesson") teach(reply.lesson);
    else say(reply.text, { chips: reply.chips });
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    stopSpeech();
    push({ id: uid(), role: "user", text: t });
    setThinking(true);
    window.setTimeout(() => {
      respond(t);
      setThinking(false);
    }, 650 + Math.random() * 400);
  };

  const handleBoard = useCallback((id: string, lesson: Lesson, u: BoardUpdate) => {
    if (u.revealed === 0 && !u.final) latestLesson.current = id;
    if (latestLesson.current !== id) return;
    setBoard({ lesson, revealed: u.revealed, final: u.final });
  }, []);

  const toggleVoice = () => {
    if (voice) stopSpeech();
    setVoice((v) => !v);
  };

  return (
    <LiveContext.Provider value={{ speed: SPEEDS[speedIdx], voice }}>
      <Background />
      <Confetti burst={burst} />
      <div className="relative flex h-dvh flex-col">
        <Header
          theme={theme}
          speed={SPEEDS[speedIdx]}
          onSpeed={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
          voice={voice}
          onVoice={toggleVoice}
          voiceSupported={speechSupported()}
        />

        <div className="flex min-h-0 flex-1 gap-4 px-3 pb-3 sm:px-6 sm:pb-5 lg:px-8">
          <Sidebar stats={stats} onAsk={send} className="hidden w-[17.5rem] shrink-0 lg:flex" />

          <main className="glass flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl shadow-[var(--shadow)]">
            <Chat
              messages={messages}
              thinking={thinking}
              onAsk={send}
              onBoard={handleBoard}
              empty={<Hero onAsk={send} />}
            />
            <Composer onSend={send} />
          </main>

          <Whiteboard board={board} className="hidden w-[25rem] shrink-0 xl:flex 2xl:w-[28rem]" />
        </div>
      </div>
    </LiveContext.Provider>
  );
}
