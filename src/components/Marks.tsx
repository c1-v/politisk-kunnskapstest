/**
 * Hand-drawn pen marks, rendered as SVG with deliberately imperfect paths so
 * they read as drawn by a person rather than generated. Each can animate its
 * stroke on first paint via the `.draw` class (disabled under reduced-motion).
 *
 * Colours come from CSS variables so the marks stay on-palette everywhere.
 */

interface DrawProps {
  /** Animate the stroke drawing itself in. */
  animate?: boolean;
  className?: string;
}

/**
 * A loose underline that wobbles like a marker pulled under a word. It is sized
 * to fill the small padding gap its parent reserves below the text, so it always
 * sits cleanly beneath the word rather than across it.
 */
export function HandUnderline({
  animate = true,
  color = "var(--vermilion)",
  className = "",
}: DrawProps & { color?: string }) {
  return (
    <svg
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <path
        d="M4 9 C 60 5, 120 13, 182 8 S 268 6, 296 11"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        className={animate ? "draw" : ""}
        style={{ ["--len" as string]: 320 }}
      />
    </svg>
  );
}

/**
 * An ellipse scribbled around something, the way you'd ring an answer on a
 * printout. Absolutely positioned to sit over its target; the `loose` variant
 * leaves a generous margin for large figures like the final score.
 */
export function HandCircle({
  animate = true,
  className = "",
  loose = false,
}: DrawProps & { loose?: boolean }) {
  const box = loose
    ? { inset: "-30% -14%", width: "128%", height: "160%" }
    : { inset: "-14% -5%", width: "110%", height: "128%" };
  return (
    <svg
      viewBox="0 0 320 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", ...box, pointerEvents: "none" }}
    >
      <path
        d="M40 22 C 130 6, 270 8, 300 46 C 314 78, 230 108, 140 106 C 54 104, 8 86, 12 56 C 16 30, 96 14, 196 18"
        fill="none"
        stroke="var(--vermilion)"
        strokeWidth="3"
        strokeLinecap="round"
        className={animate ? "draw" : ""}
        style={{ ["--len" as string]: 900 }}
      />
    </svg>
  );
}

/** A quick tick, for a chosen ballot box. */
export function HandCheck({
  color = "var(--ink)",
  className = "",
  animate = true,
}: DrawProps & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M4 13 C 7 15, 9 18, 10 21 C 13 13, 17 6, 22 2"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animate ? "draw" : ""}
        style={{ ["--len" as string]: 48 }}
      />
    </svg>
  );
}

/** A scratched-out cross, for the answer you got wrong. */
export function HandCross({ className = "", animate = true }: DrawProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M4 5 C 9 10, 15 16, 20 20"
        fill="none"
        stroke="var(--incorrect)"
        strokeWidth="3"
        strokeLinecap="round"
        className={animate ? "draw" : ""}
        style={{ ["--len" as string]: 30 }}
      />
      <path
        d="M20 5 C 15 10, 9 16, 4 20"
        fill="none"
        stroke="var(--incorrect)"
        strokeWidth="3"
        strokeLinecap="round"
        className={animate ? "draw draw-delay" : ""}
        style={{ ["--len" as string]: 30 }}
      />
    </svg>
  );
}

/** A hand-ruled box, optionally inked in (used for ballot/option markers). */
export function BallotBox({
  state,
}: {
  state: "empty" | "checked" | "correct" | "wrong";
}) {
  const stroke =
    state === "correct"
      ? "var(--correct)"
      : state === "wrong"
        ? "var(--incorrect)"
        : "var(--ink)";
  return (
    <span
      style={{ position: "relative", display: "inline-block", width: 26, height: 26 }}
    >
      <svg viewBox="0 0 26 26" aria-hidden="true" style={{ display: "block" }}>
        {/* a square drawn in one wobbly stroke */}
        <path
          d="M3 4 C 9 2.5, 18 3, 23 3.5 C 22.5 9, 23 18, 22.5 23 C 17 22, 8 22.5, 3 22 C 3.5 17, 2.5 9, 3 4 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {state === "checked" && (
        <span style={{ position: "absolute", inset: 1 }}>
          <HandCheck animate />
        </span>
      )}
      {state === "correct" && (
        <span style={{ position: "absolute", inset: 1 }}>
          <HandCheck color="var(--correct)" animate />
        </span>
      )}
      {state === "wrong" && (
        <span style={{ position: "absolute", inset: 2 }}>
          <HandCross animate />
        </span>
      )}
    </span>
  );
}

/** A crooked rubber stamp, a letterpress kicker for mastheads and corners. */
export function Stamp({
  children,
  rotate = -5,
  className = "",
}: {
  children: React.ReactNode;
  rotate?: number;
  className?: string;
}) {
  return (
    <span
      className={`stamp inline-flex items-center gap-2 border-2 border-vermilion px-3 py-1 text-vermilion ${className}`}
      style={{
        ["--rot" as string]: `${rotate}deg`,
        transform: `rotate(${rotate}deg)`,
        borderRadius: 4,
        fontFamily: '"Fraunces", serif',
        fontWeight: 600,
        fontSize: 11,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        boxShadow: "inset 0 0 0 1px rgba(214,67,31,0.25)",
      }}
    >
      {children}
    </span>
  );
}
