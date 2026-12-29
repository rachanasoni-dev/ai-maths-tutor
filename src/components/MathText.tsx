import { cn } from "../utils/cn";

/**
 * Renders light-weight maths markup:
 *   [n|d]  -> stacked fraction
 *   ^2     -> superscript
 *   x      -> italic variable (single letters only)
 */
const RE = /(\[[^\]|]+\|[^\]]+\]|\^\{?-?\w+\}?|(?<![A-Za-z])[a-zA-Z](?![A-Za-z]))/g;

export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(RE);
  return (
    <span className={cn("math", className)}>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith("[") && p.includes("|")) {
          const [n, d] = p.slice(1, -1).split("|");
          return (
            <span key={i} className="frac">
              <span className="num">{n}</span>
              <span className="den">{d}</span>
            </span>
          );
        }
        if (p.startsWith("^")) return <sup key={i}>{p.slice(1).replace(/[{}]/g, "")}</sup>;
        if (/^[a-zA-Z]$/.test(p)) return <i key={i}>{p}</i>;
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
}
