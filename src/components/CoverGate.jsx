import { motion } from 'framer-motion';
import { MailOpen, Compass, Volume2, VolumeX } from 'lucide-react';
import NauticalMotionCanvas from './NauticalMotionCanvas';
import { WEDDING_DATA } from '../data/weddingData';

export default function CoverGate({ guestName, onOpen, isMusicPlaying, onToggleAudio }) {
  const displayGuest = guestName || 'Bapak / Ibu / Saudara/i';

  return (
    <motion.section
      key="cover-gate"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: '-8%',
        transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
      }}
      className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-navy-950 text-ivory-100"
    >
      {/* Background Cinematic Photo-to-Video Motion */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={WEDDING_DATA.cover.photo}
          alt="Joel dan Anya"
          style={{ objectPosition: WEDDING_DATA.cover.objectPosition }}
          className="h-full w-full object-cover kb-push-in opacity-85"
        />
        {/* Luxury vignette & navy contrast gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-950/25 to-navy-950/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/65 via-transparent to-navy-950/35" />
      </div>

      {/* Golden Stardust + Moonlight Water Ripple Canvas */}
      <NauticalMotionCanvas mode="cover" density={1.1} />

      {/* Subtle gold inner framing border */}
      <div className="pointer-events-none absolute inset-3 sm:inset-5 rounded-2xl border border-gold-500/25" />

      {/* Top Monogram Crest & Front Page Audio Toggle */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15 }}
        className="relative z-10 flex flex-col items-center pt-8 sm:pt-11 text-center px-6"
      >
        <div className="flex items-center gap-2 rounded-full border border-gold-500/40 bg-navy-950/55 px-4 py-1.5 backdrop-blur-md">
          <Compass className="h-3.5 w-3.5 text-gold-400" />
          <span className="font-display text-[10px] tracking-[0.28em] uppercase text-gold-300">
            The Wedding Invitation
          </span>
        </div>

        <p className="mt-3 font-display text-xs tracking-[0.35em] text-ivory-200/80 uppercase">
          {WEDDING_DATA.event.dateNumeric}
        </p>

        {/* Centered Front Page Audio Control Pill (Zero overlap on all viewports) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleAudio?.();
          }}
          aria-label={isMusicPlaying ? 'Matikan musik halaman depan' : 'Putar musik halaman depan'}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-950/75 px-3.5 py-1.5 text-[11px] font-medium text-gold-200 backdrop-blur-md shadow-luxury transition hover:border-gold-300 hover:bg-navy-900"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isMusicPlaying ? 'bg-gold-400 animate-pulse' : 'bg-ivory-200/35'
            }`}
          />
          <span className="tracking-wide">
            {isMusicPlaying ? `${WEDDING_DATA.music.title} • Intro` : 'Putar Musik'}
          </span>
          {isMusicPlaying ? (
            <Volume2 className="h-3.5 w-3.5 text-gold-300" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-ivory-200/70" />
          )}
        </button>
      </motion.div>

      {/* Bottom Luxury Gate Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="relative z-10 mx-auto w-full max-w-md px-6 pb-10 sm:pb-12 text-center"
      >
        <p className="font-serif italic text-gold-300 text-lg sm:text-xl tracking-wide">
          Holy Matrimony of
        </p>
        <h1 className="mt-1 font-serif text-5xl sm:text-6xl font-semibold tracking-tight gold-shimmer-text leading-none">
          Joel &amp; Anya
        </h1>
        <p className="mt-2 text-xs tracking-[0.24em] uppercase text-ivory-200/75">
          {WEDDING_DATA.event.dateDisplay}
        </p>

        {/* Personalized Guest Card */}
        <div className="mt-6 rounded-2xl border border-gold-500/35 bg-navy-900/70 px-5 py-4 backdrop-blur-xl shadow-luxury">
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold-300/90">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-medium text-ivory-50 break-words">
            {displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-ivory-200/65">
            Dengan penuh sukacita, kami mengundang Anda menghadiri pemberkatan pernikahan kami.
          </p>
        </div>

        {/* Open Invitation CTA */}
        <motion.button
          type="button"
          onClick={onOpen}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="mt-6 inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-8 py-3.5 text-sm font-semibold tracking-[0.14em] uppercase text-navy-950 shadow-[0_12px_34px_rgba(197,160,89,0.42)] transition hover:brightness-110"
        >
          <MailOpen className="h-4 w-4" />
          Buka Undangan
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
