import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { sound } from "../sound";
import { sparkleBurst } from "../Cursor";
import { usePrefersReducedMotion } from "../hooks";

const MOMENTS = [
  { year: "Chapter I", text: "The moment the universe quietly rearranged itself. You walked in, and every star I knew suddenly had a new center.", icon: "✦", photo: "/assets/Snapchat-166216918.jpg" },
  { year: "Chapter II", text: "A smile I still keep in my pocket — the one I reach for on the quiet nights, when the phone rings and it's you.", icon: "❀", photo: "/assets/IMG_20260711_201936_343__1_.jpg" },
  { year: "Chapter III", text: "When your laugh first happened, I understood that some sounds are actually places. I wanted to live there forever.", icon: "♫", photo: "/assets/IMG_20251212_213959_210_1_.jpg" },
  { year: "Chapter IV", text: "The first place I ever felt like home. I didn't know then that 'home' was about to become two cities, connected by a phone line.", icon: "☾", photo: "/assets/IMG_20260124_184409_890.jpg" },
  { year: "Chapter V", text: "Time didn't stop that evening. It simply started over — and it's been counting the miles between us ever since.", icon: "❦", photo: "/assets/IMG_20250401_132954_411.jpg" },
  { year: "Chapter VI", text: "Every ordinary day, kept like treasure: the walks, the talks, the video calls we 'ended' five times because neither of us could hang up.", icon: "✧", photo: "/assets/IMG_20250329_192737_996.jpg" },
  { year: "Chapter VII", text: "The cities we'll wander, the mornings we'll share, and the last 'goodnight' that finally means we're in the same room.", icon: "☁", photo: "/assets/20250512_133641_1_.jpg" },
  { year: "Chapter VIII", text: "Every 'forever' I have ever said or will ever say — I mean it with you. Even from a thousand kilometres away.", icon: "♥", photo: "/assets/20250203_104227.jpg" },
];

/**
 * Section 3 — The story of us. A horizontal, scroll-driven journey of
 * photo-first cards: your pictures on top, no titles, and a memory that
 * unfolds beneath each one.
 */
export default function TimelineSection() {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({ target: trackRef });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-72%"]);
  const chapterOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0.35]);

  return (
    <section ref={trackRef} className="relative h-[360svh] bg-parchment-deep">
      {/* aged paper backdrop */}
      <div className="paper-texture absolute inset-0" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #e4d3ac, #d8c49a 40%, #e4d3ac)" }} />
      <Dust />

      <div className="sticky-chapter z-10 flex flex-col overflow-hidden">
        <motion.header style={{ opacity: chapterOpacity }} className="pointer-events-none mt-12 flex flex-col items-center px-6 text-center text-ink">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold-dark">Chapter Three · The Story of Us</p>
          <h2 className="font-display mt-3 text-4xl font-semibold text-ink md:text-6xl">Us, in frames</h2>
          <p className="font-body mt-3 max-w-xl text-base text-ink-soft">
            Eight chapters. One love. And a few thousand kilometres that never stood a chance.
          </p>
        </motion.header>

        <motion.div
          style={{ x: reduced ? undefined : x }}
          className="mt-10 flex w-max items-stretch gap-8 px-[8vw] pb-16 will-change-transform"
        >
          {MOMENTS.map((m, i) => (
            <motion.article
              key={m.photo}
              whileHover={reduced ? undefined : { y: -12 }}
              onHoverStart={() => sound.chime()}
              onMouseMove={(e) => {
                if (i % 2 === 0 && !reduced) sparkleBurst(e.clientX, e.clientY, 4);
              }}
              onClick={() => {
                setOpen(open === i ? null : i);
                sound.rustle(0.5);
              }}
              tabIndex={0}
              role="button"
              aria-expanded={open === i}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpen(open === i ? null : i);
                }
              }}
              className="glass-light relative w-[78vw] cursor-pointer rounded-2xl p-3 pb-6 transition-shadow duration-500 hover:shadow-[0_40px_90px_-30px_rgba(43,28,14,0.6)] sm:w-[400px]"
              style={{ rotate: `${i % 3 === 0 ? -1.2 : i % 3 === 1 ? 1 : -0.4}deg` }}
            >
              {/* photo on top */}
              <div
                className="relative aspect-[4/5] overflow-hidden rounded-xl border border-gold-dark/30"
                style={{ background: `linear-gradient(150deg, rgba(201,162,75,0.35), rgba(138,106,47,0.12))` }}
              >
                <CardPhoto src={m.photo} alt={`${m.year}`} />
                <span className="absolute bottom-2 right-2.5 rounded-full bg-night/55 px-2 py-0.5 font-display text-[9px] uppercase tracking-[0.2em] text-parchment/90 backdrop-blur-sm">
                  {m.icon} {m.year}
                </span>
              </div>

              {/* no title — the memory text unfolds instead */}
              <div className="px-2 pt-3 text-center">
                <p className={`font-body text-base italic leading-relaxed text-ink-soft transition-all duration-500 ${open === i ? "opacity-100" : "max-h-0 overflow-hidden opacity-0"}`}>
                  {m.text}
                </p>
                <p className={`font-body mt-2 text-xs text-gold-dark transition-opacity duration-500 ${open === i ? "opacity-0" : "opacity-100"}`}>
                  tap to open this memory ✦
                </p>
              </div>
            </motion.article>
          ))}

          {/* end cap */}
          <div className="flex w-[60vw] shrink-0 flex-col items-center justify-center text-center text-ink">
            <span className="font-hand text-5xl text-rose">and so many more…</span>
            <p className="font-body mt-4 text-base text-ink-soft">
              The best chapters are still unwritten — and the distance can't reach them.
            </p>
          </div>
        </motion.div>

        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-ink/40">
          scroll ← the story continues →
        </div>
      </div>
    </section>
  );
}

/** Your uploaded photo, with a graceful "developing" frame if it's ever missing. */
function CardPhoto({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <span className="text-4xl text-gold-bright/80" aria-hidden>✦</span>
        <span className="font-display px-4 text-[10px] uppercase tracking-[0.25em] text-ink-soft">
          a frame, waiting to be developed
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out"
      onError={() => setFailed(true)}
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

/** Static vintage dust for the parchment. */
function Dust() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-40"
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 30%, rgba(138,106,47,0.5) 1px, transparent 1px), radial-gradient(circle at 70% 60%, rgba(138,106,47,0.4) 1px, transparent 1px)",
        backgroundSize: "220px 220px",
      }}
    />
  );
}
