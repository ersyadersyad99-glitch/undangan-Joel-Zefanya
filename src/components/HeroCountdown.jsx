import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, MapPin, ChevronDown, Radio } from 'lucide-react';
import NauticalMotionCanvas from './NauticalMotionCanvas';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA, getGoogleCalendarUrl } from '../data/weddingData';

function calculateRemaining(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export default function HeroCountdown({ guestName }) {
  const [timeLeft, setTimeLeft] = useState(() =>
    calculateRemaining(WEDDING_DATA.event.isoStart)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(calculateRemaining(WEDDING_DATA.event.isoStart));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const units = [
    { label: 'Hari', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'Jam', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'Menit', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'Detik', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full flex-col justify-end overflow-hidden bg-navy-900 pt-16 pb-20 text-ivory-100"
    >
      {/* Blended Hero Photo with Slow Zoom-Out Motion */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={WEDDING_DATA.hero.photo}
          alt="Joel Fernando Haumahu & Albiana Zefanya"
          style={{ objectPosition: WEDDING_DATA.hero.objectPosition }}
          className="h-full w-full object-cover kb-zoom-out opacity-70 mix-blend-luminosity sm:mix-blend-normal"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-900/50 to-navy-900" />
      </div>

      {/* Nautical Horizon Motion: Midnight Ocean Swells + Golden Moonlight */}
      <NauticalMotionCanvas mode="ocean" density={1} />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-5 text-center">
        {guestName && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-4 rounded-full border border-gold-500/35 bg-navy-950/60 px-4 py-1 text-xs text-gold-300 backdrop-blur-md"
          >
            Selamat datang, <span className="font-semibold text-ivory-50">{guestName}</span>
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75 }}
          className="font-display text-[11px] sm:text-xs tracking-[0.34em] uppercase text-gold-300"
        >
          Nautical Voyage Edition • Holy Matrimony
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="mt-3 font-serif text-5xl sm:text-7xl font-semibold leading-[0.98] gold-shimmer-text"
        >
          Joel &amp; Zefanya
        </motion.h1>

        <AnchorDivider light />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, delay: 0.2 }}
          className="space-y-1.5"
        >
          <p className="font-serif text-2xl sm:text-3xl italic text-ivory-50">
            {WEDDING_DATA.event.dateDisplay}
          </p>
          <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-ivory-200/80">
            <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
            <span>{WEDDING_DATA.event.venueName} • Bekasi Utara</span>
          </p>
        </motion.div>

        {/* Real-Time Nautical Chronometer Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-8 w-full max-w-md"
        >
          <p className="mb-3 text-[11px] uppercase tracking-[0.26em] text-gold-300/85">
            {timeLeft.isPast
              ? 'Hari Bahagia Telah Tiba'
              : 'Menuju Hari Pemberkatan'}
          </p>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
            {units.map((u) => (
              <div
                key={u.label}
                className="relative overflow-hidden rounded-2xl border border-gold-500/35 bg-navy-950/75 px-2 py-3.5 sm:py-4 backdrop-blur-md shadow-luxury"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-300/60 to-transparent" />
                <span className="block font-serif text-3xl sm:text-4xl font-semibold text-gold-300 tabular-nums leading-none">
                  {u.value}
                </span>
                <span className="mt-1.5 block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-ivory-200/75">
                  {u.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Save to Google Calendar & Live Streaming Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, delay: 0.4 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href={getGoogleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-gold-500/15 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200 backdrop-blur-md transition hover:bg-gold-500 hover:text-navy-950"
          >
            <CalendarPlus className="h-4 w-4" />
            Simpan ke Google Calendar
          </a>

          <a
            href={WEDDING_DATA.event.liveStreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-red-400/50 bg-red-600/20 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory-50 backdrop-blur-md transition hover:bg-red-600 hover:border-red-400"
          >
            <Radio className="h-4 w-4 text-red-400" />
            Live Streaming
          </a>
        </motion.div>

        {/* Scroll Cue */}
        <motion.a
          href="#couple"
          aria-label="Gulir ke Profil Mempelai"
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-10 inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.26em] text-ivory-200/60 hover:text-gold-300 transition-colors"
        >
          <span>Scroll untuk Berlayar</span>
          <ChevronDown className="h-4 w-4 text-gold-400" />
        </motion.a>
      </div>
    </section>
  );
}
