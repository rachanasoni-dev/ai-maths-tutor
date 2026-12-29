const SYMBOLS = ["∑", "π", "√", "∞", "÷", "×", "+", "=", "%", "x²", "∫", "−", "θ", "≈", "½", "Δ"];

const FLOATERS = SYMBOLS.map((s, i) => ({
  s,
  left: (i * 37 + 7) % 96,
  size: 22 + ((i * 13) % 34),
  dur: 22 + ((i * 7) % 18),
  delay: -((i * 5.3) % 26),
  o: 0.07 + ((i * 3) % 6) * 0.018,
}));

/** Soft aurora blobs + drifting maths symbols behind everything. */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      <div
        className="absolute -left-[12%] -top-[18%] size-[55vmax] rounded-full blur-[90px]"
        style={{ background: "var(--blob-1)", animation: "blob-a 26s ease-in-out infinite" }}
      />
      <div
        className="absolute -bottom-[22%] -right-[10%] size-[52vmax] rounded-full blur-[100px]"
        style={{ background: "var(--blob-2)", animation: "blob-b 30s ease-in-out infinite" }}
      />
      <div
        className="absolute left-[35%] top-[30%] size-[34vmax] rounded-full blur-[110px]"
        style={{ background: "var(--blob-3)", animation: "blob-c 34s ease-in-out infinite" }}
      />
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage: "radial-gradient(var(--line) 1.2px, transparent 1.2px)",
          backgroundSize: "30px 30px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
        }}
      />
      {FLOATERS.map((f, i) => (
        <span
          key={i}
          className="math absolute bottom-0 font-semibold text-primary"
          style={
            {
              left: `${f.left}%`,
              fontSize: f.size,
              ["--o" as string]: f.o,
              opacity: 0,
              animation: `float-up ${f.dur}s linear ${f.delay}s infinite`,
            } as React.CSSProperties
          }
        >
          {f.s}
        </span>
      ))}
    </div>
  );
}
