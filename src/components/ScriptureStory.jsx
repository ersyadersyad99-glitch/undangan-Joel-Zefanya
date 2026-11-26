import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { BookOpen, Anchor, Compass } from 'lucide-react';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

export default function ScriptureStory() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.35'],
  });

  // Scroll-drawn golden voyage route line (PRD Page 4: Voyage Timeline Motion)
  const routeLength = useTransform(scrollYProgress, [0, 1], [0.04, 1]);
  const chartParallaxY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative overflow-hidden bg-navy-900 py-20 sm:py-28 text-ivory-100 nautical-grid-bg"
    >
      {/* Parallax Vintage Nautical Chart Background Overlay */}
      <motion.div
        style={{ y: chartParallaxY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 800 1000"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Vintage rhumb lines radiating from maritime origin */}
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * 22.5 * Math.PI) / 180;
            const x2 = 400 + Math.cos(angle) * 900;
            const y2 = 340 + Math.sin(angle) * 900;
            return (
              <line
                key={i}
                x1="400"
                y1="340"
                x2={x2}
                y2={y2}
                stroke="#C5A059"
                strokeWidth="0.6"
                strokeOpacity="0.45"
                strokeDasharray={i % 2 === 0 ? 'none' : '4 8'}
              />
            );
          })}
          <circle cx="400" cy="340" r="190" stroke="#C5A059" strokeWidth="0.8" strokeOpacity="0.4" />
          <circle cx="400" cy="340" r="340" stroke="#C5A059" strokeWidth="0.6" strokeDasharray="6 8" strokeOpacity="0.3" />
          {/* Subtle latitude / longitude labels */}
          <text x="36" y="88" fill="#C5A059" fillOpacity="0.5" fontSize="11" fontFamily="Cinzel, serif" letterSpacing="3">
            LAT 06°13′24″ S • LON 107°00′12″ E
          </text>
          <text x="530" y="940" fill="#C5A059" fillOpacity="0.5" fontSize="11" fontFamily="Cinzel, serif" letterSpacing="3">
            VOYAGE CHART • 02.12.2026
          </text>
        </svg>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-5xl px-5">
        {/* Scripture Feature Block */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Portrait Card (18.29.44 (2).jpeg — bouquet & sword) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-sm">
              <div className="pointer-events-none absolute -inset-2.5 rounded-2xl border border-gold-500/40" />
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-navy-950 shadow-luxury">
                <img
                  src={WEDDING_DATA.scripture.photo}
                  alt="Joel dan Zefanya dengan buket putih dan pedang pora"
                  style={{ objectPosition: WEDDING_DATA.scripture.objectPosition }}
                  className="h-full w-full object-cover kb-zoom-in-right"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-navy-950/20" />
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-[10px] font-display tracking-[0.25em] uppercase text-gold-300/90">
                  <span>{WEDDING_DATA.scripture.reference}</span>
                  <span>02.12.2026</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Ecclesiastes 3:1 Card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, delay: 0.1 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-navy-800/70 px-4 py-1.5 backdrop-blur-md">
              <BookOpen className="h-3.5 w-3.5 text-gold-400" />
              <span className="font-display text-[10px] uppercase tracking-[0.26em] text-gold-300">
                Firman Tuhan &amp; Doa
              </span>
            </div>

            <blockquote className="mt-6 font-serif text-3xl sm:text-4xl lg:text-[42px] italic font-medium leading-snug text-ivory-50">
              {WEDDING_DATA.scripture.verseEn}
            </blockquote>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ivory-200/80">
              {WEDDING_DATA.scripture.verseId}
            </p>

            <div className="mt-6 flex items-center justify-center lg:justify-start gap-3">
              <span className="h-px w-10 bg-gold-500/70" />
              <span className="font-display text-xs tracking-[0.28em] uppercase text-gold-300">
                {WEDDING_DATA.scripture.reference} ({WEDDING_DATA.scripture.referenceId})
              </span>
            </div>

            <div className="mt-8 rounded-2xl border border-gold-500/25 bg-navy-950/60 p-5 backdrop-blur-md">
              <p className="text-xs sm:text-sm leading-relaxed text-ivory-200/80">
                Tuhan membuat segala sesuatu indah pada waktunya. Kami bersyukur atas penyertaan-Nya
                yang telah mempertemukan, membentuk, dan menuntun kami hingga hari pemberkatan suci ini.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Scroll-Drawn Voyage Timeline */}
        <div className="mt-20 sm:mt-24">
          <div className="text-center">
            <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-300">
              Our Voyage Log
            </p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-ivory-50">
              Rute Pelayaran Kasih
            </h2>
            <AnchorDivider light />
          </div>

          <div className="relative mx-auto mt-12 max-w-3xl">
            {/* Scroll-drawn animated golden navigation route SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-5 top-4 bottom-4 h-[calc(100%-2rem)] w-12 md:left-1/2 md:-translate-x-1/2"
              fill="none"
            >
              {/* Faint dotted chart guide */}
              <path
                d="M60 0 C95 110, 25 210, 60 300 C95 390, 25 490, 60 600"
                stroke="#C5A059"
                strokeOpacity="0.22"
                strokeWidth="2"
                strokeDasharray="5 7"
              />
              {/* Animated gold route drawn by scroll */}
              <motion.path
                d="M60 0 C95 110, 25 210, 60 300 C95 390, 25 490, 60 600"
                stroke="url(#goldRouteGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                style={{ pathLength: routeLength }}
              />
              <defs>
                <linearGradient id="goldRouteGrad" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F3E3BD" />
                  <stop offset="0.5" stopColor="#C5A059" />
                  <stop offset="1" stopColor="#E4C888" />
                </linearGradient>
              </defs>
            </svg>

            <div className="space-y-8 sm:space-y-12">
              {WEDDING_DATA.voyageStory.map((item, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <motion.div
                    key={item.chapter}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.75, delay: idx * 0.08 }}
                    className={`relative flex items-start gap-5 pl-16 md:pl-0 ${
                      isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Waypoint Anchor Node */}
                    <div className="absolute left-7 top-5 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-gold-400 bg-navy-950 text-gold-300 shadow-goldGlow md:left-1/2">
                      {idx === WEDDING_DATA.voyageStory.length - 1 ? (
                        <Anchor className="h-3.5 w-3.5" />
                      ) : (
                        <Compass className="h-3.5 w-3.5" />
                      )}
                    </div>

                    {/* Milestone Card */}
                    <div
                      className={`w-full md:w-[calc(50%-2.5rem)] rounded-2xl border border-gold-500/30 bg-navy-800/65 p-5 sm:p-6 backdrop-blur-md shadow-luxury ${
                        isEven ? 'md:text-right' : 'md:text-left'
                      }`}
                    >
                      <div
                        className={`flex flex-wrap items-center gap-2 text-[10px] font-display uppercase tracking-[0.22em] text-gold-300 ${
                          isEven ? 'md:justify-end' : 'md:justify-start'
                        }`}
                      >
                        <span>{item.chapter}</span>
                        <span className="text-gold-500/60">•</span>
                        <span className="text-ivory-200/70">{item.coordinate}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-ivory-50">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-gold-400/90">
                        {item.year}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-ivory-200/80">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
