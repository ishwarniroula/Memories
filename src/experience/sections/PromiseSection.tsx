import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState, type MouseEvent } from "react";
import { sound } from "../sound";
import { sparkleBurst } from "../Cursor";
import { usePrefersReducedMotion } from "../hooks";

const PROMISES = [
  "I promise to choose you — on easy days, hard days, and every day in between.",
  "I promise to listen — not to answer, but to understand.",
  "I promise to keep laughing with you, even when the joke makes no sense.",
  "I promise to hold your hand through every storm you never asked for.",
  "I promise to grow with you, not just beside you.",
  "I promise to say sorry first when it matters, and mean it.",
  "I promise to make ordinary days feel like occasions.",
  "I promise that every 'forever' I say, I will spend trying to keep.",
];

/** Leaf positions along a rough canopy (percent of the scene). */
const LEAVES: Array<[number, number]> = [
  [50, 14], [22, 20], [78, 20], [38, 28], [62, 28], [14, 34], [86, 34], [50, 42],
];

/**
 * Section 6 — Promise tree. A great tree grows as you scroll; every promise is
 * a glowing leaf. Tap a leaf and the promise it keeps is revealed.
 */
export default function PromiseSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end end"] });
  const grow = useTransform(scrollYProgress, [0, 0.7], [0.15, 1]);

  return (
    <section ref={sectionRef} className="relative flex min-h-[190svh] flex-col items-center justify-center overflow-hidden bg-night-deep">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 35%, rgba(70,90,45,0.25), transparent 65%), linear-gradient(180deg, #0e0a12, #120b05)" }} />

      <div className="relative z-10 px-6 pt-16 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold/70">Chapter Six · The Promise Tree</p>
        <h2 className="font-display mt-3 max-w-2xl text-4xl text-parchment text-glow-soft md:text-5xl">
          A tree of promises, grown for you
        </h2>
        <p className="font-body mt-4 max-w-xl text-base text-parchment/60">
          Scroll to help it grow. Then tap a glowing leaf — each one holds a promise I’m keeping.
        </p>
      </div>

      <div className="relative z-10 mt-4 flex h-[560px] w-full max-w-3xl items-center justify-center">
        {/* the tree — grows with scroll */}
        <motion.svg
          viewBox="0 0 400 480"
          className="h-full w-full max-h-[560px] drop-shadow-[0_0_40px_rgba(139,138,95,0.25)]"
          style={{ scale: grow, transformOrigin: "50% 92%" }}
          aria-hidden
        >
          <motion.path
            d="M200 470 C 196 420, 190 380, 192 330 C 196 270, 210 240, 216 200 C 224 150, 210 110, 200 80"
            stroke="#5a4630"
            strokeWidth="26"
            fill="none"
            strokeLinecap="round"
            style={{ scaleY: grow, transformOrigin: "200px 470px" }}
          />
          <motion.path
            d="M216 200 C 260 180, 300 150, 330 120"
            stroke="#5a4630"
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            style={{ scaleX: grow, transformOrigin: "216px 200px" }}
          />
          <motion.path
            d="M192 250 C 150 235, 110 210, 84 175"
            stroke="#5a4630"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            style={{ scaleX: grow, transformOrigin: "192px 250px" }}
          />
          <ellipse cx="200" cy="120" rx="150" ry="90" fill="rgba(70,90,45,0.18)" />
          <ellipse cx="200" cy="150" rx="180" ry="100" fill="rgba(60,80,40,0.12)" />
        </motion.svg>

        {/* glowing leaves — clickable; wrapper owns positioning, motion only scales */}
        {LEAVES.map(([x, y], i) => (
          <LeafButton
            key={i}
            x={x}
            y={y}
            grow={grow}
            share={i / PROMISES.length}
            onPick={(e) => {
              setPicked(i);
              sound.chime();
              sparkleBurst(e.clientX, e.clientY, 10);
            }}
          />
        ))}
      </div>

      {/* revealed promise */}
      {picked !== null && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-light relative z-20 mx-6 mb-16 max-w-lg rounded-xl border border-gold/50 px-7 py-6 text-center"
        >
          <span className="font-display text-[10px] uppercase tracking-[0.28em] text-gold-dark">promise №{picked + 1}</span>
          <p className="font-body mt-2 text-lg italic leading-relaxed text-ink">{PROMISES[picked]}</p>
          <button
            onClick={() => setPicked(null)}
            className="mt-3 font-display text-[10px] uppercase tracking-[0.25em] text-gold-dark underline-offset-4 hover:underline"
          >
            place it back on the tree
          </button>
        </motion.div>
      )}
    </section>
  );
}

/** A single glowing leaf — its own component so the hook call is valid. */
function LeafButton({
  x,
  y,
  grow,
  share,
  onPick,
}: {
  x: number;
  y: number;
  grow: MotionValue<number>;
  share: number;
  onPick: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  const show = useTransform(grow, (v) => Math.min(1, Math.max(0, (v - share * 0.85) * 3)));
  return (
    <div className="absolute" style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }} aria-hidden={show.get() <= 0}>
      <motion.button
        data-hover
        aria-label="Open a promise"
        className="flex h-9 w-9 items-center justify-center rounded-full"
        style={{ opacity: show }}
        onClick={onPick}
        whileHover={{ scale: 1.5 }}
      >
        <span
          className="animate-pulse-glow h-6 w-6 rounded-full"
          style={{ background: "radial-gradient(circle at 35% 30%, #e8d9a0, #c9a24b 60%, #8a6a2f)", boxShadow: "0 0 18px rgba(236,211,148,0.7)" }}
        />
      </motion.button>
    </div>
  );
}
