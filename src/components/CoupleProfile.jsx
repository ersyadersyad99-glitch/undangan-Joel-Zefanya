import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { AnchorDivider, CompassRose } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

function PortraitArchCard({ person, align = 'left', delay = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col items-center text-center"
    >
      {/* Arched Luxury Frame */}
      <div className="relative w-full max-w-[300px] sm:max-w-[320px]">
        {/* Outer gold filigree arch border */}
        <div className="pointer-events-none absolute -inset-2.5 rounded-t-[170px] rounded-b-2xl border border-gold-500/45 transition-colors duration-500 group-hover:border-gold-500/80" />
        <div className="pointer-events-none absolute -inset-1 rounded-t-[162px] rounded-b-xl border border-navy-900/10" />

        {/* Portrait viewport with cinematic Ken Burns motion */}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[158px] rounded-b-xl bg-navy-900 shadow-cardIvory">
          <img
            src={person.photo}
            alt={person.fullName}
            style={{ objectPosition: person.objectPosition }}
            className={`h-full w-full object-cover kb-portrait-float ${
              person.nickName === 'Anya' ? 'scale-[1.07]' : 'scale-[1.03]'
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />

          {/* Role ribbon at bottom inside arch */}
          <span className="absolute bottom-3.5 left-1/2 -translate-x-1/2 rounded-full border border-gold-400/50 bg-navy-950/75 px-4 py-1 font-display text-[10px] uppercase tracking-[0.28em] text-gold-300 backdrop-blur-md">
            {person.role}
          </span>
        </div>
      </div>

      {/* Name & Family Lineage */}
      <div className="mt-7 max-w-xs px-2">
        <h3 className="font-serif text-3xl sm:text-[34px] font-semibold text-navy-900 leading-tight">
          {person.fullName}
        </h3>

        <div className="mx-auto my-3 h-px w-16 bg-gradient-to-r from-transparent via-gold-500 to-transparent" />

        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-700">
          {person.parentsLabel}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-navy-800/90 font-medium">
          {person.father}
          <br />
          <span className="font-serif italic text-gold-700">&amp;</span> {person.mother}
        </p>

        <p className="mt-4 font-serif italic text-base text-navy-700/80 leading-relaxed">
          {person.quote}
        </p>
      </div>
    </motion.article>
  );
}

export default function CoupleProfile() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-driven Compass Rose rotation (PRD Page 3: Compass & Arch Motion)
  const compassRotate = useTransform(scrollYProgress, [0, 1], [-55, 165]);
  const compassReverseRotate = useTransform(scrollYProgress, [0, 1], [45, -135]);

  return (
    <section
      id="couple"
      ref={sectionRef}
      className="relative overflow-hidden bg-ivory-100 py-20 sm:py-28 text-navy-900"
    >
      {/* Subtle rotating compass roses in background */}
      <CompassRose
        rotationStyle={{ rotate: compassRotate }}
        className="pointer-events-none absolute -left-24 top-16 h-72 w-72 sm:h-96 sm:w-96 opacity-35"
      />
      <CompassRose
        rotationStyle={{ rotate: compassReverseRotate }}
        className="pointer-events-none absolute -right-24 bottom-12 h-72 w-72 sm:h-96 sm:w-96 opacity-30"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5">
        {/* Intro Blessing Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-xl text-center"
        >
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-700">
            Salam Sejahtera dalam Kasih Kristus
          </p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-navy-900">
            Mempelai Berbahagia
          </h2>
          <AnchorDivider />
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-navy-800/80">
            Dengan mengucap syukur atas kasih karunia Tuhan Yesus Kristus, kami mengundang
            Bapak/Ibu/Saudara/i untuk menghadiri pemberkatan pernikahan putra-putri kami:
          </p>
        </motion.div>

        {/* Groom & Bride Grid with Center Rotating Compass Emblem */}
        <div className="mt-14 grid grid-cols-1 items-start gap-12 md:grid-cols-[1fr_auto_1fr] md:gap-6 lg:gap-10">
          <PortraitArchCard person={WEDDING_DATA.couple.groom} align="left" delay={0.05} />

          {/* Center Scroll-Synced Compass Medallion */}
          <div className="flex flex-col items-center justify-center md:pt-36">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <CompassRose
                rotationStyle={{ rotate: compassRotate }}
                className="h-24 w-24 opacity-90"
              />
              <span className="absolute font-serif text-3xl italic font-semibold text-navy-900 bg-ivory-100/90 px-1.5 rounded-full">
                &amp;
              </span>
            </div>
            <span className="mt-2 font-display text-[10px] tracking-[0.26em] uppercase text-gold-700">
              02 • XII • 2026
            </span>
          </div>

          <PortraitArchCard person={WEDDING_DATA.couple.bride} align="right" delay={0.15} />
        </div>
      </div>
    </section>
  );
}
