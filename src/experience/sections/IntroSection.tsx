import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCanvas, usePrefersReducedMotion } from "../hooks";
import { sound } from "../sound";
import { heartPath } from "../Particles";
import { scrollToY } from "../Cursor";

/**
 * Section 1 — Cinematic intro. A starfield with a heart nebula that slowly
 * forms, then bursts into particles while the opening lines fade in.
 */
export default function IntroSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [burst, setBurst] = useState(false);
  const [line, setLine] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  // Intro choreography (timed, like a film)
  useEffect(() => {
    if (reduced) {
      setLine(3);
      return;
    }
    const timers = [
      setTimeout(() => setLine(1), 2200),
      setTimeout(() => sound.heartbeat(), 1600),
      setTimeout(() => setLine(2), 5200),
      setTimeout(() => sound.heartbeat(), 5000),
      setTimeout(() => setLine(3), 8600),
      setTimeout(() => sound.arpeggio(5, 0.22, 0.5), 9000),
      setTimeout(() => {
        setBurst(true);
        sound.arpeggio(6, 0.14, 1);
        sound.chime();
      }, 12200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  // Starfield + forming heart, drawn on canvas
  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    // stars
    for (let i = 0; i < 130; i++) {
      const seed = i * 137.5;
      const x = (Math.sin(seed) * 0.5 + 0.5) * w;
      const y = (Math.cos(seed * 1.7) * 0.5 + 0.5) * h;
      const tw = 0.5 + 0.5 * Math.sin(t * (0.6 + (i % 5) * 0.2) + seed);
      ctx.globalAlpha = 0.25 + tw * 0.5;
      ctx.fillStyle = "#e6d6b4";
      ctx.beginPath();
      ctx.arc(x, y, 0.6 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // forming heart nebula
    if (!burst) {
      const cx = w / 2;
      const cy = h / 2 - 30;
      const form = Math.min(1, Math.max(0, (t - 0.8) / 8));
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.4);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 90; i++) {
        const seed = i * 7.3;
        const a = seed;
        const spread = (0.16 + (i % 5) * 0.03) * (1 - form * 0.55);
        const px = cx + Math.cos(a) * spread * w * 0.32;
        const py = cy + Math.sin(a) * spread * w * 0.3;
        const glow = form * pulse * (0.35 + ((i * 31) % 40) / 100);
        if (glow < 0.02) continue;
        const g = ctx.createRadialGradient(px, py, 0, px, py, 14);
        g.addColorStop(0, "rgba(236,211,148," + glow + ")");
        g.addColorStop(0.5, "rgba(201,162,75," + glow * 0.5 + ")");
        g.addColorStop(1, "rgba(201,162,75,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // heart outline
      ctx.globalAlpha = form * pulse * 0.9;
      ctx.strokeStyle = "#ecd394";
      ctx.lineWidth = 1.6;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(form * 0.9 + 0.05, form * 0.9 + 0.05);
      heartPath(ctx, 34);
      ctx.stroke();
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    } else {
      // explosion
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 260; i++) {
        const seed = i * 12.9898;
        const a = seed;
        const speed = 40 + ((i * 37) % 220);
        const dist = ((t - 12.2) * speed) % (w * 0.9);
        const px = w / 2 + Math.cos(a) * dist;
        const py = h / 2 - 30 + Math.sin(a) * dist * 0.8;
        const fade = Math.max(0, 1 - dist / (w * 0.9));
        const g = ctx.createRadialGradient(px, py, 0, px, py, 6);
        g.addColorStop(0, "rgba(236,211,148," + fade * 0.8 + ")");
        g.addColorStop(1, "rgba(201,162,75,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  };
  const canvasRef = useCanvas(draw, { dpr: 1.5, reduced });

  return (
    <section ref={sectionRef} className="relative flex h-[130svh] items-center justify-center overflow-hidden bg-night">
      {/* backdrop gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 38%, rgba(120,80,35,0.35), transparent 60%), radial-gradient(ellipse 120% 90% at 50% 110%, rgba(10,6,2,0.9), transparent 70%), linear-gradient(180deg, #1a1008, #120b05)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* copy */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 flex flex-col items-center px-6 text-center"
      >
        <motion.p
          initial={reduced ? false : { opacity: 0, letterSpacing: "0.4em" }}
          animate={line >= 1 ? { opacity: 1, letterSpacing: "0.22em" } : {}}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="font-display text-sm uppercase tracking-[0.22em] text-gold-bright/80 md:text-base"
        >
          Chapter One · The Universe
        </motion.p>

        <h1 className="font-display mt-6 max-w-4xl text-4xl leading-tight text-parchment md:text-6xl">
          {line >= 2 && (
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1 }}
            >
              “Every love story is beautiful…”
            </motion.span>
          )}
          <br />
          {line >= 3 && (
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1 }}
              className="text-gold-bright text-glow-soft"
            >
              …but ours is my favorite.
            </motion.span>
          )}
        </h1>

        {line >= 3 && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="font-hand mt-8 text-4xl text-rose-soft md:text-6xl"
          >
            Happy Girlfriend’s Day, Smarika ❤
          </motion.p>
        )}

        <motion.button
          data-magnetic
          initial={line >= 3 ? { opacity: 0 } : { opacity: 0.001 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          onClick={() => scrollToY(window.innerHeight * 1.3)}
          className="group mt-14 rounded-full border border-gold/50 bg-gold/10 px-8 py-3 font-display text-sm uppercase tracking-[0.24em] text-gold-bright backdrop-blur-sm transition-colors duration-300 hover:border-gold hover:bg-gold/20"
        >
          Begin the journey
          <span className="ml-3 inline-block transition-transform duration-300 group-hover:translate-y-1">↓</span>
        </motion.button>
      </motion.div>

      {/* scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: line >= 3 ? 0.7 : 0 }}
        transition={{ delay: 2.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-parchment/50"
      >
        scroll to explore
      </motion.div>
    </section>
  );
}
