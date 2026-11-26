import { motion } from 'framer-motion';
import { Anchor } from 'lucide-react';
import NauticalMotionCanvas from './NauticalMotionCanvas';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

export default function ClosingFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-ivory-100">
      {/* Starlight Sea Closing Motion Section */}
      <div className="relative py-20 sm:py-28">
        {/* Shimmering Gold Starlight Particles resonating with Anya's starry gown */}
        <NauticalMotionCanvas mode="starlight" density={1.2} />

        <div className="relative z-10 mx-auto max-w-3xl px-5 text-center">
          {/* Closing Portrait (18.29.45 (2).jpeg — holding hands facing camera) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.95 }}
            className="relative mx-auto max-w-sm"
          >
            <div className="pointer-events-none absolute -inset-3 rounded-t-[190px] rounded-b-3xl border border-gold-400/45" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-[180px] rounded-b-2xl bg-navy-900 shadow-luxury">
              <img
                src={WEDDING_DATA.closing.photo}
                alt="Joel dan Zefanya saling berpegangan tangan tersenyum"
                style={{ objectPosition: WEDDING_DATA.closing.objectPosition }}
                className="h-full w-full object-cover kb-push-in"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/15" />
              <div className="pointer-events-none absolute bottom-4 inset-x-0 flex justify-center">
                <span className="rounded-full border border-gold-400/50 bg-navy-950/75 px-4 py-1 font-display text-[10px] uppercase tracking-[0.26em] text-gold-300 backdrop-blur-md">
                  02 • 12 • 2026
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.85, delay: 0.1 }}
            className="mt-10"
          >
            <p className="font-display text-[11px] uppercase tracking-[0.32em] text-gold-300">
              Terima Kasih &amp; Tuhan Memberkati
            </p>
            <h2 className="mt-2 font-serif text-4xl sm:text-6xl font-semibold gold-shimmer-text">
              {WEDDING_DATA.closing.headline}
            </h2>
            <AnchorDivider light />
            <p className="mx-auto max-w-xl text-sm sm:text-[15px] leading-relaxed text-ivory-200/80">
              {WEDDING_DATA.closing.message}
            </p>

            <p className="mt-7 font-serif text-3xl sm:text-4xl italic text-ivory-50">
              Joel &amp; Zefanya
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.22em] text-gold-300/85">
              Beserta Keluarga Besar Haumahu &amp; Dien – Lumban Gaol
            </p>
          </motion.div>
        </div>
      </div>

      {/* Gentle Layered Ocean Waves at Footer Base */}
      <div className="relative h-16 sm:h-24 w-full overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-[110%]"
        >
          <path
            d="M0,48 C280,108 540,8 840,56 C1080,96 1280,28 1440,54 L1440,120 L0,120 Z"
            fill="#C5A059"
            fillOpacity="0.16"
            className="animate-wave-reverse"
          />
          <path
            d="M0,66 C260,22 580,104 880,62 C1120,28 1300,82 1440,58 L1440,120 L0,120 Z"
            fill="#0A192F"
            fillOpacity="0.9"
            className="animate-wave-slow"
          />
        </svg>
      </div>

      {/* Brand Credit Bar */}
      <div className="relative z-10 bg-navy-900 pb-36 pt-6 sm:pb-24 text-center border-t border-gold-500/20">
        <div className="mx-auto flex max-w-md flex-col items-center gap-1.5 px-5">
          <Anchor className="h-4 w-4 text-gold-400" />
          <p className="text-xs tracking-wider text-ivory-200/75">
            Crafted with love by{' '}
            <span className="font-semibold text-gold-300">{WEDDING_DATA.brand}</span>
          </p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-ivory-200/45">
            Joel &amp; Zefanya • {WEDDING_DATA.edition}
          </p>
        </div>
      </div>
    </footer>
  );
}
