import { motion } from "framer-motion";
import { Volume2, VolumeX, Sparkles, ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import Cursor, { scrollToY } from "../experience/Cursor";
import EasterEggs from "../experience/EasterEggs";
import { motionPref, usePrefersReducedMotion, useScrollProgress } from "../experience/hooks";
import { sound } from "../experience/sound";
import IntroSection from "../experience/sections/IntroSection";
import GalaxySection from "../experience/sections/GalaxySection";
import TimelineSection from "../experience/sections/TimelineSection";
import EnvelopeSection from "../experience/sections/EnvelopeSection";
import GardenSection from "../experience/sections/GardenSection";
import PromiseSection from "../experience/sections/PromiseSection";
import HeartUniverseSection from "../experience/sections/HeartUniverseSection";
import FinaleSection from "../experience/sections/FinaleSection";

export default function Landing() {
  const reduced = usePrefersReducedMotion();
  const progress = useScrollProgress();
  const [muted, setMuted] = useState(false);
  const [motionOn, setMotionOn] = useState(!motionPref.reduced && !reduced);

  // Start the sound engine on interaction — and keep kicking on every gesture
  // so the uploaded song reliably starts once the browser allows audio.
  useEffect(() => {
    const kick = () => {
      sound.init();
    };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
  }, []);

  // honour the OS preference for motion on first load
  useEffect(() => {
    if (reduced) {
      motionPref.set(true);
      document.documentElement.classList.add("force-reduced-motion");
    }
  }, [reduced]);

  const toggleSound = () => {
    sound.init();
    setMuted(sound.toggle());
  };

  const toggleMotion = () => {
    const next = !motionPref.reduced;
    motionPref.set(next);
    document.documentElement.classList.toggle("force-reduced-motion", next);
    setMotionOn(!next);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-screen bg-night text-parchment"
    >
      {/* film grain + vignette over everything */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[55] opacity-[0.08] mix-blend-overlay" />
      <div aria-hidden className="vignette pointer-events-none fixed inset-0 z-[54]" />

      {/* top progress bar */}
      <div className="fixed inset-x-0 top-0 z-[90] h-[3px] bg-gold-dark/20">
        <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-bright transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>

      {/* the chapters */}
      <div className="relative">
        <IntroSection />
        <GalaxySection />
        <TimelineSection />
        <EnvelopeSection />
        <GardenSection />
        <PromiseSection />
        <HeartUniverseSection />
        <FinaleSection />
      </div>

      {/* footer credit */}
      <footer className="relative z-10 flex flex-col items-center gap-2 bg-night-deep px-6 py-10 text-center">
        <span className="font-hand text-3xl text-rose-soft">with love, from Ishwar</span>
        <p className="font-display text-[10px] uppercase tracking-[0.3em] text-gold/60">
          for Smarika · Girlfriend’s Day · sealed in an envelope of stars
        </p>
        <p className="font-body text-xs text-parchment/40">psst — try the konami code ↑↑↓↓←→←→ B A, or type “i love you”.</p>
      </footer>

      {/* control cluster */}
      <div className="fixed bottom-5 right-5 z-[92] flex flex-col gap-2">
        <button
          onClick={toggleSound}
          aria-label={muted ? "Unmute ambient sounds" : "Mute ambient sounds"}
          data-magnetic
          className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-night/60 text-gold-bright backdrop-blur-md transition-colors hover:border-gold hover:bg-gold/20"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          onClick={toggleMotion}
          aria-label="Toggle reduced motion"
          data-magnetic
          className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-night/60 text-gold-bright backdrop-blur-md transition-colors hover:border-gold hover:bg-gold/20"
        >
          <Sparkles className={`h-4 w-4 ${motionOn ? "" : "opacity-40"}`} />
        </button>
        <button
          onClick={() => scrollToY(0)}
          aria-label="Back to the beginning"
          data-magnetic
          className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-night/60 text-gold-bright backdrop-blur-md transition-colors hover:border-gold hover:bg-gold/20"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>

      <Cursor />
      <EasterEggs />
    </motion.main>
  );
}
