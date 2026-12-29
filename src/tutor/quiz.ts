import type { Quiz } from "./types";

const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(xs: T[]): T => xs[rnd(0, xs.length - 1)];

export function makeQuiz(): Quiz {
  const kind = pick(["add", "mul", "linear", "percent", "sub", "linear2"]);

  if (kind === "add") {
    const a = rnd(23, 89);
    const b = rnd(18, 76);
    return {
      prompt: "Warm-up time! What is the answer?",
      display: `${a} + ${b}`,
      answer: a + b,
      hint: `Add the tens first (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}), then add the ones (${a % 10} + ${b % 10}) and combine them.`,
      ask: `${a}+${b}`,
    };
  }
  if (kind === "sub") {
    const a = rnd(60, 99);
    const b = rnd(12, 48);
    return {
      prompt: "Let's take away! What is the answer?",
      display: `${a} − ${b}`,
      answer: a - b,
      hint: `Count up from ${b} to ${a}. First jump to the next ten, then jump the rest.`,
      ask: `${a}-${b}`,
    };
  }
  if (kind === "mul") {
    const a = rnd(6, 12);
    const b = rnd(6, 12);
    return {
      prompt: "Times-table challenge! What is the answer?",
      display: `${a} × ${b}`,
      answer: a * b,
      hint: `Split it up: ${a} × ${b} = ${a} × 5 + ${a} × ${b - 5}. Work out each part and add.`,
      ask: `${a}*${b}`,
    };
  }
  if (kind === "percent") {
    const p = pick([10, 20, 25, 50, 75]);
    const base = 20 * rnd(2, 12);
    return {
      prompt: "Percentage power! What is the answer?",
      display: `${p}% of ${base}`,
      answer: (p * base) / 100,
      hint: `Turn ${p}% into the decimal ${p / 100}, then multiply it by ${base}. Or use a shortcut like half or a quarter.`,
      ask: `${p}% of ${base}`,
    };
  }
  if (kind === "linear2") {
    const x = rnd(2, 9);
    const a = rnd(2, 5);
    const c = rnd(1, 3);
    const b = rnd(1, 8);
    const rhs = a * x + b - c * x;
    if (rhs > 0 && a > c) {
      return {
        prompt: "Find the mystery number x.",
        display: `${a}x + ${b} = ${c}x + ${rhs}`,
        answer: x,
        hint: `Gather the x terms on one side first: subtract ${c}x from both sides.`,
        ask: `${a}x+${b}=${c}x+${rhs}`,
      };
    }
  }
  // linear
  const x = rnd(2, 12);
  const a = rnd(2, 6);
  const b = rnd(1, 15);
  return {
    prompt: "Find the mystery number x.",
    display: `${a}x + ${b} = ${a * x + b}`,
    answer: x,
    hint: `First subtract ${b} from both sides. Then divide both sides by ${a}.`,
    ask: `${a}x+${b}=${a * x + b}`,
  };
}
