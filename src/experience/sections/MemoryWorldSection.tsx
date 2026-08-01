import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { usePointerLerp, usePrefersReducedMotion } from "../hooks";
import { sound } from "../sound";

interface Island {
  quote: string;
  caption: string;
  where: string;
  tintA: string;
  tintB: string;
  rot: number;
  photo: string;
}

/** Eight frames of us — kept like pressed flowers. Photos load from /memories/photo-1…8. */
const ISLANDS: Island[] = [
  { quote: "Same caps, same chains, same heartbeat — even when the miles said we were apart.", caption: "our secret-agent era", where: "from my side of the screen", tintA: "#e8c87855", tintB: "#a6453a44", rot: -2.6, photo: "photo-1" },
  { quote: "Every video call ends with this. Every time, I forget what I was about to say.", caption: "still my favourite wave", where: "caught mid-goodbye", tintA: "#c9a24b55", tintB: "#8b8a5f44", rot: 2.2, photo: "photo-2" },
  { quote: "Arm in arm, magenta against white — the day the distance forgot to exist.", caption: "the day the world felt small", where: "before the train back", tintA: "#c97b6455", tintB: "#8a6a2f44", rot: -1.4, photo: "photo-3" },
  { quote: "On the nights the phone feels heavy, this is the frame I open. I can still feel it.", caption: "evidence of forever", where: "a thousand km from here", tintA: "#c9a24b55", tintB: "#a6453a44", rot: 2.8, photo: "photo-4" },
  { quote: "You put your whole head on my shoulder — I decided to carry it anywhere, even across borders.", caption: "home, in one frame", where: "somewhere quiet", tintA: "#8b8a5f55", tintB: "#c9a24b44", rot: -2.2, photo: "photo-5" },
  { quote: "You tied that band around my wrist, and I've kept it closer than the distance ever was.", caption: "bound, beautifully", where: "you laughing, me speechless", tintA: "#a6453a55", tintB: "#8b8a5f44", rot: 1.8, photo: "photo-6" },
  { quote: "Some hugs deserve film. This one deserved a museum — it's lived in my chest since.", caption: "our favourite frame", where: "by the window that held us", tintA: "#8a6a2f55", tintB: "#2b1c0e44", rot: -2.4, photo: "photo-7" },
  { quote: "Duckface and a tongue. We were idiots, and we were in love — in that order, forever.", caption: "certified goofballs", where: "the table we talked till close", tintA: "#c97b6455", tintB: "#c9a24b44", rot: 1.2, photo: "photo-8" },
];

const PHOTO_EXTS = ["jpg", "jpeg", "png", "webp"];

/**
 * Section 5 — The memory world. Eight photo-first polaroids of us, spread
 * across the miles. Hover leans them toward you; photos pop into frame the
 * moment they're dropped into /memories/.
 */
export default function MemoryWorldSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointer = usePointerLerp(0.06);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section ref={sectionRef} className="relative flex min-h-[200svh] flex-col items-center justify-center overflow-hidden bg-night">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 30%, rgba(90,70,120,0.18), transparent 65%), linear-gradient(180deg, #120b05, #150d08 60%, #0e0a12)",
        }}
      />
      <div className="absolute left-[8%] top-[18%] h-64 w-64 rounded-full opacity-20 blur-3xl animate-pulse-glow" style={{ background: "radial-gradient(circle, #8b8a5f, transparent 70%)" }} />
      <div className="absolute right-[10%] bottom-[22%] h-72 w-72 rounded-full opacity-20 blur-3xl animate-pulse-glow" style={{ background: "radial-gradient(circle, #a6453a, transparent 70%)", animationDelay: "1.4s" }} />

      <motion.div style={{ y }} className="relative z-10 flex flex-col items-center px-6 pt-16 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold/70">Chapter Five · The Memory World</p>
        <h2 className="font-display mt-3 max-w-2xl text-4xl text-parchment text-glow-soft md:text-5xl">
          Islands of us, spread across the miles
        </h2>
        <p className="font-body mt-4 max-w-xl text-base text-parchment/60">
          Some were taken from the other side of a screen. All of them were taken with my whole heart.
        </p>
      </motion.div>

      <div className="relative z-10 mt-12 grid w-full max-w-6xl grid-cols-2 gap-5 px-4 sm:grid-cols-3 sm:gap-7 lg:grid-cols-4">
        {ISLANDS.map((isl, i) => (
          <motion.figure
            key={isl.photo}
            initial={reduced ? false : { opacity: 0, y: 80 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: (i % 4) * 0.12, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -16, rotate: 0, scale: 1.04 }}
            onHoverStart={() => sound.chime()}
            style={{ rotate: isl.rot + (pointer.x - 0.5) * 4 }}
            className="glass-light animate-floaty rounded-xl p-2.5 pb-4"
          >
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-lg border border-gold-dark/30"
              style={{ background: `linear-gradient(150deg, ${isl.tintA}, ${isl.tintB})` }}
            >
              <PolaroidPhoto base={isl.photo} alt={isl.caption} />
              <span className="absolute bottom-2 right-2.5 rounded-full bg-night/50 px-2 py-0.5 font-display text-[9px] uppercase tracking-[0.2em] text-parchment/85 backdrop-blur-sm">
                №{i + 1}
              </span>
            </div>
            <figcaption className="px-1 pt-3 text-center">
              <blockquote className="font-body text-sm italic leading-relaxed text-ink-soft">{isl.quote}</blockquote>
              <div className="hairline-gold my-2.5" style={{ background: "linear-gradient(90deg, transparent, rgba(138,106,47,0.6), transparent)" }} />
              <p className="font-display text-[10px] uppercase tracking-[0.26em] text-gold-dark">{isl.caption}</p>
              <p className="font-body mt-1 text-[11px] italic text-ink-soft/80">{isl.where}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4, duration: 1 }}
        className="relative z-10 mt-16 max-w-xl px-6 pb-16 text-center font-hand text-3xl text-rose-soft"
      >
        “Miles apart in distance, never in story.”
      </motion.p>
    </section>
  );
}

/** Tries jpg → jpeg → png → webp; shows a vintage "developing" frame while missing. */
function PolaroidPhoto({ base, alt }: { base: string; alt: string }) {
  const [idx, setIdx] = useState(0);
  const done = idx >= PHOTO_EXTS.length;
  if (done) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <span className="text-4xl text-gold-bright/80" aria-hidden>✦</span>
        <span className="font-display px-4 text-[10px] uppercase tracking-[0.25em] text-parchment/70">
          a frame, waiting to be developed
        </span>
      </div>
    );
  }
  return (
    <img
      src={`/memories/${base}.${PHOTO_EXTS[idx]}`}
      alt={alt}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out"
      onError={() => setIdx((v) => v + 1)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.transform = `scale(1.1) translate(${px * -14}px, ${py * -14}px)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1) translate(0,0)";
      }}
    />
  );
}
