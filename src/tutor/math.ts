/* Small exact-arithmetic toolkit: rational numbers + polynomials up to x^2 */

export type Fr = { n: number; d: number };
export const MINUS = "\u2212";

export const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a: number, b: number) => Math.abs(a * b) / (gcd(a, b) || 1);

export const fr = (n: number, d = 1): Fr => {
  if (d === 0) throw new Error("div0");
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};

export const ZERO = fr(0);
export const ONE = fr(1);
export const add = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d);
export const div = (a: Fr, b: Fr) => {
  if (b.n === 0) throw new Error("div0");
  return fr(a.n * b.d, a.d * b.n);
};
export const neg = (a: Fr) => fr(-a.n, a.d);
export const isZero = (a: Fr) => a.n === 0;
export const isOne = (a: Fr) => a.n === 1 && a.d === 1;
export const toNum = (a: Fr) => a.n / a.d;

export function fromDecimal(s: string): Fr {
  const [i, f = ""] = s.split(".");
  return fr(parseInt((i || "0") + f, 10), 10 ** f.length);
}

/** Formats a rational with a proper minus sign and a stacked fraction. */
export function fmtFr(f: Fr): string {
  const sign = f.n < 0 ? MINUS : "";
  const n = Math.abs(f.n);
  return f.d === 1 ? `${sign}${n}` : `${sign}[${n}|${f.d}]`;
}

/** Formats a plain decimal number nicely. */
export function fmtNum(x: number): string {
  if (!Number.isFinite(x)) return "undefined";
  const r = Number(x.toFixed(6));
  const abs = Math.abs(r);
  const s = abs >= 1e15 ? abs.toExponential(3) : String(abs);
  return (r < 0 ? MINUS : "") + s;
}

/** Mixed-number representation of an improper fraction, e.g. 7/2 -> 3 [1|2] */
export function mixed(f: Fr): string | null {
  if (f.d === 1 || Math.abs(f.n) < f.d) return null;
  const whole = Math.trunc(f.n / f.d);
  const rem = Math.abs(f.n % f.d);
  return `${whole < 0 ? MINUS : ""}${Math.abs(whole)} [${rem}|${f.d}]`;
}

/* ----------------------------- Polynomials ----------------------------- */

export type Poly = [Fr, Fr, Fr]; // c0, c1, c2

const pAdd = (p: Poly, q: Poly): Poly => [add(p[0], q[0]), add(p[1], q[1]), add(p[2], q[2])];
const pNeg = (p: Poly): Poly => [neg(p[0]), neg(p[1]), neg(p[2])];
const pMul = (p: Poly, q: Poly): Poly => {
  const r: Poly = [ZERO, ZERO, ZERO];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      if (isZero(p[i]) || isZero(q[j])) continue;
      if (i + j > 2) throw new Error("degree");
      r[i + j] = add(r[i + j], mul(p[i], q[j]));
    }
  return r;
};
const constant = (f: Fr): Poly => [f, ZERO, ZERO];

export function parsePoly(src: string, v: string): Poly {
  const compact = src.replace(/\s+/g, "");
  const raw = compact.match(/\d+(?:\.\d+)?|\.\d+|[a-z]|[-+*/^()]/g) ?? [];
  if (raw.join("") !== compact || raw.length === 0) throw new Error("syntax");

  const toks: string[] = [];
  raw.forEach((t) => {
    const prev = toks[toks.length - 1];
    const prevEnds = prev !== undefined && (/^[\d.]/.test(prev) || /^[a-z]$/.test(prev) || prev === ")");
    if (prevEnds && (/^[a-z]$/.test(t) || t === "(")) toks.push("*");
    toks.push(t);
  });

  let i = 0;
  const peek = () => toks[i];
  const next = () => toks[i++];

  const expr = (): Poly => {
    let p = term();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      const q = term();
      p = op === "+" ? pAdd(p, q) : pAdd(p, pNeg(q));
    }
    return p;
  };
  const term = (): Poly => {
    let p = unary();
    while (peek() === "*" || peek() === "/") {
      const op = next();
      const q = unary();
      if (op === "*") p = pMul(p, q);
      else {
        if (!isZero(q[1]) || !isZero(q[2])) throw new Error("divvar");
        if (isZero(q[0])) throw new Error("div0");
        p = p.map((c) => div(c, q[0])) as Poly;
      }
    }
    return p;
  };
  const unary = (): Poly => {
    if (peek() === "-") {
      next();
      return pNeg(unary());
    }
    if (peek() === "+") {
      next();
      return unary();
    }
    return power();
  };
  const power = (): Poly => {
    const base = atom();
    if (peek() === "^") {
      next();
      const e = next();
      if (!e || !/^\d+$/.test(e)) throw new Error("exp");
      const k = parseInt(e, 10);
      if (k > 12) throw new Error("degree");
      let r = constant(ONE);
      for (let j = 0; j < k; j++) r = pMul(r, base);
      return r;
    }
    return base;
  };
  const atom = (): Poly => {
    const t = next();
    if (t === undefined) throw new Error("syntax");
    if (/^[\d.]/.test(t)) return constant(fromDecimal(t.startsWith(".") ? "0" + t : t));
    if (t === "(") {
      const p = expr();
      if (next() !== ")") throw new Error("syntax");
      return p;
    }
    if (/^[a-z]$/.test(t)) {
      if (t !== v) throw new Error("var");
      return [ZERO, ONE, ZERO];
    }
    throw new Error("syntax");
  };

  const result = expr();
  if (i < toks.length) throw new Error("syntax");
  return result;
}

export const evalPoly = (p: Poly, x: Fr): Fr => add(add(p[0], mul(p[1], x)), mul(p[2], mul(x, x)));

export function fmtPoly(p: Poly, v: string): string {
  const parts: string[] = [];
  const term = (c: Fr, pw: number) => {
    if (isZero(c)) return;
    const abs = fr(Math.abs(c.n), c.d);
    const negative = c.n < 0;
    const vs = pw === 0 ? "" : pw === 1 ? v : `${v}^2`;
    const body = pw === 0 ? fmtFr(abs) : isOne(abs) ? vs : fmtFr(abs) + vs;
    if (parts.length === 0) parts.push((negative ? MINUS : "") + body);
    else parts.push(` ${negative ? MINUS : "+"} ${body}`);
  };
  term(p[2], 2);
  term(p[1], 1);
  term(p[0], 0);
  return parts.length ? parts.join("") : "0";
}
