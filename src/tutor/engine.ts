import {
  Fr,
  MINUS,
  ZERO,
  add,
  div,
  evalPoly,
  fmtFr,
  fmtNum,
  fmtPoly,
  fr,
  gcd,
  isOne,
  isZero,
  lcm,
  mixed,
  mul,
  parsePoly,
  sub,
  toNum,
  type Poly,
} from "./math";
import { matchTopic, TOPICS } from "./topics";
import type { Lesson, Reply, Step } from "./types";

let counter = 0;
const lid = () => `lesson-${Date.now().toString(36)}-${++counter}`;

export const SUGGESTIONS = ["2x + 3 = 11", "1/2 + 1/3", "35% of 240", "x^2 − 5x + 6 = 0", "(6 + 2) × 3 − 4", "√144"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Cleans the display version of the learner's input. */
function pretty(s: string): string {
  const t = s.replace(/\s+/g, "");
  let out = "";
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    const prev = t[i - 1];
    if (c === "-") out += prev && /[\w)]/.test(prev) ? ` ${MINUS} ` : MINUS;
    else if (c === "+" || c === "=") out += ` ${c} `;
    else if (c === "*") out += " × ";
    else if (c === "/") out += " ÷ ";
    else out += c;
  }
  return out.trim();
}

const squash = (s: string) =>
  s.replace(/\s+/g, "").replace(/\u2212/g, "-").replace(/[×*]/g, "").replace(/÷/g, "/");

function normalize(raw: string): string {
  let s = raw.toLowerCase().trim();
  s = s.replace(/[?!.]+$/g, "").replace(/\s+/g, " ");
  s = s.replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*\*/g, "^");
  s = s.replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/");
  // strip leading words such as "please solve", "what is", "find"
  s = s.replace(/^(?:[a-z']{2,}\s+)+/, "");
  s = s.replace(/^[a-z]\s+(?:in|if|when|where|for)\s+/, "");
  s = s.replace(/\s+(?:for|solve for|find)\s+[a-z]$/, "");
  s = s.replace(/(\d),(?=\d{3}\b)/g, "$1");
  return s.trim();
}

function errorText(e: unknown): Reply {
  const m = e instanceof Error ? e.message : "";
  if (m === "div0")
    return {
      kind: "text",
      text: "Whoa, that involves **dividing by zero**, and that's the one thing maths won't allow! Dividing by zero has no answer. Try changing that number.",
      chips: ["Explain why", "Quiz me"],
    };
  if (m === "degree")
    return {
      kind: "text",
      text: "That one has a very high power. I can currently teach equations up to **x²** (quadratics) live. Try a simpler version?",
      chips: ["x^2 − 5x + 6 = 0", "2x + 3 = 11"],
    };
  return {
    kind: "text",
    text: "Hmm, I couldn't quite read that as a maths problem. Try writing it like **2x + 3 = 11** or **(4 + 6) × 3**, or ask me to teach a topic like *fractions*.",
    chips: SUGGESTIONS.slice(0, 3),
  };
}

/* ------------------------------------------------------------------ */
/*  Equations                                                           */
/* ------------------------------------------------------------------ */

function fmtTermAbs(c: Fr, v: string) {
  const abs = fr(Math.abs(c.n), c.d);
  return isOne(abs) ? v : fmtFr(abs) + v;
}

function solveLinear(L: Poly, R: Poly, v: string, original: string): Lesson {
  const steps: Step[] = [];
  const lhs = fmtPoly(L, v);
  const rhs = fmtPoly(R, v);
  const simplified = `${lhs} = ${rhs}`;

  steps.push({
    title: "Know the goal",
    text: `Our mission is simple: get **${v}** all alone on one side of the equals sign. Whatever we do to one side, we must also do to the other, so the equation stays balanced.`,
    math: [original],
  });

  if (squash(original) !== squash(simplified)) {
    steps.push({
      title: "Tidy up both sides",
      text: "First, let's remove any brackets and combine the like terms on each side.",
      math: [simplified],
    });
  }

  const A0 = sub(L[1], R[1]);
  let A = L[1];
  const B = L[0];
  const C = R[0];

  if (!isZero(R[1])) {
    const t = fmtTermAbs(R[1], v);
    const positive = R[1].n > 0;
    const sym = positive ? MINUS : "+";
    A = A0;
    steps.push({
      title: "Gather the unknowns",
      text: `There is a **${v}** on both sides. Let's ${positive ? "subtract" : "add"} **${t}** ${positive ? "from" : "to"} both sides so all the ${v}'s live on the left.`,
      math: [`${lhs} ${sym} ${t} = ${rhs} ${sym} ${t}`, `${fmtPoly([B, A, ZERO], v)} = ${fmtFr(C)}`],
    });
  }

  if (isZero(A)) {
    const same = isZero(sub(B, C));
    return {
      id: lid(),
      title: "Solving an Equation",
      tag: "Algebra",
      intro: "Let's solve this equation together, one tiny step at a time.",
      steps: [
        ...steps,
        {
          title: same ? "Always true!" : "Never true!",
          text: same
            ? `All the ${v}'s cancelled out and we're left with a statement that is **always true**. That means **every number** is a solution.`
            : `All the ${v}'s cancelled out and we're left with a statement that is **never true**. So there is **no solution** at all.`,
          math: [`${fmtFr(B)} = ${fmtFr(C)}`],
        },
      ],
      answer: same ? "Infinitely many solutions" : "No solution",
      tip: "When the unknowns vanish, check whether what's left is true (identity) or false (no solution).",
    };
  }

  if (!isZero(B)) {
    const positive = B.n > 0;
    const t = fmtFr(fr(Math.abs(B.n), B.d));
    const sym = positive ? MINUS : "+";
    const C2 = sub(C, B);
    steps.push({
      title: "Move the constant",
      text: `Now ${positive ? "subtract" : "add"} **${t}** ${positive ? "from" : "to"} both sides. That cancels the ${fmtFr(B)} next to the ${v}.`,
      math: [`${fmtPoly([B, A, ZERO], v)} ${sym} ${t} = ${fmtFr(C)} ${sym} ${t}`, `${fmtPoly([ZERO, A, ZERO], v)} = ${fmtFr(C2)}`],
    });
  }

  const C2 = sub(C, B);
  const val = div(C2, A);

  if (!isOne(A)) {
    const intPart = A.d === 1 && C2.d === 1;
    steps.push({
      title: `Isolate ${v}`,
      text: `${v} is being multiplied by **${fmtFr(A)}**. To undo that, **divide** both sides by ${fmtFr(A)}.`,
      math: intPart
        ? [`[${fmtTermAbs(A, v).replace(/^/, A.n < 0 ? MINUS : "")}|${fmtFr(A)}] = [${fmtFr(C2)}|${fmtFr(A)}]`, `${v} = ${fmtFr(val)}`]
        : [`${v} = ${fmtFr(C2)} ÷ ${fmtFr(A)}`, `${v} = ${fmtFr(val)}`],
    });
  } else {
    steps.push({ title: `${v} is alone`, text: `${v} is already on its own, so we have our answer.`, math: [`${v} = ${fmtFr(val)}`] });
  }

  const substituted = original.split(v).join(`(${fmtFr(val)})`);
  const lv = evalPoly(L, val);
  const rv = evalPoly(R, val);
  steps.push({
    title: "Check your answer",
    text: `A good mathematician always checks! Put **${fmtFr(val)}** back in place of ${v} in the original equation and see if both sides match.`,
    math: [substituted, `${fmtFr(lv)} = ${fmtFr(rv)} ✓`],
  });

  return {
    id: lid(),
    title: "Solving a Linear Equation",
    tag: "Algebra",
    intro: "Equations look scary, but they're just puzzles. Watch how I solve this one, step by step.",
    visual: { type: "balance", left: lhs, right: rhs },
    steps,
    answer: `${v} = ${fmtFr(val)}`,
    tip: `Every move we made was reversible, which is why checking works. Want to try one yourself? Say "quiz me"!`,
  };
}

function solveQuadratic(D: Poly, v: string, _original: string, hadRhs: boolean): Lesson {
  // scale to integers
  let m = 1;
  D.forEach((c) => (m = lcm(m, c.d)));
  const a = (D[2].n * m) / D[2].d;
  const b = (D[1].n * m) / D[1].d;
  const c = (D[0].n * m) / D[0].d;
  const std = fmtPoly([fr(c), fr(b), fr(a)], v);
  const steps: Step[] = [];

  steps.push({
    title: "Put it in standard form",
    text: hadRhs
      ? `This equation has an **${v}²** term, so it is a **quadratic**. First, move everything to one side so the other side is 0.${m > 1 ? " I also multiplied through to clear the fractions." : ""}`
      : `This equation has an **${v}²** term, so it is a **quadratic**. It is already equal to 0, which is the form we want.`,
    math: [`${std} = 0`],
  });
  steps.push({
    title: "Spot a, b and c",
    text: "A quadratic looks like a·x² + b·x + c = 0. Read off the three numbers in front of each part.",
    math: [`a = ${fmtNum(a)}`, `b = ${fmtNum(b)}`, `c = ${fmtNum(c)}`],
  });

  const disc = b * b - 4 * a * c;
  const par = (n: number) => (n < 0 ? `(${MINUS}${Math.abs(n)})` : `${n}`);
  steps.push({
    title: "Find the discriminant",
    text: "The **discriminant** tells us how many real answers there are. If it's positive there are two, if it's zero there is one, and if it's negative there are none.",
    math: ["D = b^2 − 4ac", `D = ${par(b)}^2 − 4(${par(a)})(${par(c)})`, `D = ${fmtNum(disc)}`],
  });

  let answer: string;
  if (disc < 0) {
    steps.push({
      title: "No real solutions",
      text: "The discriminant is **negative**, and we can't take the square root of a negative number in the real world. So this quadratic never touches zero.",
      math: [`D < 0`],
    });
    answer = "No real solutions";
  } else {
    const root = Math.sqrt(disc);
    const perfect = Number.isInteger(root);
    steps.push({
      title: "Use the quadratic formula",
      text: "Now plug a, b and c into the famous formula. The ± means we calculate it twice: once with plus, once with minus.",
      math: [`${v} = [−b ± √D|2a]`, `${v} = [${MINUS}${par(b)} ± √${fmtNum(disc)}|2(${par(a)})]`],
    });
    if (disc === 0) {
      const r = fr(-b, 2 * a);
      steps.push({
        title: "One repeated answer",
        text: "Since D is 0, the plus and minus give the same number, so there is just **one solution**.",
        math: [`${v} = ${fmtFr(r)}`],
      });
      answer = `${v} = ${fmtFr(r)}`;
    } else if (perfect) {
      const ra = fr(-b + root, 2 * a);
      const rb = fr(-b - root, 2 * a);
      const lowFirst = toNum(ra) <= toNum(rb);
      const r1 = lowFirst ? ra : rb;
      const r2 = lowFirst ? rb : ra;
      const sg = (first: boolean) => ((first === lowFirst) === true ? "+" : MINUS);
      steps.push({
        title: "Two solutions",
        text: `√${fmtNum(disc)} is a neat **${root}**, so we can finish the calculation both ways.`,
        math: [
          `${v}₁ = [${fmtNum(-b)} ${sg(true)} ${root}|${2 * a}] = ${fmtFr(r1)}`,
          `${v}₂ = [${fmtNum(-b)} ${sg(false)} ${root}|${2 * a}] = ${fmtFr(r2)}`,
        ],
      });
      answer = `${v} = ${fmtFr(r1)}  or  ${v} = ${fmtFr(r2)}`;
    } else {
      const q1 = (-b + root) / (2 * a);
      const q2 = (-b - root) / (2 * a);
      const r1 = Math.min(q1, q2);
      const r2 = Math.max(q1, q2);
      steps.push({
        title: "Two solutions",
        text: `√${fmtNum(disc)} isn't a whole number, so our two answers are decimals. I'll round to 3 places.`,
        math: [`${v}₁ ≈ ${fmtNum(Math.round(r1 * 1000) / 1000)}`, `${v}₂ ≈ ${fmtNum(Math.round(r2 * 1000) / 1000)}`],
      });
      answer = `${v} ≈ ${fmtNum(Math.round(r1 * 1000) / 1000)}  or  ${v} ≈ ${fmtNum(Math.round(r2 * 1000) / 1000)}`;
    }
  }

  return {
    id: lid(),
    title: "Solving a Quadratic",
    tag: "Algebra",
    intro: `A quadratic has an ${v}² in it. Don't worry. There's a reliable recipe that always works.`,
    steps,
    answer,
    tip: "If the quadratic factorises, you can often solve it faster by finding two numbers that multiply to c and add to b.",
  };
}

function simplifyExpression(P: Poly, v: string, original: string): Lesson {
  const result = fmtPoly(P, v);
  return {
    id: lid(),
    title: "Simplifying an Expression",
    tag: "Algebra",
    intro: "There is no equals sign here, so there's nothing to solve. Instead, we can **simplify** it as far as possible.",
    steps: [
      {
        title: "Look for like terms",
        text: `**Like terms** have the same letter and power, for example 3${v} and 5${v}. We can combine those, but not mix them with plain numbers.`,
        math: [original],
      },
      {
        title: "Combine them",
        text: "Remove brackets if there are any, then add or subtract the numbers in front of each kind of term.",
        math: [result],
      },
    ],
    answer: result,
    tip: `If you add "= something" I can solve for ${v} too.`,
  };
}

/* ------------------------------------------------------------------ */
/*  Arithmetic with order of operations                                 */
/* ------------------------------------------------------------------ */

type Tk = { k: "n"; v: number } | { k: "o"; v: string } | { k: "(" } | { k: ")" };

function lex(s: string): Tk[] {
  const compact = s.replace(/\s+/g, "");
  const raw = compact.match(/\d+(?:\.\d+)?|\.\d+|[-+*/^()]/g) ?? [];
  if (raw.join("") !== compact || !raw.length) throw new Error("syntax");
  const out: Tk[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i];
    const prev = out[out.length - 1];
    const prevEnds = prev && (prev.k === "n" || prev.k === ")");
    if (/^[\d.]/.test(t)) {
      if (prev && prev.k === ")") out.push({ k: "o", v: "*" });
      out.push({ k: "n", v: parseFloat(t) });
    } else if (t === "(") {
      if (prevEnds) out.push({ k: "o", v: "*" });
      out.push({ k: "(" });
    } else if (t === ")") out.push({ k: ")" });
    else if ((t === "-" || t === "+") && (!prev || prev.k === "o" || prev.k === "(")) {
      const nx = raw[i + 1];
      if (t === "+") continue;
      if (nx && /^[\d.]/.test(nx)) {
        out.push({ k: "n", v: -parseFloat(nx) });
        i++;
      } else if (nx === "(") {
        out.push({ k: "n", v: -1 }, { k: "o", v: "*" });
      } else throw new Error("syntax");
    } else out.push({ k: "o", v: t });
  }
  let depth = 0;
  for (const t of out) {
    if (t.k === "(") depth++;
    if (t.k === ")") depth--;
    if (depth < 0) throw new Error("syntax");
  }
  if (depth !== 0) throw new Error("syntax");
  return out;
}

const showTk = (toks: Tk[]) =>
  toks
    .map((t, i) => {
      if (t.k === "n") return t.v < 0 && i > 0 ? `(${fmtNum(t.v)})` : fmtNum(t.v);
      if (t.k === "(" || t.k === ")") return t.k;
      return t.v === "*" ? " × " : t.v === "/" ? " ÷ " : t.v === "^" ? "^" : ` ${t.v === "-" ? MINUS : t.v} `;
    })
    .join("");

function solveArithmetic(s: string): Lesson {
  const toks = lex(s);
  const original = showTk(toks);
  const opCount = toks.filter((t) => t.k === "o").length;
  const steps: Step[] = [];

  if (opCount > 1 || toks.some((t) => t.k === "(")) {
    steps.push({
      title: "Remember the order",
      text: "With several operations, we follow **PEMDAS**: Parentheses, Exponents, Multiply and Divide (left to right), then Add and Subtract (left to right).",
      math: [original],
    });
  }

  let guard = 0;
  while (toks.length > 1 && guard++ < 40) {
    let lo = -1;
    let hi = toks.length;
    let open = -1;
    for (let i = 0; i < toks.length; i++) {
      if (toks[i].k === "(") open = i;
      else if (toks[i].k === ")") {
        hi = i;
        lo = open;
        break;
      }
    }
    const a = lo + 1;
    const b = hi;
    if (b - a === 1) {
      toks.splice(lo, 3, toks[a]);
      steps.push({
        title: "Drop the brackets",
        text: "There's just one number left inside the brackets, so they've done their job and can go.",
        math: [`= ${showTk(toks)}`],
      });
      continue;
    }
    if (b - a === 0) throw new Error("syntax");
    const opsIn = toks.slice(a, b).filter((t) => t.k === "o").map((t) => (t as { v: string }).v);
    let idx = -1;
    for (let i = b - 1; i >= a; i--) if (toks[i].k === "o" && (toks[i] as { v: string }).v === "^") { idx = i; break; }
    if (idx < 0) for (let i = a; i < b; i++) if (toks[i].k === "o" && "*/".includes((toks[i] as { v: string }).v)) { idx = i; break; }
    if (idx < 0) for (let i = a; i < b; i++) if (toks[i].k === "o") { idx = i; break; }
    const L = toks[idx - 1];
    const R = toks[idx + 1];
    const O = toks[idx];
    if (!L || !R || L.k !== "n" || R.k !== "n" || O.k !== "o") throw new Error("syntax");
    const x = L.v;
    const y = R.v;
    let r: number;
    let verb: string;
    let title: string;
    switch (O.v) {
      case "^":
        r = x ** y;
        title = "Powers";
        verb = `Exponents come first. ${fmtNum(x)}^${fmtNum(y)} means ${fmtNum(x)} multiplied by itself ${fmtNum(y)} times, which is **${fmtNum(r)}**.`;
        break;
      case "*":
        r = x * y;
        title = "Multiply";
        verb = `${opsIn.some((o) => o === "+" || o === "-") ? "Multiplication beats addition and subtraction, so it goes first. " : ""}Multiply ${fmtNum(x)} × ${fmtNum(y)} to get **${fmtNum(r)}**.`;
        break;
      case "/":
        if (y === 0) throw new Error("div0");
        r = x / y;
        title = "Divide";
        verb = `${opsIn.some((o) => o === "+" || o === "-") ? "Division beats addition and subtraction, so it goes first. " : ""}Divide ${fmtNum(x)} ÷ ${fmtNum(y)} to get **${fmtNum(r)}**.`;
        break;
      case "+":
        r = x + y;
        title = "Add";
        verb = `${opsIn.length > 1 ? "Only adding and subtracting are left, so we go left to right. " : ""}Add ${fmtNum(x)} + ${fmtNum(y)} to get **${fmtNum(r)}**.`;
        break;
      default:
        r = x - y;
        title = "Subtract";
        verb = `${opsIn.length > 1 ? "Only adding and subtracting are left, so we go left to right. " : ""}Subtract ${fmtNum(x)} − ${fmtNum(y)} to get **${fmtNum(r)}**.`;
    }
    toks.splice(idx - 1, 3, { k: "n", v: r });
    steps.push({
      title: lo >= 0 ? `${title} (inside brackets)` : title,
      text: (lo >= 0 && opsIn.length ? "Brackets always come first! " : "") + verb,
      math: [`= ${showTk(toks)}`],
    });
  }

  const final = toks[0];
  if (!final || final.k !== "n" || steps.length === 0) throw new Error("syntax");
  const result = fmtNum(final.v);

  if (steps.length === 1 && steps[0].math?.[0]?.startsWith("=")) {
    steps[0].math = [`${original} = ${result}`];
  }

  return {
    id: lid(),
    title: "Calculating Step by Step",
    tag: "Arithmetic",
    intro: "Let's work this one out together. I'll show every move on the board so nothing feels like magic.",
    steps,
    answer: `${original} = ${result}`,
    tip: "Always scan for brackets and powers first. They're the biggest clue about what to do next.",
  };
}

/* ------------------------------------------------------------------ */
/*  Fractions, percentages, roots                                       */
/* ------------------------------------------------------------------ */

function fractionLesson(a: number, b: number, op: string, c: number, d: number): Lesson {
  if (b === 0 || d === 0) throw new Error("div0");
  const f1 = fr(a, b);
  const f2 = fr(c, d);
  const sym = op === "+" ? "+" : op === "-" ? MINUS : op === "*" ? "×" : "÷";
  const steps: Step[] = [];
  let result: Fr;
  const showFr = (n: number, dd: number) => `[${n < 0 ? MINUS : ""}${Math.abs(n)}|${dd}]`;

  if (op === "+" || op === "-") {
    const L = lcm(b, d);
    const m1 = L / b;
    const m2 = L / d;
    const n1 = a * m1;
    const n2 = c * m2;
    const res = op === "+" ? n1 + n2 : n1 - n2;
    result = op === "+" ? add(f1, f2) : sub(f1, f2);
    if (b === d) {
      steps.push({
        title: "Same denominators",
        text: "The bottom numbers already match, so the pieces are the same size and we can combine them straight away.",
        math: [`${showFr(a, b)} ${sym} ${showFr(c, d)}`],
      });
    } else {
      steps.push({
        title: "Check the denominators",
        text: `The bottom numbers are different (**${b}** and **${d}**), so the slices are different sizes. We can only ${op === "+" ? "add" : "subtract"} slices that are the same size.`,
        math: [`${showFr(a, b)} ${sym} ${showFr(c, d)}`],
      });
      steps.push({
        title: "Find a common denominator",
        text: `The smallest number that both ${b} and ${d} divide into is **${L}**. That's our new denominator.`,
        math: [`LCD = ${L}`],
      });
      steps.push({
        title: "Convert the fractions",
        text: `Multiply the top and bottom of each fraction by the same number, so its value doesn't change: ×${m1} for the first and ×${m2} for the second.`,
        math: [`${showFr(a, b)} = ${showFr(n1, L)}`, `${showFr(c, d)} = ${showFr(n2, L)}`],
      });
    }
    steps.push({
      title: op === "+" ? "Add the tops" : "Subtract the tops",
      text: `Now the slices match. ${op === "+" ? "Add" : "Subtract"} the numerators and keep the denominator the same.`,
      math: [`${showFr(n1, L)} ${sym} ${showFr(n2, L)} = ${showFr(res, L)}`],
    });
    if (gcd(res, L) > 1 || result.d !== L) {
      steps.push({
        title: "Simplify",
        text: `Both ${Math.abs(res)} and ${L} can be divided by **${gcd(res, L)}**, so we can write the fraction in its simplest form.`,
        math: [`${showFr(res, L)} = ${fmtFr(result)}`],
      });
    }
  } else if (op === "*") {
    result = mul(f1, f2);
    steps.push({
      title: "Multiply straight across",
      text: "Multiplying fractions is the easy one. Multiply the tops together, then multiply the bottoms together.",
      math: [`${showFr(a, b)} × ${showFr(c, d)} = [${a} × ${c}|${b} × ${d}] = ${showFr(a * c, b * d)}`],
    });
    if (gcd(a * c, b * d) > 1) {
      steps.push({
        title: "Simplify",
        text: `Divide the top and bottom by **${gcd(a * c, b * d)}** to get the simplest form.`,
        math: [`${showFr(a * c, b * d)} = ${fmtFr(result)}`],
      });
    }
  } else {
    if (c === 0) throw new Error("div0");
    const flip = fr(d, c);
    result = div(f1, f2);
    steps.push({
      title: "Keep, change, flip",
      text: "To divide by a fraction, **keep** the first fraction, **change** the ÷ to ×, and **flip** the second fraction upside down.",
      math: [`${showFr(a, b)} ÷ ${showFr(c, d)} = ${showFr(a, b)} × ${showFr(flip.n, flip.d)}`],
    });
    steps.push({
      title: "Multiply and simplify",
      text: "Now it's just a regular multiplication. Multiply across, then simplify.",
      math: [`${showFr(a * flip.n, b * flip.d)} = ${fmtFr(result)}`],
    });
  }

  const mx = mixed(result);
  if (mx) {
    steps.push({
      title: "Make it a mixed number",
      text: "The top is bigger than the bottom, so this is an **improper fraction**. We can also write it as a whole number plus a fraction.",
      math: [`${fmtFr(result)} = ${mx}`],
    });
  }

  const pies = [f1, f2, result].filter((f) => f.n >= 0 && f.n <= f.d && f.d <= 12);
  return {
    id: lid(),
    title: "Working with Fractions",
    tag: "Fractions",
    intro: "Fractions are easier than they look. The secret is to make sure we're talking about **the same size slices**.",
    steps,
    visual: pies.length >= 2 && op !== "/" ? { type: "pie", fractions: pies.map((f) => ({ n: f.n, d: f.d })) } : undefined,
    answer: `${fmtFr(f1)} ${sym} ${fmtFr(f2)} = ${fmtFr(result)}${mx ? ` (${mx})` : ""}`,
    tip: "Whenever you're stuck with fractions, ask: are the slices the same size? If not, make them the same size.",
  };
}

function percentLesson(p: number, base: number): Lesson {
  const dec = p / 100;
  const res = (p * base) / 100;
  return {
    id: lid(),
    title: "Finding a Percentage",
    tag: "Percentages",
    intro: "Percentages are everywhere: discounts, scores, tips. Here's the simplest way to find them.",
    visual: { type: "percent", value: Math.min(100, p) },
    steps: [
      {
        title: "Percent means out of 100",
        text: `The word **percent** literally means "out of 100". So ${fmtNum(p)}% is the same as ${fmtNum(p)} out of 100.`,
        math: [`${fmtNum(p)}% = [${fmtNum(p)}|100]`],
      },
      {
        title: "Turn it into a decimal",
        text: "Divide the percentage by 100. A quick trick: slide the decimal point two places to the left.",
        math: [`[${fmtNum(p)}|100] = ${fmtNum(dec)}`],
      },
      {
        title: "Multiply by the number",
        text: `"Of" in maths means **multiply**. So multiply ${fmtNum(dec)} by ${fmtNum(base)}.`,
        math: [`${fmtNum(dec)} × ${fmtNum(base)} = ${fmtNum(res)}`],
      },
    ],
    answer: `${fmtNum(p)}% of ${fmtNum(base)} = ${fmtNum(res)}`,
    tip: "Shortcut: 10% is just dividing by 10. Find 10% first, then scale up or down for other percentages.",
  };
}

function sqrtLesson(n: number): Lesson {
  const root = Math.sqrt(n);
  const perfect = Number.isInteger(root);
  const lo = Math.floor(root);
  const steps: Step[] = [
    {
      title: "What is a square root?",
      text: `The square root of ${fmtNum(n)} is the number that, **multiplied by itself**, gives ${fmtNum(n)}.`,
      math: [`√${fmtNum(n)} = ?`, `? × ? = ${fmtNum(n)}`],
    },
  ];
  if (perfect) {
    steps.push({
      title: "Guess and check",
      text: `Let's test numbers near the answer until the square matches exactly.`,
      math: lo > 1 ? [`${lo - 1}^2 = ${(lo - 1) ** 2}`, `${lo}^2 = ${lo * lo} ✓`] : [`${lo}^2 = ${lo * lo} ✓`],
    });
  } else {
    steps.push({
      title: "Squeeze it between two squares",
      text: `${fmtNum(n)} isn't a perfect square, but we can trap it between two that are.`,
      math: [`${lo}^2 = ${lo * lo}`, `${lo + 1}^2 = ${(lo + 1) ** 2}`, `${lo} < √${fmtNum(n)} < ${lo + 1}`],
    });
    steps.push({
      title: "Refine the estimate",
      text: "Using a calculator-style refinement, we land on a decimal rounded to 3 places.",
      math: [`√${fmtNum(n)} ≈ ${fmtNum(Math.round(root * 1000) / 1000)}`],
    });
  }
  return {
    id: lid(),
    title: "Square Roots",
    tag: "Powers & roots",
    intro: "Square roots are just squaring in reverse. Let's detective our way to the answer.",
    steps,
    answer: perfect ? `√${fmtNum(n)} = ${root}` : `√${fmtNum(n)} ≈ ${fmtNum(Math.round(root * 1000) / 1000)}`,
    tip: "Memorise the first 12 square numbers (1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144). They'll make you super fast.",
  };
}

/* ------------------------------------------------------------------ */
/*  Public entry point                                                  */
/* ------------------------------------------------------------------ */

export function answerQuestion(raw: string): Reply {
  const lower = raw.toLowerCase().trim();

  // small talk
  if (/^(hi|hello|hey|hola|yo|good (morning|afternoon|evening))\b/.test(lower) && lower.length < 30)
    return {
      kind: "text",
      text: "Hello, superstar! 👋 I'm **Numi**, and I teach maths live, one tiny step at a time. Give me a problem or pick a topic and let's begin.",
      chips: ["Teach me fractions", "2x + 3 = 11", "Quiz me"],
    };
  if (/thank|thx|awesome|great job|nice/.test(lower) && lower.length < 40)
    return {
      kind: "text",
      text: "You're so welcome! 💜 Learning maths is all about practice. Want to test what you just learned?",
      chips: ["Quiz me", "Teach me something new"],
    };
  if (/who are you|your name|what can you do|^help$|what do you do/.test(lower))
    return {
      kind: "text",
      text: "I'm **Numi**, your live maths tutor! I can **solve equations**, **work out calculations**, **add and multiply fractions**, **find percentages**, and **teach topics** like algebra, geometry and exponents. I show every step on the whiteboard.",
      chips: ["2x + 3 = 11", "1/2 + 1/3", "Teach me algebra"],
    };
  if (/something new|surprise|random topic/.test(lower)) {
    const t = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    return { kind: "lesson", lesson: { ...t.lesson, id: lid() } };
  }

  try {
    // percentages: "20% of 150", "15 percent of 80"
    const pm = lower.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*of\s*(\d+(?:\.\d+)?)/);
    if (pm) return { kind: "lesson", lesson: percentLesson(parseFloat(pm[1]), parseFloat(pm[2])) };

    // square roots
    const sm = lower.match(/(?:square root of|sqrt\(?|√)\s*\(?\s*(\d+(?:\.\d+)?)/);
    if (sm) return { kind: "lesson", lesson: sqrtLesson(parseFloat(sm[1])) };

    const s = normalize(raw);
    if (/^[\d\s+\-*/^().=a-z]+$/.test(s) && /\d/.test(s) && (/[-+*/^=]|\)\s*\(/.test(s) || /\d\s*x\s*\d/.test(s))) {
      const compact = s.replace(/\s+/g, "");

      // fraction op fraction
      const fm = compact.match(/^(-?\d+)\/(\d+)([-+*/])(-?\d+)\/(\d+)$/);
      if (fm) return { kind: "lesson", lesson: fractionLesson(+fm[1], +fm[2], fm[3], +fm[4], +fm[5]) };

      let expr = s;
      const hasEq = expr.includes("=");
      if (!hasEq) expr = expr.replace(/(\d|\))\s*x\s*(?=\d)/g, "$1*");

      const letters = Array.from(new Set(expr.match(/[a-z]/g) ?? []));
      if (letters.length > 1) {
        return {
          kind: "text",
          text: "I can solve equations with **one unknown letter** at a time, like x. Try swapping in numbers for the other letters!",
          chips: ["2x + 3 = 11", "Teach me algebra"],
        };
      }

      if (letters.length === 0 && !hasEq) return { kind: "lesson", lesson: solveArithmetic(expr) };

      const v = letters[0] ?? "x";
      if (hasEq) {
        const parts = expr.split("=");
        if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error("syntax");
        const L = parsePoly(parts[0], v);
        const R = parsePoly(parts[1], v);
        const D = L.map((cc, i) => sub(cc, R[i])) as Poly;
        const display = pretty(expr);
        if (!isZero(D[2])) return { kind: "lesson", lesson: solveQuadratic(D, v, display, !(parts[1].trim() === "0")) };
        if (letters.length === 0) {
          // numeric equation like 2+2=4
          const eq = isZero(D[0]);
          return {
            kind: "text",
            text: `Let me check that for you: **${display}** is **${eq ? "true ✓" : "false ✗"}**. ${eq ? "Both sides have the same value." : "The two sides don't match."}`,
            chips: ["Quiz me"],
          };
        }
        return { kind: "lesson", lesson: solveLinear(L, R, v, display) };
      }
      return { kind: "lesson", lesson: simplifyExpression(parsePoly(expr, v), v, pretty(expr)) };
    }
  } catch (e) {
    return errorText(e);
  }

  // topics
  const topic = matchTopic(lower);
  if (topic) return { kind: "lesson", lesson: { ...topic.lesson, id: lid() } };

  return {
    kind: "text",
    text: "I'm not sure how to teach that one yet. 🤔 I'm best at **equations, fractions, percentages, calculations** and topics like **geometry, exponents and primes**. Try one of these:",
    chips: SUGGESTIONS.slice(0, 3).concat(["Teach me fractions"]),
  };
}

