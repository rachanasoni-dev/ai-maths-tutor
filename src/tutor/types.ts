export type Visual =
  | { type: "pie"; fractions: { n: number; d: number }[] }
  | { type: "triangle"; a: number; b: number; c: number }
  | { type: "numberline"; from: number; to: number; marks: number[]; hop?: { from: number; to: number } }
  | { type: "grid"; rows: number; cols: number; rowLabel?: string; colLabel?: string }
  | { type: "percent"; value: number }
  | { type: "balance"; left: string; right: string }
  | { type: "primes"; upTo: number };

export interface Step {
  title: string;
  /** Spoken / typed explanation. Supports **bold**. */
  text: string;
  /** Lines written on the board. Supports [n|d] fractions and ^2 powers. */
  math?: string[];
}

export interface Lesson {
  id: string;
  title: string;
  tag: string;
  intro: string;
  steps: Step[];
  answer?: string;
  tip: string;
  visual?: Visual;
}

export type Reply =
  | { kind: "lesson"; lesson: Lesson }
  | { kind: "text"; text: string; chips?: string[] };

export interface Quiz {
  prompt: string;
  display: string;
  answer: number;
  hint: string;
  /** Input that the engine can solve to explain the answer. */
  ask: string;
}
